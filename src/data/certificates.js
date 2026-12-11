/**
 * Certificate archive data.
 *
 * Files live in /public/certificates/ and are served as-is:
 *   - PDFs:     /certificates/<issuer>/<slug>.pdf
 *   - Previews: /certificates/thumbs/<slug>.jpg  (first page, 1200px wide)
 *
 * To add a certificate: drop the PDF + preview into public/certificates/
 * and add an entry below. `date` is ISO (YYYY-MM-DD) for sorting.
 */

export const issuers = {
  aws: {
    name: 'Amazon Web Services',
    short: 'AWS',
    provider: 'AWS Training & Certification',
    bundle: '/certificates/aws/aws-all-certificates.pdf',
  },
  'google-cloud': {
    name: 'Google Cloud',
    short: 'Google Cloud',
    provider: 'Google Cloud · Coursera',
    bundle: '/certificates/google-cloud/google-cloud-all-certificates.pdf',
  },
  ibm: {
    name: 'IBM',
    short: 'IBM',
    provider: 'IBM SkillsBuild · Credly',
  },
};

const aws = (slug, title, date, topics) => ({
  slug, title, date, topics, issuer: 'aws', type: 'Completion Certificate',
});

const gcp = (slug, title, date, verifyId, topics) => ({
  slug, title, date, topics, issuer: 'google-cloud', type: 'Course Certificate',
  verify: `https://coursera.org/verify/${verifyId}`,
});

export const certificates = [
  {
    slug: 'make-agentic-ai-work-for-you',
    title: 'Make Agentic AI Work for You',
    date: '2026-12-11',
    topics: ['AI/ML', 'Agentic AI'],
    issuer: 'ibm',
    type: 'Digital Badge',
    verify: 'https://www.credly.com/go/06FMvNKm',
  },
  {
    slug: 'ai-literacy',
    title: 'AI Literacy',
    date: '2026-12-06',
    topics: ['AI/ML', 'AI Fundamentals'],
    issuer: 'ibm',
    type: 'Digital Badge',
    verify: 'https://www.credly.com/go/kuDEQX5U',
  },

  {
    ...gcp('cloud-digital-leader-professional', 'Google Cloud Digital Leader Training', '2026-08-06',
      'professional-cert/Z7FO5406MR8E', ['Cloud Fundamentals', 'Digital Transformation', 'Security', 'AI/ML']),
    type: 'Professional Certificate · 6 Courses',
    featured: true,
    description:
      'Professional Certificate covering cloud concepts, Google Cloud products and services, data transformation, infrastructure modernization, AI, security, and cloud operations.',
  },
  gcp('scaling-operations', 'Scaling with Google Cloud Operations', '2026-08-06', 'UT9PS2OWLQBB', ['Operations', 'Reliability']),
  gcp('trust-and-security', 'Trust and Security with Google Cloud', '2026-08-03', 'MWSZ8QNKIAQX', ['Security', 'Compliance']),
  gcp('modernize-infrastructure', 'Modernize Infrastructure and Applications with Google Cloud', '2026-08-02', '3W07MM2VHEGI', ['Infrastructure', 'Modernization']),
  gcp('innovating-with-ai', 'Innovating with Google Cloud Artificial Intelligence', '2026-07-27', 'DA0X4EGFV7M1', ['AI/ML']),
  gcp('exploring-data-transformation', 'Exploring Data Transformation with Google Cloud', '2026-07-26', 'R4UB6TDFNZD2', ['Data']),
  gcp('digital-transformation', 'Digital Transformation with Google Cloud', '2026-07-25', '3EYQ4F4B7SC2', ['Cloud Fundamentals']),

  aws('builder-labs-intro-aws-cloud', 'Builder Labs: Introduction to AWS Cloud', '2026-11-29', ['Cloud Fundamentals', 'Hands-on Lab']),
  aws('amazon-cloudfront', 'Introduction to Amazon CloudFront', '2026-11-29', ['Networking', 'CDN']),
  aws('aws-iam', 'Introduction to AWS Identity and Access Management (IAM)', '2026-11-29', ['Security', 'Identity']),
  aws('aws-kms', 'Introduction to AWS Key Management Service', '2026-11-29', ['Security', 'Encryption']),
  aws('aws-basic-audit', 'Performing a Basic Audit of your AWS Environment', '2026-11-29', ['Security', 'Compliance']),
  aws('amazon-s3', 'Introduction to Amazon Simple Storage Service (S3)', '2026-11-26', ['Storage']),
  aws('amazon-api-gateway', 'Introduction to Amazon API Gateway', '2026-11-21', ['Serverless', 'APIs']),
  aws('amazon-dynamodb', 'Introduction to Amazon DynamoDB', '2026-11-21', ['Database', 'NoSQL']),
  aws('aws-lambda', 'Introduction to AWS Lambda', '2026-11-14', ['Serverless', 'Compute']),
  aws('amazon-ec2', 'Introduction to Amazon EC2', '2026-11-08', ['Compute']),
  aws('amazon-vpc', 'Introduction to Amazon Virtual Private Cloud (VPC)', '2026-11-07', ['Networking']),
].map((c) => ({
  ...c,
  pdf: `/certificates/${c.issuer}/${c.slug}.pdf`,
  thumb: `/certificates/thumbs/${c.slug}.jpg`,
}));

/**
 * Digital badges / stickers (square artwork, no PDF).
 * Images live in /public/badges/<slug>.jpg (1000×1000).
 */
export const badges = [
  { slug: 'ibm-rise-of-multiagent-systems', title: 'The Rise of Multiagent Systems', issuer: 'ibm', topics: ['Agentic AI', 'Multiagent Systems'] },
  { slug: 'ibm-intro-to-rag', title: 'Introduction to Retrieval-Augmented Generation', issuer: 'ibm', topics: ['AI/ML', 'RAG'] },
  { slug: 'ibm-unleashing-ai-agents', title: 'Unleashing the Power of AI Agents', issuer: 'ibm', topics: ['Agentic AI', 'AI Agents'] },
].map((b) => ({ ...b, img: `/badges/${b.slug}.jpg` }));
