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

## Moving off Vercel

`irsyadiffwatportfolio.vercel.app` belongs to Vercel and can't point at AWS, so the
Vercel project is kept only as a redirect: `vercel.json` sends every path (query
string included) to the CloudFront URL, so old links keep working. Keep the Vercel
project linked to the repo, or the redirect stops. The redirect is temporary (307)
on purpose, so it can be pointed at a custom domain later without browsers having
cached the old target.

To use your own domain later, add an ACM certificate (in `us-east-1`) and `Aliases`
to the distribution, then update the destination in `vercel.json`.
