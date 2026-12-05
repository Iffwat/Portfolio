# Migrating the portfolio from Vercel to AWS

**Status:** complete, December 2026
**Live site:** https://dhwsgd694q8ru.cloudfront.net
**Pull request:** [Iffwat/Portfolio#10](https://github.com/Iffwat/Portfolio/pull/10)

This document records why and how the portfolio moved from Vercel to AWS, what was
built, the decisions behind it, and how to operate it. Setup steps for recreating the
stack are in [`infra/README.md`](../infra/README.md).

---

## 1. Why migrate

- **Own the stack.** Vercel deploys a static site with zero configuration, but hides the
  storage, CDN, TLS and permissions underneath. Running it on AWS means every one of
  those pieces is configured, understood and versioned in this repository.
- **Practise on production.** The AWS skills on this portfolio (S3, CloudFront, IAM,
  CloudFormation) are now demonstrated by the infrastructure serving it.
- **No stored cloud keys.** Deployments use short-lived credentials via OIDC.
- **Predictable cost.** A static site on S3 + CloudFront costs cents a month, and budget
  alerts catch anything unexpected.

## 2. Starting point

| Item | Before |
| --- | --- |
| Site type | Static Vite build: `index.html`, `project-detail.html`, `certificates.html`, plus PDFs and images in `public/` |
| Hosting | Vercel, deployed from GitHub on push |
| Vercel-specific code | `@vercel/analytics` (loaded by `src/js/main.js` and `src/js/analytics.js`) |
| URL rewrites | None needed: all internal links already use explicit `.html` paths |

Because the build is plain static files with no server code, the site could move to
object storage + CDN without any application changes.

## 3. Target architecture

![Architecture](../public/projects/aws-migration-architecture.svg)

```mermaid
flowchart LR
  dev[Push to main] --> gha[GitHub Actions<br/>npm ci + vite build]
  gha -- OIDC token --> role[IAM deploy role<br/>repo + main branch only]
  role -- s3 sync --> s3[(S3 bucket<br/>private, encrypted)]
  role -- create-invalidation --> cf
  user[Visitors] -- HTTPS --> cf[CloudFront<br/>HTTP/2+3, security headers]
  cf -- Origin Access Control --> s3
```

All AWS resources live in one CloudFormation stack, `portfolio`, in `ap-southeast-1`,
defined in [`infra/portfolio-stack.yml`](../infra/portfolio-stack.yml).

| Resource | Configuration |
| --- | --- |
| S3 bucket | Block Public Access on, bucket-owner-enforced object ownership, SSE-S3 encryption. Readable only by this CloudFront distribution (bucket policy conditioned on the distribution ARN). |
| Origin Access Control | SigV4-signed requests from CloudFront to S3, replacing the legacy Origin Access Identity. |
| CloudFront distribution | Redirects HTTP to HTTPS, HTTP/2 and HTTP/3, IPv6, compression, AWS-managed `CachingOptimized` cache policy and `SecurityHeadersPolicy` (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, referrer policy). Missing pages return 404. |
| CloudFront Function | Appends `index.html` to directory requests (`/foo/` → `/foo/index.html`). |
| GitHub OIDC provider | Trusts `token.actions.githubusercontent.com` with audience `sts.amazonaws.com`. |
| IAM deploy role | Assumable only by `repo:Iffwat/Portfolio:ref:refs/heads/main`. Allowed to list/put/get/delete objects in this bucket and create invalidations on this distribution, nothing else. |

## 4. Deployment pipeline

[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) runs on every push to
`main` (and on manual dispatch):

1. `npm ci` and `npm run build` produce `dist/`.
2. `aws-actions/configure-aws-credentials` exchanges the GitHub OIDC token for
   temporary credentials from the deploy role.
3. `dist/assets/` (content-hashed JS, CSS, images) is synced with
   `Cache-Control: public, max-age=31536000, immutable`.
4. Everything else (HTML, certificate PDFs, thumbnails) is synced with
   `Cache-Control: public, max-age=0, must-revalidate`, so changes show immediately.
5. CloudFront is invalidated with `/*`.

Both syncs use `--delete`, so files removed from the repo are removed from the site.
The first automated run completed in 24 seconds.

The workflow reads four repository **variables** (not secrets, since none are
sensitive): `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_CLOUDFRONT_DISTRIBUTION_ID`,
`AWS_DEPLOY_ROLE_ARN`.

## 5. Migration steps taken

1. **Audited the project.** Confirmed a static Vite build, explicit `.html` links, and a
   single Vercel dependency (analytics).
2. **Removed Vercel Web Analytics.** It only works on Vercel's infrastructure
   (`/_vercel/insights`). Deleted `src/js/main.js` and `src/js/analytics.js`, their
   `<script>` tags in all three pages, and the `@vercel/analytics` package.
3. **Wrote the CloudFormation template** and validated it with
   `aws cloudformation validate-template`.
4. **Created the stack** with
   `aws cloudformation deploy --stack-name portfolio --capabilities CAPABILITY_IAM`.
5. **Set the GitHub repository variables** from the stack outputs with `gh variable set`.
6. **Verified before switching over.** Uploaded the build once by hand, exactly as the
   workflow does, then checked the home, certificates and project pages returned 200
   over HTTPS and rendered correctly, and that a missing page returned 404.
7. **Merged the pipeline** (PR #10). The first automated deploy succeeded.
8. **Added cost alerts** (see section 7).

## 6. Decisions and trade-offs

| Decision | Alternatives considered | Reason |
| --- | --- | --- |
| S3 + CloudFront | AWS Amplify Hosting | Amplify is closer to Vercel (connect repo, done) but hides the same pieces. S3 + CloudFront is near-free and shows the underlying services. |
| CloudFormation | Console clicks, Terraform, CDK | Native to AWS, no extra tooling, and the whole stack is reviewable in one file. |
| OIDC deploy role | IAM user access keys in GitHub secrets | No long-lived keys to leak or rotate; the role is scoped to one repo and branch. |
| Private bucket + OAC | S3 static website endpoint | Website endpoints require a public bucket and don't support HTTPS. |
| Split cache headers | One cache setting for everything | Hashed assets can be cached forever; HTML must update on each deploy. |
| Remove analytics | Replace with another tool | Kept the site dependency-free; CloudFront's built-in reports cover basic traffic. |
| `ap-southeast-1` | Other regions | Closest region to Malaysia. CloudFront serves globally regardless. |
| Keep Vercel running for now | Redirect or delete immediately | Existing links stay valid until a custom domain is in place; both deployments build from `main`. |

## 7. Cost and monitoring

Expected cost is well under **$1/month**: a few cents of S3 storage, CloudFront within
its free tier, and invalidations within the free 1,000 paths per month.

Two AWS Budgets guard against surprises:

| Budget | Limit | Alerts |
| --- | --- | --- |
| Free tier budget | $1/month | Email when actual spend exceeds $0.01 |
| Monthly cost budget | $5/month | Email at 50%, 80% and 100% of actual spend, and when forecast spend exceeds 100% |

Budget data refreshes a few times a day, so alerts can trail spending by several hours.

## 8. Operating the site

| Task | How |
| --- | --- |
| Deploy | Push or merge to `main`. Or Actions → *Deploy to AWS* → Run workflow. |
| Roll back | Revert the commit on `main`; the workflow redeploys the previous version. |
| Check a deploy | GitHub → Actions → latest *Deploy to AWS* run. |
| Change infrastructure | Edit `infra/portfolio-stack.yml`, then `aws cloudformation deploy --region ap-southeast-1 --stack-name portfolio --template-file infra/portfolio-stack.yml --capabilities CAPABILITY_IAM`. |
| Change budget limit | AWS console → Billing and Cost Management → Budgets. |

## 9. Next steps

- **Custom domain.** Request an ACM certificate in `us-east-1`, add `Aliases` and the
  certificate to the distribution, and point the domain's DNS at CloudFront.
- **Retire Vercel.** Once the domain is live, update links on the resume and LinkedIn
  and delete the Vercel project.
- **Update GitHub Actions versions.** `actions/checkout`, `actions/setup-node` and
  `aws-actions/configure-aws-credentials` v4 target Node 20, which GitHub is phasing out.
