const axios = require('axios');

// In-memory cache for live fetched jobs
let jobsCache = [];
let lastFetchTime = 0;
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// Extensive Multi-Industry & Technical Job Feed with rich corporate listings
const UNIVERSAL_JOB_FEED = [
  // =========================================================================
  // 1. DELHI NCR / NOIDA / GURUGRAM / GURGAON TECH JOBS
  // =========================================================================
  {
    id: 'tech-delhi-zomato-sde2',
    title: 'Software Development Engineer II (SDE 2) - Full Stack (React, Node.js, Go)',
    company: 'Zomato',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (2-5 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹36,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Go', 'PostgreSQL', 'Redis', 'Microservices', 'Docker', 'REST API', 'Git'],
    description: 'Build hyper-scalable merchant and food ordering services handling 50k+ requests/sec. Design resilient microservices with Node.js and modern React frontends.',
    perks: ['Zomato ESOPs', 'Gold Membership', 'Comprehensive Health Cover', 'Flexible Working'],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer%20Zomato&location=Gurgaon',
    portal: 'LinkedIn',
    sourceBadge: 'linkedin',
    postedDate: 'Today'
  },
  {
    id: 'tech-delhi-google-sde3',
    title: 'Software Engineer III - Google Search & AI Services',
    company: 'Google',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Senior (4-8 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹35,00,000 - ₹55,00,000 / yr',
    tags: ['Python', 'Java', 'C++', 'Go', 'Google Cloud (GCP)', 'Distributed Systems', 'Machine Learning', 'SQL', 'Algorithms', 'Git'],
    description: 'Develop large-scale algorithmic systems, ranking pipelines, and natural language infrastructure powering Google Search and Knowledge Graph.',
    perks: ['Google GSUs Equity', 'Free Gourmet Food', 'Family Health Insurance', 'Annual Wellness Grant'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results?q=Software%20Engineer&location=Gurgaon',
    portal: 'Google Careers',
    sourceBadge: 'google',
    postedDate: 'Today'
  },
  {
    id: 'tech-delhi-msft-sde',
    title: 'Software Engineer II - Microsoft 365 & Cloud Platform',
    company: 'Microsoft',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Noida / Delhi NCR, Uttar Pradesh, India',
    city: 'Noida',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹26,00,000 - ₹42,00,000 / yr',
    tags: ['TypeScript', 'JavaScript', 'React', 'C#', '.NET', 'Microsoft Azure', 'Node.js', 'PostgreSQL', 'Docker', 'CI/CD'],
    description: 'Architect collaborative cloud tools and high-throughput real-time collaboration engines for hundreds of millions of Microsoft 365 enterprise users.',
    perks: ['Microsoft Stock Purchase Plan', 'Comprehensive Medical & Dental', 'Fitness Reimbursement'],
    applyUrl: 'https://jobs.careers.microsoft.com/global/en/search?q=Software%20Engineer&lc=Noida',
    portal: 'Microsoft Careers',
    sourceBadge: 'microsoft',
    postedDate: 'Just now'
  },
  {
    id: 'tech-delhi-paytm-backend',
    title: 'Senior Backend Engineer - Core Payments & Gateway API',
    company: 'Paytm',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Senior (4-7 yrs)',
    location: 'Noida / Delhi NCR, India',
    city: 'Noida',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹20,00,000 - ₹34,00,000 / yr',
    tags: ['Java', 'Spring Boot', 'Node.js', 'Python', 'MySQL', 'Redis', 'Kafka', 'Microservices', 'AWS', 'Docker', 'REST API'],
    description: 'Design and optimize core UPI, wallet, and card transaction processing pipelines handling billions of financial operations monthly.',
    perks: ['Performance Bonus', 'Stock Options', 'Family Medical Insurance'],
    applyUrl: 'https://www.naukri.com/backend-developer-jobs-in-noida',
    portal: 'Naukri',
    sourceBadge: 'naukri',
    postedDate: 'Yesterday'
  },
  {
    id: 'tech-delhi-mmt-frontend',
    title: 'Senior Frontend Developer - React.js & Next.js',
    company: 'MakeMyTrip',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹18,00,000 - ₹30,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Redux', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite', 'REST API', 'Git'],
    description: 'Lead consumer-facing flight, hotel, and holiday booking web applications with pixel-perfect responsive UX, sub-second load times, and state management.',
    perks: ['Travel Credits', 'Health Care Plans', 'Hybrid Schedule'],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Frontend%20Developer%20MakeMyTrip&location=Gurgaon',
    portal: 'LinkedIn',
    sourceBadge: 'linkedin',
    postedDate: '2 days ago'
  },
  {
    id: 'tech-delhi-adobe-fullstack',
    title: 'Software Development Engineer - Adobe Creative Cloud Web',
    company: 'Adobe',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-5 yrs)',
    location: 'Noida / Delhi NCR, India',
    city: 'Noida',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹25,00,000 - ₹40,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'WebAssembly', 'Node.js', 'WebGL', 'AWS', 'HTML5', 'CSS3', 'Git'],
    description: 'Build high-performance web-based creative editing tools (Photoshop on Web, Express) supporting millions of global creative artists.',
    perks: ['Adobe Equity Grants', 'Educational Reimbursement', 'Health & Wellness Benefit'],
    applyUrl: 'https://in.indeed.com/jobs?q=software+engineer+adobe&l=Noida',
    portal: 'Indeed',
    sourceBadge: 'indeed',
    postedDate: 'Today'
  },
  {
    id: 'tech-delhi-bharatpe-sde',
    title: 'Full Stack Engineer - Merchant FinTech Solutions (React & Python/Node)',
    company: 'BharatPe',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (2-5 yrs)',
    location: 'Delhi NCR / Gurugram, India',
    city: 'Delhi',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹18,00,000 - ₹28,00,000 / yr',
    tags: ['React', 'Node.js', 'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'AWS', 'Docker', 'REST API', 'JavaScript'],
    description: 'Build merchant banking, lending APIs, and QR point-of-sale applications powering millions of local retail stores.',
    perks: ['ESOPs', 'Comprehensive Medical', 'Free Food & Snacks'],
    applyUrl: 'https://www.naukri.com/full-stack-developer-jobs-in-delhi-ncr',
    portal: 'Naukri',
    sourceBadge: 'naukri',
    postedDate: '1 day ago'
  },
  {
    id: 'tech-delhi-swiggy-instamart',
    title: 'Software Development Engineer - Quick Commerce & Logistics',
    company: 'Swiggy',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-5 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹35,00,000 / yr',
    tags: ['Java', 'Go', 'Node.js', 'React', 'Kafka', 'PostgreSQL', 'AWS', 'Microservices', 'Docker', 'Distributed Systems'],
    description: 'Engineer 10-minute delivery routing algorithms, dark store inventory pipelines, and high-frequency dispatch microservices.',
    perks: ['Swiggy ESOPs', 'Family Medical Insurance', 'Annual Travel Allowance'],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer%20Swiggy&location=Gurgaon',
    portal: 'LinkedIn',
    sourceBadge: 'linkedin',
    postedDate: 'Today'
  },
  {
    id: 'tech-delhi-airtel-devops',
    title: 'Cloud & DevOps Engineer - Kubernetes, Terraform, AWS/GCP',
    company: 'Airtel Digital / X Labs',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Senior (4-7 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹20,00,000 - ₹32,00,000 / yr',
    tags: ['AWS', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Python', 'Linux', 'Git', 'Microservices'],
    description: 'Scale multi-cloud Kubernetes clusters, automated zero-downtime CI/CD pipelines, and observability for 300M+ digital telco subscribers.',
    perks: ['Performance Bonus', 'Medical Insurance', 'Flexible Hybrid Work'],
    applyUrl: 'https://www.naukri.com/devops-engineer-jobs-in-gurgaon',
    portal: 'Naukri',
    sourceBadge: 'naukri',
    postedDate: 'Yesterday'
  },
  {
    id: 'tech-delhi-amazon-sde',
    title: 'Software Development Engineer II (SDE 2) - Supply Chain Tech',
    company: 'Amazon',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Senior (4-7 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹32,00,000 - ₹50,00,000 / yr',
    tags: ['Java', 'Python', 'AWS', 'Node.js', 'PostgreSQL', 'DynamoDB', 'Microservices', 'Distributed Systems', 'Git'],
    description: 'Build predictive fulfilment models, automated vendor replenishment systems, and resilient cloud workflows for Amazon India.',
    perks: ['Amazon RSUs', 'Comprehensive Health Plan', 'Relocation Support'],
    applyUrl: 'https://www.amazon.jobs/en/search?base_query=Software+Development+Engineer&country=IND&city=Gurugram',
    portal: 'Amazon Careers',
    sourceBadge: 'amazon',
    postedDate: 'Today'
  },

  // =========================================================================
  // 2. BENGALURU TECH JOBS
  // =========================================================================
  {
    id: 'tech-blr-google-fullstack',
    title: 'Software Engineer II, Full Stack (React, TypeScript, Go, GCP)',
    company: 'Google',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-5 yrs)',
    location: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹28,00,000 - ₹45,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Go', 'Node.js', 'Google Cloud (GCP)', 'Microservices', 'Distributed Systems', 'SQL', 'Git'],
    description: 'Design, develop, test, deploy, and scale web applications used by billions of global Google Workspace & Cloud users.',
    perks: ['Health Insurance', 'Stock Options (GSUs)', 'Free Gourmet Meals', 'Learning Allowance'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results?q=Software%20Engineer%20Full%20Stack&location=Bengaluru',
    portal: 'Google Careers',
    sourceBadge: 'google',
    postedDate: 'Today'
  },
  {
    id: 'tech-blr-flipkart-sde2',
    title: 'Senior Software Engineer (SDE 2) - Frontend & Mobile Web (React, Next.js)',
    company: 'Flipkart',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹24,00,000 - ₹38,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Redux', 'Tailwind CSS', 'GraphQL', 'REST API', 'Vite', 'Jest'],
    description: 'Deliver lightning-fast e-commerce shopping workflows, checkout experiences, and web app performance for 100M+ active users.',
    perks: ['Flipkart Stock Grants', 'Family Medical Cover', 'Wellness Allowance'],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer%20Flipkart&location=Bengaluru',
    portal: 'LinkedIn',
    sourceBadge: 'linkedin',
    postedDate: 'Today'
  },
  {
    id: 'tech-blr-razorpay-backend',
    title: 'Backend Engineer - Payments Infrastructure (Node.js, Go, PostgreSQL)',
    company: 'Razorpay',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (2-5 yrs)',
    location: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹34,00,000 / yr',
    tags: ['Node.js', 'Go', 'Express.js', 'PostgreSQL', 'Redis', 'Kafka', 'AWS', 'Docker', 'Microservices', 'REST API'],
    description: 'Scale mission-critical banking integrations, payment reconciliation microservices, and webhook delivery pipelines.',
    perks: ['Generous ESOPs', 'Comprehensive Insurance', 'Flexible Work Policy'],
    applyUrl: 'https://in.indeed.com/jobs?q=software+engineer+razorpay&l=Bengaluru',
    portal: 'Indeed',
    sourceBadge: 'indeed',
    postedDate: 'Yesterday'
  },
  {
    id: 'tech-blr-cred-fullstack',
    title: 'Product Engineer - Full Stack (React, Node.js, Python, AWS)',
    company: 'CRED',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹28,00,000 - ₹44,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'AWS', 'PostgreSQL', 'Redis', 'Docker', 'Git'],
    description: 'Craft ultra-sleek, gamified financial reward products, credit card management features, and real-time backend systems.',
    perks: ['High-Value ESOPs', 'Premium Health Plan', 'Catered Meals'],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer%20CRED&location=Bengaluru',
    portal: 'LinkedIn',
    sourceBadge: 'linkedin',
    postedDate: 'Today'
  },
  {
    id: 'tech-blr-amazon-aws-sde1',
    title: 'Software Development Engineer I (SDE 1) - AWS Cloud Services',
    company: 'Amazon',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Junior/Entry (0-2 yrs)',
    location: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹32,00,000 / yr',
    tags: ['Java', 'Python', 'AWS', 'JavaScript', 'Node.js', 'PostgreSQL', 'Docker', 'Distributed Systems', 'Git'],
    description: 'Build hyperscale cloud primitives for Amazon Web Services. Design highly available distributed systems and secure APIs.',
    perks: ['Amazon RSUs', 'Health Plan', 'Mentorship Program'],
    applyUrl: 'https://www.amazon.jobs/en/search?base_query=Software+Development+Engineer&city=Bengaluru',
    portal: 'Amazon Careers',
    sourceBadge: 'amazon',
    postedDate: 'Today'
  },

  // =========================================================================
  // 3. HYDERABAD TECH JOBS
  // =========================================================================
  {
    id: 'tech-hyd-msft-azure',
    title: 'Software Development Engineer - Azure Cloud Core (Node.js, C#, React)',
    company: 'Microsoft',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Hyderabad, Telangana, India',
    city: 'Hyderabad',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹24,00,000 - ₹38,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'C#', '.NET', 'Microsoft Azure', 'PostgreSQL', 'Docker', 'Microservices'],
    description: 'Build Azure developer platform cloud microservices and SDK developer web tools using React and Node.js.',
    perks: ['Microsoft Stock Purchase Plan', 'Medical & Dental', 'Fitness Reimbursement'],
    applyUrl: 'https://jobs.careers.microsoft.com/global/en/search?q=Software%20Engineer&lc=Hyderabad',
    portal: 'Microsoft Careers',
    sourceBadge: 'microsoft',
    postedDate: 'Just now'
  },
  {
    id: 'tech-hyd-google-sde',
    title: 'Software Engineer - Cloud Identity & Access Systems',
    company: 'Google',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Hyderabad, Telangana, India',
    city: 'Hyderabad',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹28,00,000 - ₹46,00,000 / yr',
    tags: ['Java', 'Python', 'Go', 'Google Cloud (GCP)', 'Kubernetes', 'SQL', 'Distributed Systems', 'Git'],
    description: 'Develop enterprise-grade identity authentication, security infrastructure, and authorization microservices.',
    perks: ['Google GSUs', 'Comprehensive Health Plan', 'Annual Learning Budget'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results?q=Software%20Engineer&location=Hyderabad',
    portal: 'Google Careers',
    sourceBadge: 'google',
    postedDate: 'Today'
  },
  {
    id: 'tech-hyd-oracle-java',
    title: 'Principal Software Developer - Cloud Database & Microservices',
    company: 'Oracle',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Senior (5-8 yrs)',
    location: 'Hyderabad, Telangana, India',
    city: 'Hyderabad',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹26,00,000 - ₹42,00,000 / yr',
    tags: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'Docker', 'Kubernetes', 'Microservices', 'REST API', 'Linux'],
    description: 'Architect distributed cloud autonomous database management layers and multi-tenant high-throughput query APIs.',
    perks: ['Oracle RSUs', 'Medical Insurance', 'Flexible Hours'],
    applyUrl: 'https://www.naukri.com/software-developer-jobs-in-hyderabad',
    portal: 'Naukri',
    sourceBadge: 'naukri',
    postedDate: 'Yesterday'
  },

  // =========================================================================
  // 4. PUNE / MUMBAI TECH JOBS
  // =========================================================================
  {
    id: 'tech-pune-barclays-fullstack',
    title: 'Lead Full Stack Developer - Digital Banking & APIs (React & Java/Node)',
    company: 'Barclays Global',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Senior (5-8 yrs)',
    location: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹35,00,000 / yr',
    tags: ['JavaScript', 'TypeScript', 'React', 'Java', 'Spring Boot', 'Node.js', 'PostgreSQL', 'AWS', 'Docker', 'CI/CD'],
    description: 'Lead engineering teams developing real-time wealth management portals, corporate banking interfaces, and secure microservices.',
    perks: ['Annual Performance Bonus', 'Comprehensive Health Plan', 'Retirement PF/Gratuity'],
    applyUrl: 'https://www.naukri.com/full-stack-developer-jobs-in-pune',
    portal: 'Naukri',
    sourceBadge: 'naukri',
    postedDate: 'Today'
  },
  {
    id: 'tech-mumbai-jio-backend',
    title: 'Senior Backend Engineer - Jio Cloud Platforms (Python, FastAPI, Redis)',
    company: 'Reliance Jio Digital',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Mumbai / Navi Mumbai, India',
    city: 'Mumbai',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹18,00,000 - ₹30,00,000 / yr',
    tags: ['Python', 'FastAPI', 'Django', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'Kubernetes', 'Microservices', 'REST API'],
    description: 'Scale 5G entertainment, digital streaming, and IoT cloud backend microservices serving 400M+ Indian telecom users.',
    perks: ['Jio Digital Perks', 'Health Cover', 'Performance Bonus'],
    applyUrl: 'https://in.indeed.com/jobs?q=python+developer&l=Mumbai',
    portal: 'Indeed',
    sourceBadge: 'indeed',
    postedDate: '2 days ago'
  },

  // =========================================================================
  // 5. REMOTE / GLOBAL TECH JOBS
  // =========================================================================
  {
    id: 'tech-remote-stripe-frontend',
    title: 'Frontend Engineer - Dashboard & Payment UI (React, TypeScript, Next.js)',
    company: 'Stripe',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Remote (India / Global)',
    city: 'Remote',
    country: 'Global',
    isRemote: true,
    jobType: 'Full-time',
    salary: '$90,000 - $135,000 / yr (₹75L - ₹1.1Cr)',
    tags: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'GraphQL', 'REST API', 'Jest', 'Git'],
    description: 'Build the world-renowned Stripe developer dashboard, merchant analytics interfaces, and checkout components with supreme design polish.',
    perks: ['100% Remote', 'Generous Stripe Equity', 'Home Office Allowance ($2,000)', 'Unlimited PTO'],
    applyUrl: 'https://stripe.com/jobs',
    portal: 'Direct Careers',
    sourceBadge: 'partner',
    postedDate: 'Today'
  },
  {
    id: 'tech-remote-vercel-fullstack',
    title: 'Full Stack Engineer - Next.js & Edge Runtime',
    company: 'Vercel',
    roleCategory: 'Technology & Software',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Remote (Worldwide)',
    city: 'Remote',
    country: 'Global',
    isRemote: true,
    jobType: 'Full-time',
    salary: '$100,000 - $145,000 / yr (₹83L - ₹1.2Cr)',
    tags: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Rust', 'Serverless', 'AWS', 'Git'],
    description: 'Empower millions of web developers by improving Next.js compiler performance, edge rendering capabilities, and deployment workflows.',
    perks: ['Work from Anywhere', 'Stock Options', 'Flexible Hours', 'Health Stipend'],
    applyUrl: 'https://vercel.com/careers',
    portal: 'Direct Careers',
    sourceBadge: 'partner',
    postedDate: 'Just now'
  },

  // =========================================================================
  // 6. NON-TECH MULTI-INDUSTRY JOBS (SALES, MKT, HR, FINANCE, DESIGN, OPS)
  // =========================================================================
  {
    id: 'job-sales-google',
    title: 'Enterprise Account Executive - Google Cloud Sales',
    company: 'Google',
    roleCategory: 'Sales & Business Development',
    experienceRequired: 'Mid-Level (3-6 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹24,00,000 - ₹38,00,000 / yr + Incentives',
    tags: ['B2B Sales', 'Enterprise Sales', 'CRM', 'Salesforce', 'Client Acquisition', 'Negotiation', 'Lead Generation', 'Cloud Sales'],
    description: 'Drive strategic cloud transformation deals with enterprise leaders across South Asia. Manage sales pipelines, client relationships, and business presentations.',
    perks: ['Uncapped Sales Commission', 'Google Stock Options (GSUs)', 'Health Insurance for Family', 'Annual Learning Grant'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results?q=Enterprise%20Account%20Executive&location=Gurgaon',
    portal: 'Google Careers',
    sourceBadge: 'google',
    postedDate: 'Today'
  },
  {
    id: 'job-mkt-swiggy',
    title: 'Senior Performance Marketing & Growth Lead (Meta Ads, Google Ads)',
    company: 'Swiggy',
    roleCategory: 'Marketing & Growth',
    experienceRequired: 'Senior (4-7 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹34,00,000 / yr',
    tags: ['Digital Marketing', 'Performance Marketing', 'Google Ads', 'Meta Ads', 'Google Analytics', 'Conversion Rate Optimization', 'Campaign Management'],
    description: 'Scale multi-million dollar user acquisition and retention campaigns across food delivery, Instamart, and dineout services.',
    perks: ['Generous ESOPs', 'Comprehensive Medical', 'Annual Travel Allowance', 'Hybrid Work'],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Performance%20Marketing%20Swiggy&location=Gurgaon',
    portal: 'LinkedIn',
    sourceBadge: 'linkedin',
    postedDate: 'Today'
  },
  {
    id: 'job-fin-deloitte',
    title: 'Senior Financial Analyst - Corporate Financial Planning & Analysis',
    company: 'Deloitte',
    roleCategory: 'Finance & Accounting',
    experienceRequired: 'Senior (4-7 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹18,00,000 - ₹28,00,000 / yr',
    tags: ['Financial Modeling', 'Financial Analysis', 'Advanced Excel', 'Budgeting', 'Financial Forecasting', 'Valuation', 'Variance Analysis', 'SAP FICO'],
    description: 'Deliver strategic financial planning, budgeting, executive board forecasts, and risk modeling for global Fortune 500 clients.',
    perks: ['Global Mobility Opportunities', 'Comprehensive Health Plan', 'Certification Sponsorship (CFA/CPA)', 'Performance Bonus'],
    applyUrl: 'https://www.naukri.com/financial-analyst-jobs-in-gurgaon',
    portal: 'Naukri',
    sourceBadge: 'naukri',
    postedDate: 'Today'
  },
  {
    id: 'job-hr-msft',
    title: 'Senior Talent Acquisition Partner & Technical Recruiter',
    company: 'Microsoft',
    roleCategory: 'Human Resources (HR)',
    experienceRequired: 'Senior (5-8 yrs)',
    location: 'Noida / Delhi NCR, India',
    city: 'Noida',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹22,00,000 - ₹34,00,000 / yr',
    tags: ['Talent Acquisition', 'Technical Recruiting', 'Interviewing', 'Employer Branding', 'Workday', 'HRMS', 'Screening Resumes', 'Compensation and Benefits'],
    description: 'Lead executive and senior engineering hiring across Microsoft India Development Centers. Champion diversity, equity, and candidate experience.',
    perks: ['Microsoft Stock Purchase Plan', 'Family Health Care', 'Annual Bonus', 'Child Care Assistance'],
    applyUrl: 'https://jobs.careers.microsoft.com/global/en/search?q=Talent%20Acquisition&lc=Noida',
    portal: 'Microsoft Careers',
    sourceBadge: 'microsoft',
    postedDate: 'Today'
  },
  {
    id: 'job-design-zomato',
    title: 'Creative Graphic Designer & Motion Artist (Adobe Suite, Blender)',
    company: 'Zomato',
    roleCategory: 'Design & Creative',
    experienceRequired: 'Mid-Level (2-5 yrs)',
    location: 'Gurugram / Delhi NCR, India',
    city: 'Gurugram',
    country: 'India',
    isRemote: false,
    jobType: 'Full-time',
    salary: '₹12,00,000 - ₹20,00,000 / yr',
    tags: ['Graphic Design', 'Adobe Photoshop', 'Adobe Illustrator', 'Adobe Premiere Pro', 'After Effects', 'Motion Graphics', 'Branding Identity', 'Storyboarding'],
    description: 'Create viral social media visuals, brand advertising campaigns, video edits, and motion graphic assets for Zomato & Blinkit marketing.',
    perks: ['Zomato Gold Pass', 'ESOPs', 'Creative Workspace', 'Health Benefits'],
    applyUrl: 'https://in.indeed.com/jobs?q=graphic+designer+zomato&l=Delhi',
    portal: 'Indeed',
    sourceBadge: 'indeed',
    postedDate: '2 days ago'
  }
];

/**
 * Normalizes raw jobs from live API feeds
 */
function normalizeJobicyJob(job) {
  return {
    id: `jobicy-${job.id || Math.random().toString(36).substring(7)}`,
    title: job.jobTitle || 'Professional Specialist',
    company: job.companyName || 'Global Tech Co',
    roleCategory: mapIndustryCategory(job.jobIndustry?.[0] || job.jobTitle || ''),
    experienceRequired: 'Mid-Level',
    location: job.jobGeo || 'Remote / Worldwide',
    city: 'Remote',
    country: 'Global',
    isRemote: true,
    jobType: job.jobType?.[0] || 'Full-time',
    salary: job.annualSalaryMin ? `$${job.annualSalaryMin} - $${job.annualSalaryMax || ''}` : 'Competitive (USD)',
    tags: extractTagsFromText((job.jobTitle || '') + ' ' + (job.jobDescription || '') + ' ' + (job.jobIndustry || []).join(' ')),
    description: cleanHtml(job.jobExcerpt || job.jobDescription || ''),
    perks: ['100% Remote Work', 'Flexible Schedule', 'Global Team'],
    applyUrl: job.url || 'https://jobicy.com',
    portal: 'Jobicy Feed',
    sourceBadge: 'web',
    postedDate: job.pubDate ? new Date(job.pubDate).toLocaleDateString() : 'Today'
  };
}

function normalizeRemotiveJob(job) {
  const tags = Array.isArray(job.tags) ? job.tags : [];
  return {
    id: `remotive-${job.id}`,
    title: job.title || 'Software Role',
    company: job.company_name || 'Enterprise Cloud Co',
    roleCategory: mapIndustryCategory(job.category || job.title || ''),
    experienceRequired: 'Mid/Senior',
    location: job.candidate_required_location || 'Remote, Global',
    city: 'Remote',
    country: 'Global',
    isRemote: true,
    jobType: job.job_type || 'Full-time',
    salary: job.salary || 'Competitive (USD)',
    tags: tags.length > 0 ? tags : extractTagsFromText(job.title + ' ' + (job.description || '')),
    description: cleanHtml(job.description || ''),
    perks: ['Work from Anywhere', 'Flexible Hours', 'Equipment Allowance'],
    applyUrl: job.url,
    portal: 'Remotive',
    sourceBadge: 'remotive',
    postedDate: job.publication_date ? new Date(job.publication_date).toLocaleDateString() : 'Recently'
  };
}

function normalizeArbeitnowJob(job) {
  return {
    id: `arbeitnow-${job.slug || Math.random().toString(36).substring(7)}`,
    title: job.title || 'Technical Specialist',
    company: job.company_name || 'Global Organization',
    roleCategory: mapIndustryCategory(job.title || ''),
    experienceRequired: 'Mid-Level',
    location: job.location || (job.remote ? 'Remote' : 'Europe / Global'),
    city: job.remote ? 'Remote' : (job.location || 'Global'),
    country: 'Global',
    isRemote: job.remote || false,
    jobType: job.job_types?.[0] || 'Full-time',
    salary: 'Market Competitive',
    tags: Array.isArray(job.tags) && job.tags.length > 0 ? job.tags : extractTagsFromText(job.title + ' ' + (job.description || '')),
    description: cleanHtml(job.description || ''),
    perks: ['Health Plan', 'Paid Holidays', 'Learning Budget'],
    applyUrl: job.url,
    portal: 'Direct Careers',
    sourceBadge: 'partner',
    postedDate: job.created_at ? new Date(job.created_at * 1000).toLocaleDateString() : 'Recently'
  };
}

function mapIndustryCategory(text) {
  const t = (text || '').toLowerCase();
  if (t.includes('sales') || t.includes('business dev') || t.includes('account')) return 'Sales & Business Development';
  if (t.includes('marketing') || t.includes('growth') || t.includes('seo') || t.includes('content') || t.includes('social media')) return 'Marketing & Growth';
  if (t.includes('finance') || t.includes('account') || t.includes('tax') || t.includes('audit')) return 'Finance & Accounting';
  if (t.includes('hr') || t.includes('talent') || t.includes('recruit') || t.includes('people')) return 'Human Resources (HR)';
  if (t.includes('design') || t.includes('ui') || t.includes('ux') || t.includes('creative') || t.includes('visual')) return 'Design & Creative';
  if (t.includes('ops') || t.includes('operation') || t.includes('support') || t.includes('success') || t.includes('customer')) return 'Operations & Customer Success';
  if (t.includes('health') || t.includes('clinical') || t.includes('pharma') || t.includes('medical')) return 'Healthcare & Sciences';
  if (t.includes('engineer') && (t.includes('civil') || t.includes('mech') || t.includes('cad') || t.includes('site'))) return 'Engineering & Manufacturing';
  return 'Technology & Software';
}

function cleanHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 750);
}

