const pdfParse = require('pdf-parse');

// Comprehensive taxonomy of skills across ALL professional industries
const SKILL_DATABASE = {
  sales_bizdev: [
    'b2b sales', 'b2c sales', 'lead generation', 'crm', 'salesforce', 'hubspot', 'client acquisition',
    'pipeline management', 'account management', 'cold calling', 'negotiation', 'business development',
    'key account management', 'enterprise sales', 'closing deals', 'solution selling', 'channel sales',
    'territory management', 'sales forecasting', 'customer relationship management', 'inbound sales', 'outbound sales'
  ],
  marketing_growth: [
    'digital marketing', 'seo', 'search engine optimization', 'sem', 'google ads', 'meta ads',
    'facebook ads', 'content strategy', 'content writing', 'social media marketing', 'copywriting',
    'email marketing', 'google analytics', 'brand strategy', 'market research', 'performance marketing',
    'influencer marketing', 'campaign management', 'growth hacking', 'public relations', 'pr',
    'marketing automation', 'mailchimp', 'hubspot marketing', 'conversion rate optimization', 'cro', 'wordpress'
  ],
  finance_accounting: [
    'financial modeling', 'accounting', 'tally', 'tally prime', 'quickbooks', 'excel', 'advanced excel',
    'financial analysis', 'auditing', 'tax consulting', 'direct tax', 'indirect tax', 'gst', 'budgeting',
    'risk analysis', 'valuation', 'financial forecasting', 'ifrs', 'gaap', 'accounts payable',
    'accounts receivable', 'balance sheet', 'cost accounting', 'payroll accounting', 'investment banking',
    'wealth management', 'corporate finance', 'financial reporting', 'sap fico', 'variance analysis'
  ],
  hr_recruitment: [
    'talent acquisition', 'technical recruiting', 'recruitment', 'employee engagement', 'payroll processing',
    'hrms', 'hr policies', 'employee onboarding', 'performance management', 'labor law compliance',
    'hr analytics', 'workday', 'bamboohr', 'talent management', 'compensation and benefits',
    'screening resumes', 'interviewing', 'job posting', 'employer branding', 'hr generalist', 'succession planning'
  ],
  design_creative: [
    'graphic design', 'ui/ux design', 'ui design', 'ux design', 'figma', 'adobe photoshop', 'photoshop',
    'illustrator', 'adobe illustrator', 'premiere pro', 'after effects', 'wireframing', 'prototyping',
    'motion graphics', 'user research', 'canva', 'design systems', 'typography', 'branding identity',
    'visual design', 'adobe xd', 'storyboarding', 'video editing', '3d modeling', 'blender', 'sketch'
  ],
  operations_support: [
    'customer success', 'customer support', 'operations management', 'supply chain management', 'logistics',
    'vendor management', 'zendesk', 'freshdesk', 'salesforce service cloud', 'quality assurance',
    'inventory management', 'process optimization', 'procurement', 'erp', 'service delivery',
    'sla management', 'helpdesk', 'client servicing', 'escalation handling', 'warehouse management'
  ],
  healthcare_science: [
    'healthcare administration', 'clinical research', 'patient care', 'pharmacovigilance',
    'medical terminology', 'biotechnology', 'lab management', 'nursing', 'clinical data management',
    'good clinical practice', 'gcp certification', 'health informatics', 'hospital management', 'drug safety'
  ],
  engineering_core: [
    'autocad', 'solidworks', 'mechanical engineering', 'civil engineering', 'electrical engineering',
    'site supervision', 'quality control', 'six sigma', 'lean manufacturing', 'hvac', 'structural analysis',
    'ansys', 'matlab', 'plc programming', 'scada', 'project engineering', 'bill of quantities', 'boq'
  ],
  legal_compliance: [
    'contract negotiation', 'corporate law', 'legal research', 'compliance management',
    'intellectual property', 'regulatory affairs', 'drafting agreements', 'litigation', 'due diligence',
    'gdpr', 'data privacy', 'nda drafting', 'dispute resolution', 'statutory compliance'
  ],
  technology_software: [
    'javascript', 'typescript', 'react', 'react.js', 'vue', 'vue.js', 'angular', 'next.js', 'node.js',
    'nodejs', 'express', 'express.js', 'python', 'django', 'flask', 'fastapi', 'java', 'spring', 'spring boot',
    'c#', '.net', 'golang', 'go', 'php', 'laravel', 'sql', 'postgresql', 'mysql', 'mongodb', 'redis',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'git', 'html5', 'css3', 'tailwind css',
    'machine learning', 'deep learning', 'nlp', 'llm', 'data analysis', 'graphql', 'rest api', 'microservices'
  ]
};

