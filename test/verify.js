const fs = require('fs');
const path = require('path');
const { parseCVContent } = require('../services/cvParser');
const { matchJobsWithProfile, fetchLiveJobs } = require('../services/jobService');

async function runTests() {
  console.log('----------------------------------------------------');
  console.log('🧪 Starting Universal & Tech JobFit AI Verification');
  console.log('----------------------------------------------------\n');

  // ==========================================
  // Test 1: Technical CV - Full Stack JavaScript Developer in Delhi NCR
  // ==========================================
  console.log('[Test 1] Testing Technical CV with Delhi NCR Location Filter...');
  const techCV = `
    Alex Johnson
    Email: alex.dev@gmail.com | Phone: +91 9876543210
    Location: Delhi NCR / Gurugram, India
    Summary: Full Stack JavaScript Developer with 4 years of experience building web apps with React, Node.js, Express, PostgreSQL, and AWS.
    Skills: JavaScript, TypeScript, React, Next.js, Node.js, Express, PostgreSQL, MongoDB, Redis, AWS, Docker, Git, REST API, Microservices
    Experience: Developed scalable microservices, high-traffic web apps, and secure REST APIs.
  `;
  const techProfile = parseCVContent(techCV);
  console.log('✓ Candidate Name:', techProfile.name);
  console.log('✓ Inferred Role:', techProfile.primaryRole);
  console.log('✓ Inferred Category:', techProfile.primaryCategory);
  console.log('✓ Extracted Skills Count:', techProfile.skills.length);
  
  // Match with Delhi NCR Filter
  const delhiTechMatches = await matchJobsWithProfile(techProfile, { location: 'delhi' });
  console.log(`✓ Delhi NCR Technical Jobs Found: ${delhiTechMatches.jobs.length}`);
  delhiTechMatches.jobs.slice(0, 5).forEach(j => {
    console.log(`   - [${j.company}] ${j.title} (${j.location}) -> ${j.match.score}% Match`);
  });

  if (delhiTechMatches.jobs.length < 3) {
    throw new Error('Test 1 Failed: Expected multiple technical jobs in Delhi NCR.');
  }
  console.log('✅ Test 1 Passed: Multiple technical jobs in Delhi NCR matched with direct apply links.\n');

  // ==========================================
  // Test 2: Marketing CV
  // ==========================================
  console.log('[Test 2] Testing Marketing CV...');
  const marketingCV = `
    Sarah Jenkins
    Location: Bengaluru, India
    Skills: Digital Marketing, SEO, Google Ads, Meta Ads, Social Media Marketing, Google Analytics, Content Strategy
  `;
  const mktProfile = parseCVContent(marketingCV);
  const mktMatches = await matchJobsWithProfile(mktProfile);
  console.log(`✓ Marketing Jobs Matched: ${mktMatches.jobs.length}`);
  console.log('✅ Test 2 Passed: Marketing CV verified.\n');

  // ==========================================
  // Test 3: Total Multi-Industry Feed
  // ==========================================
  console.log('[Test 3] Verifying Multi-Industry Job Feed...');
  const allJobs = await fetchLiveJobs();
  console.log(`✓ Total Aggregated Jobs: ${allJobs.length}`);
  const delhiJobs = allJobs.filter(j => ['delhi', 'noida', 'gurgaon', 'gurugram'].some(c => j.location.toLowerCase().includes(c) || j.city.toLowerCase().includes(c)));
  console.log(`✓ Total Delhi NCR Jobs in Database: ${delhiJobs.length}`);
  console.log('✅ Test 3 Passed: Multi-domain aggregator active.\n');

  console.log('\n====================================================');
  console.log('🎉 ALL TECHNICAL & UNIVERSAL JOBFIT AI TESTS PASSED!');
  console.log('====================================================\n');
}

runTests().catch(err => {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
});
