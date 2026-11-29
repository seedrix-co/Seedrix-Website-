#!/bin/bash
# One-time AWS setup for seedrix.co. Safe to re-run (skips what already exists).
# Usage: AWS=aws PROFILE=seedrix bash deploy/aws/provision.sh
set -euo pipefail

AWS="${AWS:-aws}"
PROFILE="${PROFILE:-seedrix}"
REGION="${REGION:-ap-south-1}"
REPO="${GH_REPO:-seedrix-co/Seedrix-Website-}"
TYPE="${INSTANCE_TYPE:-t3.small}"
HERE="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"
a() { "$AWS" --profile "$PROFILE" --region "$REGION" "$@"; }
g() { "$AWS" --profile "$PROFILE" "$@"; }   # global services (IAM)

ACCOUNT=$(g sts get-caller-identity --query Account --output text)
echo "Account $ACCOUNT, region $REGION"

# ── ECR ──
for r in seedrix-web seedrix-api; do
  a ecr describe-repositories --repository-names "$r" >/dev/null 2>&1 || \
    a ecr create-repository --repository-name "$r" --image-scanning-configuration scanOnPush=true >/dev/null
  a ecr put-lifecycle-policy --repository-name "$r" --lifecycle-policy-text \
    '{"rules":[{"rulePriority":1,"description":"keep last 15","selection":{"tagStatus":"any","countType":"imageCountMoreThan","countNumber":15},"action":{"type":"expire"}}]}' >/dev/null
done
echo "ECR ready"

# ── EC2 instance role ──
if ! g iam get-role --role-name seedrix-ec2 >/dev/null 2>&1; then
  g iam create-role --role-name seedrix-ec2 --assume-role-policy-document \
    '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}' >/dev/null
fi
g iam attach-role-policy --role-name seedrix-ec2 --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
g iam attach-role-policy --role-name seedrix-ec2 --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly
g iam put-role-policy --role-name seedrix-ec2 --policy-name seedrix-ssm-params --policy-document \
  "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":[\"ssm:GetParameter\",\"ssm:GetParameters\"],\"Resource\":\"arn:aws:ssm:$REGION:$ACCOUNT:parameter/seedrix/prod/*\"}]}"
if ! g iam get-instance-profile --instance-profile-name seedrix-ec2 >/dev/null 2>&1; then
  g iam create-instance-profile --instance-profile-name seedrix-ec2 >/dev/null
  g iam add-role-to-instance-profile --instance-profile-name seedrix-ec2 --role-name seedrix-ec2
  sleep 10  # IAM propagation
fi
echo "Instance role ready"

# ── GitHub OIDC deploy role ──
OIDC_ARN="arn:aws:iam::$ACCOUNT:oidc-provider/token.actions.githubusercontent.com"
g iam get-open-id-connect-provider --open-id-connect-provider-arn "$OIDC_ARN" >/dev/null 2>&1 || \
  g iam create-open-id-connect-provider --url https://token.actions.githubusercontent.com \
    --client-id-list sts.amazonaws.com --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1 >/dev/null
TRUST=$(cat <<EOF
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Federated":"$OIDC_ARN"},"Action":"sts:AssumeRoleWithWebIdentity",
 "Condition":{"StringEquals":{"token.actions.githubusercontent.com:aud":"sts.amazonaws.com"},
  "StringLike":{"token.actions.githubusercontent.com:sub":["repo:$REPO:ref:refs/heads/main","repo:$REPO:environment:production"]}}}]}
EOF
)
if g iam get-role --role-name seedrix-github-deploy >/dev/null 2>&1; then
  g iam update-assume-role-policy --role-name seedrix-github-deploy --policy-document "$TRUST"
else
  g iam create-role --role-name seedrix-github-deploy --assume-role-policy-document "$TRUST" >/dev/null
