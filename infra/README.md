# AWS hosting

The site is a static Vite build served from a private S3 bucket through CloudFront.
`portfolio-stack.yml` creates the bucket, the CloudFront distribution and a deploy
role; `.github/workflows/deploy.yml` builds and uploads on every push to `main`.

## One-time setup

1. **Create the stack** in the AWS console: CloudFormation → Create stack → upload
   `infra/portfolio-stack.yml`, stack name `portfolio`. Any region works (e.g.
   `ap-southeast-1`). Tick the IAM acknowledgement.
   - If the account already has a GitHub OIDC provider
     (IAM → Identity providers → `token.actions.githubusercontent.com`), set
     `CreateGitHubOIDCProvider` to `false`.

   Or with the AWS CLI:

   ```sh
   aws cloudformation deploy --stack-name portfolio \
     --template-file infra/portfolio-stack.yml \
     --capabilities CAPABILITY_IAM --region ap-southeast-1
   ```

2. **Copy the stack Outputs into GitHub**: repo → Settings → Secrets and variables →
   Actions → **Variables** tab:

   | Variable                          | Value                       |
   | --------------------------------- | --------------------------- |
   | `AWS_REGION`                      | region of the stack         |
   | `AWS_S3_BUCKET`                   | `BucketName` output         |
   | `AWS_CLOUDFRONT_DISTRIBUTION_ID`  | `DistributionId` output     |
   | `AWS_DEPLOY_ROLE_ARN`             | `DeployRoleArn` output      |

   No access keys are stored: the workflow gets short-lived credentials via OIDC.

3. **Deploy**: push to `main`, or run the *Deploy to AWS* workflow manually from the
   Actions tab. The site is live at the `SiteURL` output (`https://dxxxx.cloudfront.net`).

## Custom domain

The live site uses `irsyadiffwat.com` (registered at Cloudflare, DNS on Cloudflare).
To set up a domain:

1. Request a certificate in **us-east-1** (CloudFront only accepts certificates from
   there) for the apex and `www`:

   ```sh
   aws acm request-certificate --region us-east-1 --validation-method DNS \
     --domain-name example.com --subject-alternative-names www.example.com
   ```

2. Add the two validation CNAMEs from `aws acm describe-certificate` at your DNS
   provider. On Cloudflare, set them to **DNS only**. Keep them: ACM needs them to
   renew the certificate.
3. Once the certificate is `ISSUED`, update the stack:

   ```sh
   aws cloudformation deploy --region ap-southeast-1 --stack-name portfolio \
     --template-file infra/portfolio-stack.yml --capabilities CAPABILITY_IAM \
     --parameter-overrides DomainName=example.com CertificateArn=<certificate ARN>
   ```

4. Point `@` and `www` at the `CloudFrontDomain` output with CNAME records (Cloudflare
   flattens the apex CNAME automatically), DNS only. `www` redirects to the apex.
