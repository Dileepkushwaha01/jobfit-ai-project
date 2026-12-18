const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { extractRawText, parseCVContent } = require('./services/cvParser');
const { matchJobsWithProfile, fetchLiveJobs } = require('./services/jobService');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets from 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Configure Multer for in-memory file uploads (max 10MB)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedMimeTypes.includes(file.mimetype) || file.originalname.match(/\.(pdf|txt|docx|doc)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and text document formats are supported.'));
    }
  }
});

// Sample Multi-Domain Candidate Profiles for 1-click testing
const SAMPLE_PROFILES = {
  digital_marketing: {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins.growth@gmail.com',
    detectedLocation: 'Bengaluru / Bangalore, India',
    primaryRole: 'Senior Digital Marketing & Growth Lead',
    primaryCategory: 'Marketing & Growth',
    experienceLevel: 'Senior (5 years)',
    yearsOfExperience: 5,
    skills: ['Digital Marketing', 'Performance Marketing', 'Google Ads', 'Meta Ads', 'SEO', 'Google Analytics', 'Content Strategy', 'Social Media Marketing', 'Conversion Rate Optimization', 'Email Marketing'],
    summary: 'Sarah Jenkins — Senior Digital Marketing & Growth Lead specializing in Performance Marketing, SEO, and Multi-channel Campaigns.'
  },
  hr_recruiter: {
    name: 'Priya Sharma',
    email: 'priya.sharma.hr@gmail.com',
    detectedLocation: 'Hyderabad, India',
    primaryRole: 'Senior Talent Acquisition Partner & HRBP',
    primaryCategory: 'Human Resources (HR)',
    experienceLevel: 'Senior (6 years)',
    yearsOfExperience: 6,
    skills: ['Talent Acquisition', 'Technical Recruiting', 'HR Policies', 'Employee Engagement', 'Workday', 'HRMS', 'Performance Management', 'Interviewing', 'Compensation and Benefits'],
    summary: 'Priya Sharma — Senior Talent Acquisition Partner specializing in Executive Hiring, HR Policies, and People Operations.'
  },
  financial_analyst: {
    name: 'Rohan Mehta',
    email: 'rohan.mehta.cfa@gmail.com',
    detectedLocation: 'Mumbai / Pune, India',
    primaryRole: 'Senior Financial Analyst & Corporate Accounting',
    primaryCategory: 'Finance & Accounting',
    experienceLevel: 'Senior (5 years)',
    yearsOfExperience: 5,
    skills: ['Financial Modeling', 'Financial Analysis', 'Advanced Excel', 'Accounting', 'Auditing', 'Tax Consulting', 'Tally', 'Budgeting', 'Financial Forecasting', 'GST'],
    summary: 'Rohan Mehta — Senior Financial Analyst specializing in Financial Modeling, Corporate Budgeting, and Tax Audits.'
  },
  sales_manager: {
    name: 'Marcus Vance',
    email: 'marcus.vance.sales@gmail.com',
    detectedLocation: 'Bengaluru / Mumbai, India',
    primaryRole: 'Enterprise Sales & Business Development Manager',
    primaryCategory: 'Sales & Business Development',
    experienceLevel: 'Mid-Level (4 years)',
    yearsOfExperience: 4,
    skills: ['B2B Sales', 'Enterprise Sales', 'CRM', 'Salesforce', 'Lead Generation', 'Client Acquisition', 'Negotiation', 'Account Management', 'Pipeline Management'],
    summary: 'Marcus Vance — Enterprise Sales & Business Development Manager with expertise in high-ticket B2B deals.'
  },
  uiux_designer: {
    name: 'Elena Rostova',
    email: 'elena.rostova.design@gmail.com',
    detectedLocation: 'Bengaluru / Remote, India',
    primaryRole: 'Senior UI/UX & Product Designer',
    primaryCategory: 'Design & Creative',
    experienceLevel: 'Senior (5 years)',
    yearsOfExperience: 5,
    skills: ['UI/UX Design', 'Figma', 'User Research', 'Wireframing', 'Prototyping', 'Design Systems', 'Visual Design', 'Adobe Photoshop', 'Adobe Illustrator'],
    summary: 'Elena Rostova — Senior UI/UX & Product Designer crafting intuitive consumer and SaaS web/mobile experiences.'
  },
  tech_fullstack: {
    name: 'Alex Johnson',
    email: 'alex.johnson.dev@gmail.com',
    detectedLocation: 'Bengaluru, India',
    primaryRole: 'Full Stack JavaScript Developer',
    primaryCategory: 'Technology & Software',
    experienceLevel: 'Mid-Level (4 years)',
    yearsOfExperience: 4,
    skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express.js', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Tailwind CSS', 'REST API', 'Git'],
    summary: 'Alex Johnson — Full Stack JavaScript Developer with expertise in React, Node.js, Cloud APIs, and Scalable Web Architecture.'
  }
};

/**
 * POST /api/upload-cv
 * Handles CV file upload (PDF/TXT), extracts content & returns matched jobs for ANY profession
 */
app.post('/api/upload-cv', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a valid CV file (PDF or TXT).' });
    }

    const rawText = await extractRawText(req.file.buffer, req.file.mimetype);
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract readable text from the document. Please ensure it is not password-protected or empty.' });
    }

    const candidateProfile = parseCVContent(rawText);

    const filters = {
      company: req.body.company || '',
      role: req.body.role || '',
      location: req.body.location || '',
      portal: req.body.portal || '',
      experience: req.body.experience || '',
      search: req.body.search || '',
      remoteOnly: req.body.remoteOnly === 'true' || req.body.remoteOnly === true,
      minScore: req.body.minScore || 0
    };

    const matchResult = await matchJobsWithProfile(candidateProfile, filters);

    res.json({
      success: true,
      fileName: req.file.originalname,
      profile: candidateProfile,
      matchResult
    });
  } catch (error) {
    console.error('Error processing CV upload:', error);
    res.status(500).json({ error: 'Failed to process CV: ' + error.message });
  }
});

/**
 * POST /api/parse-text
 * Parse direct CV text and return matching jobs
 */
app.post('/api/parse-text', async (req, res) => {
  try {
    const { text, filters = {} } = req.body;
    if (!text || text.trim().length < 20) {
      return res.status(400).json({ error: 'Please enter a valid CV text (at least 20 characters).' });
    }

    const candidateProfile = parseCVContent(text);
    const matchResult = await matchJobsWithProfile(candidateProfile, filters);

    res.json({
      success: true,
      profile: candidateProfile,
      matchResult
    });
  } catch (error) {
    console.error('Error parsing text CV:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/sample-match
 * Test matching with pre-configured sample candidate profiles
 */
app.post('/api/sample-match', async (req, res) => {
  try {
    const { profileKey = 'digital_marketing', filters = {} } = req.body;
    const profile = SAMPLE_PROFILES[profileKey] || SAMPLE_PROFILES.digital_marketing;
    const matchResult = await matchJobsWithProfile(profile, filters);

    res.json({
      success: true,
      profile,
      matchResult
    });
  } catch (error) {
    console.error('Error with sample match:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/jobs
 * Returns unfiltered list of available live jobs
 */
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await fetchLiveJobs();
    const companies = [...new Set(jobs.map(j => j.company))].sort();
    res.json({ total: jobs.length, companies, jobs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 JobFit AI Platform (All Professions) is live at: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