// Flattened list for searching
const ALL_SKILLS = Object.values(SKILL_DATABASE).flat();

// Comprehensive role definitions across all industries
const ROLE_PATTERNS = [
  // Sales & BizDev
  { title: 'Business Development Manager', regex: /business\s+development|bde|bdm|inside\s+sales/i, category: 'Sales & Business Development' },
  { title: 'Account Executive / Sales Manager', regex: /account\s+executive|sales\s+manager|sales\s+executive|b2b\s+sales/i, category: 'Sales & Business Development' },
  
  // Marketing
  { title: 'Digital Marketing Specialist', regex: /digital\s+marketing|seo\s+specialist|performance\s+marketing|growth\s+marketer/i, category: 'Marketing & Growth' },
  { title: 'Content & Brand Strategist', regex: /content\s+writer|content\s+strategist|copywriter|brand\s+manager|social\s+media\s+manager/i, category: 'Marketing & Growth' },
  
  // Finance & Accounting
  { title: 'Financial Analyst', regex: /financial\s+analyst|financial\s+controller|investment\s+analyst/i, category: 'Finance & Accounting' },
  { title: 'Senior Accountant / Tax Consultant', regex: /accountant|chartered\s+accountant|tax\s+consultant|auditor|accounts\s+manager/i, category: 'Finance & Accounting' },
  
  // Human Resources
  { title: 'Talent Acquisition & HR Manager', regex: /talent\s+acquisition|technical\s+recruiter|hr\s+manager|hr\s+generalist|hr\s+business\s+partner|hrbp/i, category: 'Human Resources (HR)' },
  
  // Design & Creative
  { title: 'UI/UX & Product Designer', regex: /ui[\s\/-]?ux|product\s+designer|user\s+experience/i, category: 'Design & Creative' },
  { title: 'Graphic Designer & Visual Artist', regex: /graphic\s+designer|visual\s+designer|video\s+editor|motion\s+designer/i, category: 'Design & Creative' },
  
  // Operations & Support
  { title: 'Operations & Supply Chain Manager', regex: /operations\s+manager|supply\s+chain|logistics\s+manager|procurement/i, category: 'Operations & Customer Success' },
  { title: 'Customer Success Specialist', regex: /customer\s+success|client\s+servicing|customer\s+support|helpdesk/i, category: 'Operations & Customer Success' },
  
  // Healthcare & Science
  { title: 'Healthcare & Clinical Specialist', regex: /clinical\s+research|healthcare\s+admin|medical\s+officer|pharmacist|nurse/i, category: 'Healthcare & Sciences' },
  
  // Engineering Core
  { title: 'Mechanical / Civil Engineer', regex: /mechanical\s+engineer|civil\s+engineer|electrical\s+engineer|site\s+engineer/i, category: 'Engineering & Manufacturing' },
  
  // Legal
  { title: 'Legal & Compliance Counsel', regex: /legal\s+advisor|legal\s+counsel|compliance\s+officer|corporate\s+lawyer/i, category: 'Legal & Compliance' },
  
  // Technology
  { title: 'Full Stack Developer', regex: /full[\s-]?stack/i, category: 'Technology & Software' },
  { title: 'Frontend Developer', regex: /front[\s-]?end|web\s+developer/i, category: 'Technology & Software' },
  { title: 'Backend Developer', regex: /back[\s-]?end|server[\s-]?side/i, category: 'Technology & Software' },
  { title: 'Software Engineer', regex: /software\s+(engineer|developer)/i, category: 'Technology & Software' },
  { title: 'DevOps & Cloud Engineer', regex: /devops|cloud\s+engineer|site\s+reliability/i, category: 'Technology & Software' },
  { title: 'Data Scientist & AI Specialist', regex: /data\s+scientist|machine\s+learning|ai\s+engineer|data\s+analyst/i, category: 'Technology & Software' }
];

