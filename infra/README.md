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

## Deploy order and old assets

Vite gives JS/CSS/images hashed names (`main-C92MWllQ.js`), and every HTML page
points at the exact hashes from its own build. So the workflow:

1. uploads the new `assets/` **first**, without deleting the old ones,
2. then uploads the HTML, which now only references files that already exist,
3. invalidates CloudFront, and
4. prunes old assets only once no recent deploy uses them. Each deploy writes the
   list of its assets to `.deploy/asset-manifests/<time>-<sha>.txt`, and assets
   named by the last 3 deploys or any deploy in the last 7 days are kept.

That way a visitor with an old page open, an edge still serving cached HTML before
the invalidation lands, or a rollback to an earlier commit never hits a missing bundle.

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

## DDoS and cost protection (CloudFront flat-rate plan)

The S3 bucket is private (Origin Access Control only), so it can't be hit directly.
CloudFront is the public edge, and it is on the **CloudFront flat-rate Free plan**:
WAF and DDoS protection are included, and traffic spikes or attacks cause no overage
charges (over the 1M requests / 100 GB monthly allowance, delivery may slow instead).

The plan requires a WAF web ACL attached to the distribution. A CLOUDFRONT-scope
web ACL must live in us-east-1, so it is created outside this stack and passed in
through the `WebACLArn` parameter:

1. Create the web ACL (`portfolio-web-acl`, us-east-1, scope CLOUDFRONT) with three
   rules, keeping within the Free plan's rule limit:
   - `rate-limit-per-ip`: block an IP over 1000 requests in 5 minutes
   - `AWSManagedRulesAmazonIpReputationList`
   - `AWSManagedRulesKnownBadInputsRuleSet`
2. Attach it through the stack:

   ```sh
   aws cloudformation deploy --region ap-southeast-1 --stack-name portfolio \
     --template-file infra/portfolio-stack.yml --capabilities CAPABILITY_IAM \
     --parameter-overrides WebACLArn=<web ACL ARN>
   ```

3. Subscribe the distribution and web ACL to the plan:

   ```sh
   aws pricing-plan-manager create-subscription --region us-east-1 \
     --plan-family CloudFront --plan-tier FREE \
     --resource-arns <distribution ARN> <web ACL ARN>
   ```

The web ACL must stay attached while the plan is active: don't deploy the stack with
an empty `WebACLArn`. Check the plan with
`aws pricing-plan-manager list-subscriptions --region us-east-1`.