function extractTagsFromText(text) {
  const commonKeywords = [
    // Tech & Software
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'Python', 'Django', 'FastAPI', 'Java', 'Spring Boot',
    'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'AWS', 'GCP', 'Docker', 'Kubernetes', 'Git', 'REST API',
    'GraphQL', 'Next.js', 'Vue.js', 'Tailwind CSS', 'Redux', 'Microservices', 'Linux', 'CI/CD',
    // Sales & Mkt
    'B2B Sales', 'Lead Generation', 'CRM', 'Salesforce', 'HubSpot', 'Digital Marketing', 'SEO', 'Google Ads', 'Meta Ads', 'Content Strategy',
    // Finance & HR
    'Financial Analysis', 'Financial Modeling', 'Accounting', 'Tally', 'Advanced Excel', 'Auditing', 'Talent Acquisition', 'Workday', 'HRMS',
    // Design & Ops
    'UI/UX Design', 'Figma', 'Adobe Photoshop', 'Graphic Design', 'Operations Management', 'Supply Chain Management', 'Customer Success', 'Zendesk'
  ];
  const lower = text.toLowerCase();
  return commonKeywords.filter(kw => {
    const escaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
  });
}

/**
 * Generates tailored Google for Jobs + Multi-Platform Direct Search Deep Links for ANY role
 */