const LOCATION_PATTERNS = [
  'bangalore', 'bengaluru', 'hyderabad', 'pune', 'mumbai', 'delhi', 'noida', 'gurgaon', 'gurugram',
  'chennai', 'kolkata', 'ahmedabad', 'india', 'remote', 'work from home', 'usa', 'san francisco',
  'new york', 'london', 'singapore', 'berlin', 'toronto', 'seattle', 'dubai', 'chicago'
];

/**
 * Extracts raw text from document buffer
 */
async function extractRawText(inputBuffer, mimeType = 'application/pdf') {
  if (typeof inputBuffer === 'string') {
    return inputBuffer;
  }

  if (mimeType === 'text/plain' || mimeType.includes('text')) {
    return inputBuffer.toString('utf-8');
  }

  try {
    const data = await pdfParse(inputBuffer);
    return data.text || '';
  } catch (error) {
    console.warn('PDF parsing fallback to text:', error.message);
    return inputBuffer.toString('utf-8');
  }
}

/**
 * Parses CV text for ANY industry / profile
 */
function parseCVContent(text) {
  const cleanText = text.replace(/\r\n/g, '\n').replace(/\t/g, ' ');
  const lowerText = cleanText.toLowerCase();

  // 1. Contact info
  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : null;

  const phoneMatch = cleanText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : null;

  // 2. Detected location
  let detectedLocation = null;
  for (const loc of LOCATION_PATTERNS) {
    const locRegex = new RegExp(`\\b${loc}\\b`, 'i');
    if (locRegex.test(lowerText)) {
      detectedLocation = formatLocationName(loc);
      break;
    }
  }

  // 3. Candidate name
  const lines = cleanText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let name = 'Candidate';
  if (lines.length > 0) {
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const candidateLine = lines[i];
      if (
        !candidateLine.includes('@') &&
        !candidateLine.match(/curriculum|resume|cv|page|phone|contact|http/i) &&
        candidateLine.length >= 3 &&
        candidateLine.length <= 40
      ) {
        name = candidateLine;
        break;
      }
    }
  }

  // 4. Skills extraction across all industries
  const detectedSkills = new Set();
  const domainScore = {};

  for (const [category, skills] of Object.entries(SKILL_DATABASE)) {
    domainScore[category] = 0;
    for (const skill of skills) {
      const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const skillRegex = new RegExp(`(?:^|[^a-zA-Z0-9#+])${escapedSkill}(?:$|[^a-zA-Z0-9#+])`, 'i');
      
      if (skillRegex.test(lowerText)) {
        const formattedSkill = formatSkillName(skill);
        detectedSkills.add(formattedSkill);
        domainScore[category] += 1;
      }
    }
  }

  // 5. Inferred Role & Category
  let detectedRoleObj = null;
  for (const pattern of ROLE_PATTERNS) {
    if (pattern.regex.test(cleanText)) {
      detectedRoleObj = pattern;
      break;
    }
  }

  let primaryRole = detectedRoleObj ? detectedRoleObj.title : 'Professional Specialist';
  let primaryCategory = detectedRoleObj ? detectedRoleObj.category : 'General Professional';

  // If no role pattern hit, infer from top skill category
  if (!detectedRoleObj) {
    let topCat = 'sales_bizdev';
    let maxSkills = 0;
    for (const [cat, count] of Object.entries(domainScore)) {
      if (count > maxSkills) {
        maxSkills = count;
        topCat = cat;
      }
    }
    const catMap = {
      sales_bizdev: { role: 'Sales & Business Development Specialist', cat: 'Sales & Business Development' },
      marketing_growth: { role: 'Marketing & Brand Specialist', cat: 'Marketing & Growth' },
      finance_accounting: { role: 'Financial & Accounting Specialist', cat: 'Finance & Accounting' },
      hr_recruitment: { role: 'Human Resources & Talent Specialist', cat: 'Human Resources (HR)' },
      design_creative: { role: 'Visual & Creative Designer', cat: 'Design & Creative' },
      operations_support: { role: 'Operations & Customer Success Manager', cat: 'Operations & Customer Success' },
      healthcare_science: { role: 'Healthcare & Clinical Specialist', cat: 'Healthcare & Sciences' },
      engineering_core: { role: 'Engineering Specialist', cat: 'Engineering & Manufacturing' },
      legal_compliance: { role: 'Legal & Compliance Officer', cat: 'Legal & Compliance' },
      technology_software: { role: 'Software & Technology Specialist', cat: 'Technology & Software' }
    };
    if (catMap[topCat] && maxSkills > 0) {
      primaryRole = catMap[topCat].role;
      primaryCategory = catMap[topCat].cat;
    }
  }

  // 6. Experience Level
  let experienceLevel = 'Mid-Level';
  const expMatch = lowerText.match(/(\d+)\+?\s*(?:years?|yrs?)(?:\s+of)?\s+experience/i);
  let yearsOfExperience = expMatch ? parseInt(expMatch[1], 10) : null;

  if (yearsOfExperience !== null) {
    if (yearsOfExperience <= 2) experienceLevel = 'Junior / Entry-Level';
    else if (yearsOfExperience <= 5) experienceLevel = 'Mid-Level';
    else if (yearsOfExperience <= 8) experienceLevel = 'Senior';
    else experienceLevel = 'Lead / Manager';
  } else {
    if (lowerText.includes('senior') || lowerText.includes('lead') || lowerText.includes('manager') || lowerText.includes('director') || lowerText.includes('head')) {
      experienceLevel = 'Senior / Lead';
      yearsOfExperience = 5;
    } else if (lowerText.includes('junior') || lowerText.includes('intern') || lowerText.includes('fresher') || lowerText.includes('associate')) {
      experienceLevel = 'Junior / Entry-Level';
      yearsOfExperience = 1;
    } else {
      experienceLevel = 'Mid-Level';
      yearsOfExperience = 3;
    }
  }

  const skillsList = Array.from(detectedSkills);

  return {
    name,
    email,
    phone,
    detectedLocation,
    primaryRole,
    primaryCategory,
    experienceLevel,
    yearsOfExperience,
    skills: skillsList,
    summary: `${name} — ${primaryRole} specializing in ${primaryCategory} with ${experienceLevel} (${skillsList.slice(0, 4).join(', ') || 'expertise'}).`,
    rawTextLength: text.length
  };
}

