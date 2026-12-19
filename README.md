# Irsyad Iffwat – Software Engineer Portfolio

> **Software Engineer | Full Stack Development | Cloud & DevOps Enthusiast**  
> Permanent Software Engineer at Elvira Systems Sdn. Bhd. · Cyberjaya, Malaysia  
> Bachelor of Computer Science (Hons) · Universiti Teknologi MARA (UiTM), Jasin, Melaka

---

## 📌 Professional Overview
I'm a Computer Science graduate and Software Engineer passionate about building practical software solutions, exploring cloud infrastructure, and automating development workflows.

I have experience developing web applications, managing data-driven systems, and building administrative platforms. My technical interests include full-stack development, cloud computing, DevOps, Linux system administration, and AI.

Currently, I'm expanding my expertise in AWS, containerization, CI/CD, and infrastructure automation while working on practical projects to strengthen my software engineering and cloud engineering skills.

---

## 🚀 Featured Projects

### 01. DevOps Homelab
- **Tech Stack:** Linux · Ubuntu Server · Nginx · GitHub Actions · SSH
- Built a personal Linux server using an old laptop.
- Configured Nginx to host a website.
- Set up a GitHub Actions self-hosted runner for CI/CD automation.
- Implemented SSH-based deployment workflows.
- Configured deployment users and Linux file permissions.

### 02. Elvira Admin Portal
- **Tech Stack:** Laravel · PHP · JavaScript · Google Apps Script · MySQL · Tailwind CSS
- Attendance tracking system.
- Leave applications and claims management.
- Document directory and event management.
- Task, inventory, and order management.
- Staff and registration management.

### 03. MIRC2026 Tournament Management System
- **Tech Stack:** Laravel · Livewire · MySQL · Tailwind CSS · Alpine.js · Google Sheets · JavaScript
- Built for Microbit Innovation Robotic Competition (mIRC) 2026.
- Dedicated admin, volunteer, and participant interfaces.
- Big-screen scoreboard and live TV streaming pages.
- Registration and master data management.
- Match timers, field allocation, seeding, BYE handling, and real-time tournament brackets.

### 04. AWS Cloud Labs
- **Tech Stack:** AWS · EC2 · S3 · IAM · VPC · Route 53 · CloudFront · RDS · Lambda
- EC2 web server deployment and security groups.
- CloudWatch instance monitoring.
- S3 static website hosting.
- CloudFront CDN and Route 53 DNS routing.
- Load balancing and serverless computing exercises.

### 05. Personalized Investment Platform Recommendation System
- **Tech Stack:** Python · BERT · FinBERT · PyABSA · PyTorch · Flask
- Applied Aspect-Based Sentiment Analysis (ABSA) on authentic digital asset reviews.
- Utilized BERT-based models for aspect extraction and sentiment classification.
- Integrated review insights into an investment platform recommendation engine.
- Reported model metrics: 81.25% sentiment accuracy and 28.12% aspect accuracy.

### 06. War Room SPM 2023
- **Tech Stack:** Google Sheets · Looker Studio · AppSheet
- Supported state education data administration for Jabatan Pendidikan Negeri Sembilan (Unit TMK).
- Developed interactive data visualisations and reporting components (2017–2022 trends).
- Provided strategic performance analytics for education planners.

### 07. Portfolio Migration: Vercel → AWS
- **Tech Stack:** AWS S3 · CloudFront · CloudFormation · IAM (OIDC) · GitHub Actions · AWS Budgets
- Moved this portfolio from Vercel to a private S3 bucket served through CloudFront.
- Defined the whole stack as infrastructure as code with CloudFormation.
- Keyless CI/CD: GitHub Actions deploys via OIDC with a least-privilege role, no stored AWS keys.
- Custom domain (irsyadiffwat.com) with a DNS-validated ACM certificate, HTTP/3 and managed security headers.
- Budget alerts to keep hosting costs under control.
- Full write-up: [docs/aws-migration.md](docs/aws-migration.md)