function generateGoogleAndWebDeepLinks(profile, location = '') {
  const role = profile.primaryRole || 'Software Engineer';
  const skills = (profile.skills || []).slice(0, 3).join(' ');
  const targetLoc = location && location !== 'all' ? location : (profile.detectedLocation || 'India');

  const googleJobsQuery = encodeURIComponent(`${role} ${skills} jobs in ${targetLoc}`);
  const googleJobsUrl = `https://www.google.com/search?ibp=htl;jobs&q=${googleJobsQuery}`;

  return {
    googleJobs: {
      name: 'Google for Jobs (Entire Web)',
      headline: 'Search All Web Jobs Matching Your CV',
      url: googleJobsUrl,
      queryDisplay: `${role} (${skills || profile.primaryCategory}) in ${targetLoc}`
    },
    portalLinks: [
      {
        portal: 'Google for Jobs (Web-Wide)',
        badge: 'google-jobs',
        icon: '🌐',
        name: 'Google for Jobs (All Web)',
        desc: 'Aggregates jobs from every career page & company across the internet',
        url: googleJobsUrl
      },
      {
        portal: 'LinkedIn Jobs',
        badge: 'linkedin',
        icon: '💼',
        name: 'LinkedIn Jobs',
        desc: 'Live posts from corporate recruiters & startups',
        url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role + ' ' + skills)}&location=${encodeURIComponent(targetLoc)}`
      },
      {
        portal: 'Naukri.com',
        badge: 'naukri',
        icon: '🔷',
        name: 'Naukri.com',
        desc: 'Top Indian enterprise & multi-industry roles',
        url: `https://www.naukri.com/${role.toLowerCase().replace(/\s+/g, '-')}-jobs-in-${targetLoc.toLowerCase().replace(/\s+/g, '-')}`
      },
      {
        portal: 'Indeed',
        badge: 'indeed',
        icon: '🌐',
        name: 'Indeed Worldwide',
        desc: 'Direct corporate postings',
        url: `https://in.indeed.com/jobs?q=${encodeURIComponent(role + ' ' + skills)}&l=${encodeURIComponent(targetLoc)}`
      },
      {
        portal: 'Google Careers',
        badge: 'google',
        icon: '🔍',
        name: 'Google Careers Official',
        desc: 'Official jobs at Google LLC',
        url: `https://www.google.com/about/careers/applications/jobs/results?q=${encodeURIComponent(role)}&location=${encodeURIComponent(targetLoc)}`
      },
      {
        portal: 'Microsoft Careers',
        badge: 'microsoft',
        icon: '🪟',
        name: 'Microsoft Careers',
        desc: 'Official jobs at Microsoft Corp',
        url: `https://jobs.careers.microsoft.com/global/en/search?q=${encodeURIComponent(role)}&lc=${encodeURIComponent(targetLoc)}`
      },
      {
        portal: 'Amazon Jobs',
        badge: 'amazon',
        icon: '📦',
        name: 'Amazon Careers',
        desc: 'Official jobs at Amazon',
        url: `https://www.amazon.jobs/en/search?base_query=${encodeURIComponent(role)}`
      }
    ]
  };
}