function formatLocationName(loc) {
  const map = {
    'bangalore': 'Bengaluru / Bangalore, India',
    'bengaluru': 'Bengaluru, India',
    'hyderabad': 'Hyderabad, India',
    'pune': 'Pune, India',
    'mumbai': 'Mumbai, India',
    'delhi': 'Delhi NCR, India',
    'noida': 'Noida, India',
    'gurgaon': 'Gurugram / Gurgaon, India',
    'gurugram': 'Gurugram, India',
    'chennai': 'Chennai, India',
    'kolkata': 'Kolkata, India',
    'india': 'India',
    'remote': 'Remote',
    'work from home': 'Remote (Work From Home)',
    'usa': 'United States',
    'dubai': 'Dubai, UAE'
  };
  return map[loc.toLowerCase()] || (loc.charAt(0).toUpperCase() + loc.slice(1));
}

function formatSkillName(skill) {
  const customMap = {
    'seo': 'SEO',
    'sem': 'SEM',
    'crm': 'CRM',
    'salesforce': 'Salesforce',
    'hubspot': 'HubSpot',
    'b2b sales': 'B2B Sales',
    'b2c sales': 'B2C Sales',
    'google ads': 'Google Ads',
    'meta ads': 'Meta Ads',
    'google analytics': 'Google Analytics',
    'tally': 'Tally',
    'tally prime': 'Tally Prime',
    'quickbooks': 'QuickBooks',
    'excel': 'Microsoft Excel',
    'advanced excel': 'Advanced Excel',
    'hrms': 'HRMS',
    'workday': 'Workday',
    'figma': 'Figma',
    'adobe photoshop': 'Adobe Photoshop',
    'photoshop': 'Photoshop',
    'adobe illustrator': 'Adobe Illustrator',
    'illustrator': 'Illustrator',
    'premiere pro': 'Adobe Premiere Pro',
    'after effects': 'After Effects',
    'ui/ux design': 'UI/UX Design',
    'ui design': 'UI Design',
    'ux design': 'UX Design',
    'zendesk': 'Zendesk',
    'autocad': 'AutoCAD',
    'solidworks': 'SolidWorks',
    'six sigma': 'Six Sigma',
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'react': 'React',
    'node.js': 'Node.js',
    'python': 'Python',
    'sql': 'SQL'
  };

  if (customMap[skill.toLowerCase()]) {
    return customMap[skill.toLowerCase()];
  }
  return skill.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

module.exports = {
  extractRawText,
  parseCVContent,
  SKILL_DATABASE
};
