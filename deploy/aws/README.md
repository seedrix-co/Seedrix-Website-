# seedrix.co on AWS

```
Visitor → Cloudflare (DNS, TLS, cache) → EC2 ap-south-1 (Mumbai) (Elastic IP)
                                           └─ Docker Compose: web (nginx + built site) → api (Express, leads)
GitHub push to main → Actions builds images → ECR → SSM runs deploy.sh on the EC2 host
(The old Docker Hub + VPS workflow was removed on 2026-11-29; AWS is the only deploy target.)
```

| Piece | Where |
| --- | --- |
| Server | EC2 `seedrix-web` (Amazon Linux 2023, t3.small), tag `App=seedrix-web` |
| Images | ECR `seedrix-web`, `seedrix-api` (ap-south-1) |
| CI role | IAM role `seedrix-github-deploy`, trusted only for `repo:seedrix-co/Seedrix-Website-:ref:refs/heads/main` and the `production` environment; its ARN is the repo variable `AWS_DEPLOY_ROLE_ARN` |
| Secrets | SSM Parameter Store `/seedrix/prod/*` (SecureString): `BREVO_API_KEY`, optional `ORIGIN_CERT` + `ORIGIN_KEY` (Cloudflare Origin CA; otherwise a self-signed cert is used with Cloudflare SSL mode "Full"), optional `LEAD_WEBHOOK_URL` |
| Firewall | Ports 80/443 open to Cloudflare IP ranges only; no SSH (use SSM Session Manager) |
| Leads | `/opt/seedrix/leads/leads.jsonl` on the host (redesign branch) |

## Everyday use

- **Deploy:** merge or push to `main`. Watch it under GitHub → Actions → *Deploy to AWS*.
- **Redeploy without changes:** Actions → *Deploy to AWS* → *Run workflow*.
- **Shell on the server:** `aws ssm start-session --target <instance-id> --region ap-south-1 --profile seedrix`
- **Logs:** in a session, `cd /opt/seedrix && sudo docker compose logs -f`
- **Rotate the Brevo key:** update `/seedrix/prod/BREVO_API_KEY` in SSM, then re-run the workflow.