/**
 * Fetches all available live jobs from multiple live web APIs & feeds
 */
async function fetchLiveJobs() {
  const now = Date.now();
  if (jobsCache.length > 0 && (now - lastFetchTime) < CACHE_TTL) {
    return jobsCache;
  }

  let aggregatedJobs = [...UNIVERSAL_JOB_FEED];

  // 1. Fetch from Jobicy Live API
  try {
    const jobicyRes = await axios.get('https://jobicy.com/api/v2/remote-jobs?count=25', {
      timeout: 5000,
      headers: { 'User-Agent': 'JobFit-AI-Universal' }
    });
    if (jobicyRes.data && Array.isArray(jobicyRes.data.jobs)) {
      const liveJobicy = jobicyRes.data.jobs.slice(0, 20).map(normalizeJobicyJob);
      aggregatedJobs = [...liveJobicy, ...aggregatedJobs];
    }
  } catch (err) {
    // Fallback
  }

  // 2. Fetch from Remotive API
  try {
    const remotiveRes = await axios.get('https://remotive.com/api/remote-jobs?limit=30', {
      timeout: 4500,
      headers: { 'User-Agent': 'JobFit-AI-Universal' }
    });
    if (remotiveRes.data && Array.isArray(remotiveRes.data.jobs)) {
      const liveRemotiveJobs = remotiveRes.data.jobs.slice(0, 20).map(normalizeRemotiveJob);
      aggregatedJobs = [...aggregatedJobs, ...liveRemotiveJobs];
    }
  } catch (err) {
    // Fallback
  }

  // 3. Fetch from Arbeitnow API
  try {
    const arbeitnowRes = await axios.get('https://www.arbeitnow.com/api/job-board-api', {
      timeout: 4500,
      headers: { 'User-Agent': 'JobFit-AI-Universal' }
    });
    if (arbeitnowRes.data && Array.isArray(arbeitnowRes.data.data)) {
      const liveArbeitnowJobs = arbeitnowRes.data.data.slice(0, 20).map(normalizeArbeitnowJob);
      aggregatedJobs = [...aggregatedJobs, ...liveArbeitnowJobs];
    }
  } catch (err) {
    // Fallback
  }

  // Deduplicate by Title + Company
  const seen = new Set();
  const uniqueJobs = [];
  for (const job of aggregatedJobs) {
    const key = `${job.title.toLowerCase().trim()}_${job.company.toLowerCase().trim()}_${job.location.toLowerCase().trim()}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueJobs.push(job);
    }
  }

  jobsCache = uniqueJobs;
  lastFetchTime = now;
  return jobsCache;
}

/**
 * Computes match score and relevance between candidate profile and a job listing
 */
function calculateMatch(candidateProfile, job) {
  const candidateSkills = (candidateProfile.skills || []).map(s => s.toLowerCase());
  const jobTags = (job.tags || []).map(t => t.toLowerCase());
  const jobTitle = job.title.toLowerCase();
  const jobDesc = (job.description || '').toLowerCase();
  const candidateRole = (candidateProfile.primaryRole || '').toLowerCase();
  const candidateCat = (candidateProfile.primaryCategory || '').toLowerCase();
  const jobCat = (job.roleCategory || '').toLowerCase();

  const matchedSkills = [];
  const missingSkills = [];

  jobTags.forEach(tag => {
    const matched = candidateSkills.some(skill => 
      skill.includes(tag) || tag.includes(skill)
    );
    if (matched) {
      if (!matchedSkills.includes(tag)) matchedSkills.push(tag);
    } else {
      if (!missingSkills.includes(tag)) missingSkills.push(tag);
    }
  });

  candidateSkills.forEach(skill => {
    if (jobDesc.includes(skill) || jobTitle.includes(skill)) {
      if (!matchedSkills.includes(skill)) {
        matchedSkills.push(skill);
      }
    }
  });

  // Check Category Alignment
  const categoryMatched = candidateCat && jobCat && (
    candidateCat.includes(jobCat) || jobCat.includes(candidateCat) ||
    (candidateCat.includes('Technology') && jobCat.includes('Technology')) ||
    (candidateCat.includes('Marketing') && jobCat.includes('Marketing')) ||
    (candidateCat.includes('Finance') && jobCat.includes('Finance')) ||
    (candidateCat.includes('Human Resources') && jobCat.includes('Human Resources')) ||
    (candidateCat.includes('Sales') && jobCat.includes('Sales')) ||
    (candidateCat.includes('Design') && jobCat.includes('Design')) ||
    (candidateCat.includes('Operations') && jobCat.includes('Operations')) ||
    (candidateCat.includes('Engineering') && jobCat.includes('Engineering')) ||
    (candidateCat.includes('Healthcare') && jobCat.includes('Healthcare'))
  );

  // Check Role Title Alignment
  const roleKeywords = candidateRole.split(/\s+/).filter(w => w.length > 2);
  let roleMatched = false;
  for (const word of roleKeywords) {
    if (jobTitle.includes(word.toLowerCase())) {
      roleMatched = true;
      break;
    }
  }

  // Determine True Relevance: must have skill match OR category match OR role match
  const isRelevant = matchedSkills.length > 0 || categoryMatched || roleMatched;

  if (!isRelevant) {
    return {
      isRelevant: false,
      score: 0,
      matchBadge: 'Not Relevant',
      badgeColor: 'amber',
      matchedSkills: [],
      missingSkills: jobTags.slice(0, 4),
      reason: 'No skill or domain overlap with your background'
    };
  }

  let score = 50; // Base relevance score
  if (jobTags.length > 0) {
    const matchRatio = matchedSkills.length / Math.max(jobTags.length, 1);
    score += Math.min(30, Math.round(matchRatio * 30));
  } else {
    score += Math.min(25, matchedSkills.length * 6);
  }

  score += Math.min(10, matchedSkills.length * 2);

  if (categoryMatched) score += 10;
  if (roleMatched) score += 10;

  // Experience level bonus
  const exp = (candidateProfile.experienceLevel || '').toLowerCase();
  if (exp.includes('senior') && (jobTitle.includes('senior') || (job.experienceRequired || '').includes('Senior') || (job.experienceRequired || '').includes('Lead'))) score += 5;
  else if (exp.includes('junior') && (jobTitle.includes('junior') || jobTitle.includes('entry') || (job.experienceRequired || '').includes('Junior'))) score += 5;
  else if (exp.includes('mid') && !jobTitle.includes('senior') && !jobTitle.includes('lead')) score += 4;

  const finalScore = Math.min(98, Math.max(50, score));

  let matchBadge = 'Good Match';
  let badgeColor = 'blue';
  if (finalScore >= 80) {
    matchBadge = 'High Match';
    badgeColor = 'green';
  } else if (finalScore >= 65) {
    matchBadge = 'Strong Match';
    badgeColor = 'purple';
  } else {
    matchBadge = 'Relevant Match';
    badgeColor = 'blue';
  }

  return {
    isRelevant: true,
    score: finalScore,
    matchBadge,
    badgeColor,
    matchedSkills: matchedSkills.map(formatDisplayTag),
    missingSkills: missingSkills.slice(0, 4).map(formatDisplayTag),
    reason: roleMatched ? `Matches your background in ${candidateProfile.primaryRole}` : `Strong alignment with your skills in ${candidateProfile.primaryCategory}`
  };
}

function formatDisplayTag(tag) {
  return tag.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/**
 * Matches jobs and filters by multi-criteria (strictly returning relevant jobs)
 */
async function matchJobsWithProfile(candidateProfile, filters = {}) {
  const allJobs = await fetchLiveJobs();

  let scoredJobs = allJobs
    .map(job => ({
      ...job,
      match: calculateMatch(candidateProfile, job)
    }))
    .filter(job => job.match.isRelevant); // STRICTLY ONLY RELEVANT JOBS

  // 1. Company Filter
  if (filters.company && filters.company !== 'all') {
    const targetComp = filters.company.toLowerCase();
    scoredJobs = scoredJobs.filter(job => (job.company || '').toLowerCase().includes(targetComp));
  }

  // 2. Role / Domain Filter
  if (filters.role && filters.role !== 'all') {
    const targetRole = filters.role.toLowerCase();
    scoredJobs = scoredJobs.filter(job => 
      (job.roleCategory || '').toLowerCase().includes(targetRole) ||
      (job.title || '').toLowerCase().includes(targetRole)
    );
  }

  // 3. Location Filter (Enhanced for Indian Metros & Regions)
  if (filters.location && filters.location !== 'all') {
    const targetLoc = filters.location.toLowerCase();
    scoredJobs = scoredJobs.filter(job => {
      const loc = (job.location || '').toLowerCase();
      const city = (job.city || '').toLowerCase();

      if (targetLoc === 'remote') {
        return job.isRemote || loc.includes('remote');
      }
      if (targetLoc === 'india') {
        return (job.country || '').toLowerCase() === 'india' ||
               loc.includes('india') ||
               ['bengaluru', 'bangalore', 'hyderabad', 'pune', 'mumbai', 'noida', 'gurgaon', 'gurugram', 'delhi', 'chennai'].some(c => loc.includes(c));
      }
      if (targetLoc.includes('delhi') || targetLoc.includes('noida') || targetLoc.includes('gurgaon') || targetLoc.includes('gurugram')) {
        return ['delhi', 'noida', 'gurgaon', 'gurugram', 'ncr'].some(c => loc.includes(c) || city.includes(c));
      }
      if (targetLoc.includes('bengaluru') || targetLoc.includes('bangalore')) {
        return loc.includes('bengaluru') || loc.includes('bangalore') || city.includes('bengaluru');
      }
      if (targetLoc.includes('mumbai')) {
        return loc.includes('mumbai') || loc.includes('navi mumbai') || loc.includes('thane') || city.includes('mumbai');
      }
      if (targetLoc.includes('pune')) {
        return loc.includes('pune') || city.includes('pune');
      }
      if (targetLoc.includes('hyderabad')) {
        return loc.includes('hyderabad') || loc.includes('secunderabad') || city.includes('hyderabad');
      }
      if (targetLoc.includes('chennai')) {
        return loc.includes('chennai') || city.includes('chennai');
      }

      return loc.includes(targetLoc) || city.includes(targetLoc);
    });
  }

  // 4. Portal Filter
  if (filters.portal && filters.portal !== 'all') {
    const targetPortal = filters.portal.toLowerCase();
    scoredJobs = scoredJobs.filter(job => 
      (job.portal || '').toLowerCase().includes(targetPortal) ||
      (job.sourceBadge || '').toLowerCase().includes(targetPortal)
    );
  }

  // 5. Experience Filter
  if (filters.experience && filters.experience !== 'all') {
    const targetExp = filters.experience.toLowerCase();
    scoredJobs = scoredJobs.filter(job => 
      (job.experienceRequired || '').toLowerCase().includes(targetExp) ||
      (job.title || '').toLowerCase().includes(targetExp)
    );
  }

  // 6. Search keyword filter
  if (filters.search) {
    const q = filters.search.toLowerCase();
    scoredJobs = scoredJobs.filter(job => 
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      (job.tags || []).some(t => t.toLowerCase().includes(q)) ||
      job.location.toLowerCase().includes(q) ||
      (job.portal || '').toLowerCase().includes(q) ||
      (job.description || '').toLowerCase().includes(q)
    );
  }

  if (filters.remoteOnly === 'true' || filters.remoteOnly === true) {
    scoredJobs = scoredJobs.filter(job => job.isRemote);
  }

  if (filters.minScore) {
    const min = parseInt(filters.minScore, 10);
    if (!isNaN(min)) {
      scoredJobs = scoredJobs.filter(job => job.match.score >= min);
    }
  }

  // Sort descending by match score
  scoredJobs.sort((a, b) => b.match.score - a.match.score);

  const availableCompanies = [...new Set(allJobs.map(j => j.company))].sort();
  const webDeepSearch = generateGoogleAndWebDeepLinks(candidateProfile, filters.location || '');

  return {
    total: scoredJobs.length,
    candidateProfile,
    availableCompanies,
    googleJobs: webDeepSearch.googleJobs,
    portalRedirectLinks: webDeepSearch.portalLinks,
    jobs: scoredJobs
  };
}

module.exports = {
  fetchLiveJobs,
  matchJobsWithProfile,
  generateGoogleAndWebDeepLinks
};