fi
DEPLOY_POLICY=$(cat <<EOF
{"Version":"2012-10-17","Statement":[
 {"Effect":"Allow","Action":"ecr:GetAuthorizationToken","Resource":"*"},
 {"Effect":"Allow","Action":["ecr:BatchCheckLayerAvailability","ecr:BatchGetImage","ecr:GetDownloadUrlForLayer","ecr:InitiateLayerUpload","ecr:UploadLayerPart","ecr:CompleteLayerUpload","ecr:PutImage"],
  "Resource":["arn:aws:ecr:$REGION:$ACCOUNT:repository/seedrix-web","arn:aws:ecr:$REGION:$ACCOUNT:repository/seedrix-api"]},
 {"Effect":"Allow","Action":"ssm:SendCommand","Resource":"arn:aws:ssm:$REGION::document/AWS-RunShellScript"},
 {"Effect":"Allow","Action":"ssm:SendCommand","Resource":"arn:aws:ec2:$REGION:$ACCOUNT:instance/*","Condition":{"StringEquals":{"aws:ResourceTag/App":"seedrix-web"}}},
 {"Effect":"Allow","Action":["ssm:ListCommands","ssm:ListCommandInvocations","ssm:GetCommandInvocation"],"Resource":"*"}
]}
EOF
)
g iam put-role-policy --role-name seedrix-github-deploy --policy-name seedrix-deploy --policy-document "$DEPLOY_POLICY"
echo "GitHub deploy role ready"

# ── Security group: 80/443 from Cloudflare only ──
VPC=$(a ec2 describe-vpcs --filters Name=isDefault,Values=true --query 'Vpcs[0].VpcId' --output text)
SG=$(a ec2 describe-security-groups --filters Name=group-name,Values=seedrix-web Name=vpc-id,Values="$VPC" --query 'SecurityGroups[0].GroupId' --output text)
if [ "$SG" = "None" ]; then
  SG=$(a ec2 create-security-group --group-name seedrix-web --description "seedrix.co web: Cloudflare only" --vpc-id "$VPC" --query GroupId --output text)
  PERMS=$(curl -fsSL https://www.cloudflare.com/ips-v4 | tr -d '\r' | awk 'NF{printf "%s{CidrIp=%s,Description=Cloudflare}", (n++?",":""), $1}')
  PERMS6=$(curl -fsSL https://www.cloudflare.com/ips-v6 | tr -d '\r' | awk 'NF{printf "%s{CidrIpv6=%s,Description=Cloudflare}", (n++?",":""), $1}')
  for port in 80 443; do
    a ec2 authorize-security-group-ingress --group-id "$SG" \
      --ip-permissions "IpProtocol=tcp,FromPort=$port,ToPort=$port,IpRanges=[$PERMS],Ipv6Ranges=[$PERMS6]" >/dev/null
  done
fi
echo "Security group $SG"

# ── EC2 instance ──
IID=$(a ec2 describe-instances --filters Name=tag:App,Values=seedrix-web Name=instance-state-name,Values=pending,running,stopped \
  --query 'Reservations[0].Instances[0].InstanceId' --output text)
if [ "$IID" = "None" ]; then
  AMI=$(a ec2 describe-images --owners amazon --filters 'Name=name,Values=al2023-ami-2023.*-kernel-6.*-x86_64' Name=state,Values=available \
    --query 'sort_by(Images,&CreationDate)[-1].ImageId' --output text)
  IID=$(a ec2 run-instances --image-id "$AMI" --instance-type "$TYPE" \
    --iam-instance-profile Name=seedrix-ec2 --security-group-ids "$SG" \
    --metadata-options HttpTokens=required,HttpEndpoint=enabled \
    --block-device-mappings 'DeviceName=/dev/xvda,Ebs={VolumeSize=30,VolumeType=gp3,Encrypted=true}' \
    --user-data "file://$HERE/user-data.sh" \
    --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=seedrix-web},{Key=App,Value=seedrix-web}]' \
    --query 'Instances[0].InstanceId' --output text)
fi
a ec2 wait instance-running --instance-ids "$IID"
echo "Instance $IID running"

# ── Elastic IP ──
EIP=$(a ec2 describe-addresses --filters Name=tag:App,Values=seedrix-web --query 'Addresses[0].AllocationId' --output text)
if [ "$EIP" = "None" ]; then
  EIP=$(a ec2 allocate-address --domain vpc --tag-specifications 'ResourceType=elastic-ip,Tags=[{Key=Name,Value=seedrix-web},{Key=App,Value=seedrix-web}]' \
    --query AllocationId --output text)
fi
a ec2 associate-address --allocation-id "$EIP" --instance-id "$IID" >/dev/null
IP=$(a ec2 describe-addresses --allocation-ids "$EIP" --query 'Addresses[0].PublicIp' --output text)

echo
echo "INSTANCE_ID=$IID"
echo "PUBLIC_IP=$IP"
echo "AWS_DEPLOY_ROLE_ARN=arn:aws:iam::$ACCOUNT:role/seedrix-github-deploy"