### 08. Personal Finance Insights
- **Tech Stack:** Python · Streamlit · Pandas · Plotly · SQLite · Docker
- Imports Maybank PDF statements and CSV, Excel or OFX exports.
- Rule-based categorisation with budgets, goals, recurring payments and forecasts.
- Malaysian tax relief checklist, Selangor zakat estimate and KWSP projection.
- Runs locally, so financial data stays on the user's computer.
- Source: [github.com/Iffwat/personal-finance-insights](https://github.com/Iffwat/personal-finance-insights)

---

## 🛠️ Technical Skills

- **Programming:** PHP, JavaScript, Python, Bash
- **Frontend:** HTML5, CSS3, JavaScript, Tailwind CSS
- **Backend:** Laravel, Flask, REST APIs
- **Database:** MySQL, Google Sheets
- **Cloud:** AWS (EC2, S3, IAM, VPC, Route 53, CloudFront, RDS, Lambda)
- **DevOps:** Git, GitHub Actions, CI/CD
- **Containers:** Docker, Docker Compose, Kubernetes *(learning)*
- **Operating Systems:** Linux, Ubuntu Server, Windows
- **Web Server:** Nginx, Apache
- **Tools:** VS Code, Git, GitHub, Postman, cPanel
- **AI / Machine Learning:** PyTorch, BERT, FinBERT, ABSA

---

## 📜 Certifications & Learning

- **Google Cloud Digital Leader** — Preparation Completed
- **AWS Certified Cloud Practitioner (CLF-C02)** — Preparation / Learning
- **AWS re/Start – CloudIgnite / Forward College** — Ongoing Programme
- **GitHub Certifications (Foundations & Actions)** — In Progress
- **Top Coder Seminar & Competition UiTM 2023** — Competition / Certification

---

## 📬 Contact
- **Email:** [irsyad.iffwat@gmail.com](mailto:irsyad.iffwat@gmail.com)
- **GitHub:** [github.com/Iffwat](https://github.com/Iffwat)
- **LinkedIn:** [linkedin.com/in/irsyad-iffwat](https://linkedin.com/in/irsyad-iffwat)
- **Location:** Cyberjaya, Malaysia

---

## 🗂️ Project Structure

```
.
├── index.html                 # Home page (Vite entry)
├── project-detail.html        # Project detail page (Vite entry)
├── certificates.html          # Certificate archive / showcase room (Vite entry)
├── Resume.pdf                 # Linked from the site as "Resume.pdf"
├── src/
│   ├── css/
│   │   ├── style.css          # Shared styles
│   │   ├── home.css           # Home page styles
│   │   └── certificates.css   # Certificate archive styles
│   ├── js/
│   │   ├── home.js            # Home page interactions (particles, cursor, sliders, ...)
│   │   ├── certificates.js    # Certificate archive (filters, search, viewer)
│   │   └── effects.js         # Shared particles / cursor / tilt / reveal
│   ├── data/certificates.js   # Certificate list (add new certificates here)
│   └── assets/
│       ├── images/            # Profile photo
│       └── icons/aws/         # AWS service icons
├── public/
│   ├── certificates/          # Certificate PDFs + preview images (served as-is)
│   └── projects/              # Project images (served as-is)
├── infra/
│   ├── portfolio-stack.yml    # CloudFormation: S3 + CloudFront + GitHub deploy role
│   └── README.md              # AWS setup steps
├── .github/workflows/
│   └── deploy.yml             # Build and deploy to AWS on push to main
├── docs/                      # Source documents + migration write-up (not deployed)
├── vite.config.js
└── package.json
```

## ☁️ Hosting

The site is live at **https://irsyadiffwat.com**, hosted on AWS: a private S3 bucket
behind CloudFront, deployed by GitHub Actions on every push to `main`. See [docs/aws-migration.md](docs/aws-migration.md) for
the architecture and [infra/README.md](infra/README.md) for setup.

## 🧑‍💻 Development

```bash
npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build
```
