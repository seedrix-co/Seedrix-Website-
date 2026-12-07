#!/bin/bash
# Runs ON the EC2 host (sent by GitHub Actions through AWS Systems Manager).
# Usage: deploy.sh <ecr-registry> <image-tag> <region>
set -euo pipefail

REGISTRY="$1"
TAG="$2"
REGION="$3"
APP=/opt/seedrix
cd "$APP"

# Secrets live in SSM Parameter Store under /seedrix/prod/ (SecureString).
fetch() {
  aws ssm get-parameter --region "$REGION" --with-decryption --name "/seedrix/prod/$1" \
    --query Parameter.Value --output text 2>/dev/null || true
}

{
  echo "ECR_REGISTRY=$REGISTRY"
  echo "IMAGE_TAG=$TAG"
  echo "SITE_EMAIL=info@seedrix.co"
  for key in BREVO_API_KEY LEAD_WEBHOOK_URL; do
    val="$(fetch "$key")"
    if [ -n "$val" ] && [ "$val" != "None" ]; then echo "$key=$val"; fi
  done
} > .env.new
mv .env.new .env
chmod 600 .env

mkdir -p certs leads
# Origin TLS between Cloudflare and this host. Cloudflare SSL mode is "Full", which
# accepts a self-signed origin certificate. To move to "Full (strict)", store a
# Cloudflare Origin CA cert/key in SSM as ORIGIN_CERT / ORIGIN_KEY.
CERT="$(fetch ORIGIN_CERT)"
if [ -n "$CERT" ] && [ "$CERT" != "None" ]; then
  echo "$CERT" > certs/origin.pem
  fetch ORIGIN_KEY > certs/origin.key
elif [ ! -s certs/origin.pem ]; then
  openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=seedrix.co" -addext "subjectAltName=DNS:seedrix.co,DNS:www.seedrix.co" \
    -keyout certs/origin.key -out certs/origin.pem
fi
chmod 600 certs/origin.key

docker network inspect edge >/dev/null 2>&1 || docker network create edge
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$REGISTRY"
docker compose pull
docker compose up -d --remove-orphans
docker image prune -f

# Fail the deploy if the site doesn't come up
for i in $(seq 1 20); do
  if curl -fsk https://localhost/ -H 'Host: seedrix.co' -o /dev/null; then echo "Deployed $TAG"; exit 0; fi
  sleep 3
done
echo "Site did not respond after deploy" >&2
docker compose logs --tail 50
exit 1
