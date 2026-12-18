// Automatically handle whether opened via http://localhost:3000 or directly via file:///
const API_BASE = (window.location.protocol === 'file:' || !window.location.host)
  ? 'http://localhost:3000'
  : '';

// Application State
const state = {
  currentProfile: null,
  allMatchedJobs: [],
  portalRedirectLinks: [],
  googleJobs: null,
  selectedFile: null,
  activeTab: 'upload',
  shortlistedJobs: JSON.parse(localStorage.getItem('jobfit_ai_shortlist') || '[]'),
  comparisonList: [], // Max 3 jobs for comparison
  activeJobDetails: null,
  totalAvailableJobs: 0
};

// DOM Elements
const dropZone = document.getElementById('dropZone');
const cvFileInput = document.getElementById('cvFileInput');
const selectedFileInfo = document.getElementById('selectedFileInfo');
const selectedFileName = document.getElementById('selectedFileName');
const cvTextInput = document.getElementById('cvTextInput');
const loadingIndicator = document.getElementById('loadingIndicator');
const loadingStatusText = document.getElementById('loadingStatusText');
const profileSection = document.getElementById('profileSection');
const resultsSection = document.getElementById('resultsSection');
const jobsGrid = document.getElementById('jobsGrid');
const liveJobsCountEl = document.getElementById('liveJobsCount');
const googleJobsDirectBtn = document.getElementById('googleJobsDirectBtn');
const googleJobsQueryDesc = document.getElementById('googleJobsQueryDesc');
const shortlistCountBadge = document.getElementById('shortlistCountBadge');
const compareCountBadge = document.getElementById('compareCountBadge');
const floatingCompareBar = document.getElementById('floatingCompareBar');
const compareBarCount = document.getElementById('compareBarCount');

// Modals
const jobDetailsModal = document.getElementById('jobDetailsModal');
const compareModal = document.getElementById('compareModal');
const shortlistModal = document.getElementById('shortlistModal');

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  fetchLiveJobsCount();
  updateShortlistHeaderBadge();
  updateCompareHeaderBadge();
});

// Setup File Drag & Drop + Event Listeners
function setupEventListeners() {
  if (!dropZone) return;

  dropZone.addEventListener('click', (e) => {
    if (e.target.closest('.remove-file-btn')) return;
    cvFileInput.click();
  });

  cvFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  });

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('dragover');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  });
}

// Switch between Upload, Text, and Demo tabs
function switchTab(tabName) {
  state.activeTab = tabName;
  
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

  if (tabName === 'upload') {
    document.getElementById('tabUploadBtn').classList.add('active');
    document.getElementById('tabUpload').classList.add('active');
  } else if (tabName === 'text') {
    document.getElementById('tabTextBtn').classList.add('active');
    document.getElementById('tabText').classList.add('active');
  } else if (tabName === 'demo') {
    document.getElementById('tabDemoBtn').classList.add('active');
    document.getElementById('tabDemo').classList.add('active');
  }
}

// Handle file selection
function handleFileSelected(file) {
  state.selectedFile = file;
  selectedFileName.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  selectedFileInfo.classList.remove('hidden');
}

function clearSelectedFile(event) {
  if (event) event.stopPropagation();
  state.selectedFile = null;
  cvFileInput.value = '';
  selectedFileInfo.classList.add('hidden');
}

// Fetch live jobs count on start
async function fetchLiveJobsCount() {
  try {
    const res = await fetch(`${API_BASE}/api/jobs`);
    const data = await res.json();
    if (typeof data.total === 'number') {
      state.totalAvailableJobs = data.total;
    }
    liveJobsCountEl.textContent = 'Universal Job Engine Ready';
  } catch (err) {
    liveJobsCountEl.textContent = 'Universal Job Engine Ready';
  }
}

// Submit Uploaded File
async function submitUploadedCV() {
  if (!state.selectedFile) {
    alert('Please select or drag & drop your CV file (PDF or TXT) first.');
    return;
  }

  showLoading('JobFit AI is analyzing your CV and matching against Google, LinkedIn, Naukri & company career portals...');

  const formData = new FormData();
  formData.append('resume', state.selectedFile);

  try {
    const response = await fetch(`${API_BASE}/api/upload-cv`, {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    hideLoading();

    if (!response.ok || data.error) {
      alert(data.error || 'Failed to process CV.');
      return;
    }

    displayResults(data.profile, data.matchResult.jobs, data.matchResult.portalRedirectLinks, data.matchResult.googleJobs);
  } catch (error) {
    hideLoading();
    showConnectionError(error);
  }
}

// Submit Raw Text
async function submitTextCV() {
  const text = cvTextInput.value.trim();
  if (text.length < 20) {
    alert('Please enter at least a short summary and skills in the CV text field.');
    return;
  }

  showLoading('JobFit AI is parsing CV text and querying live job feeds...');

  try {
    const response = await fetch(`${API_BASE}/api/parse-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    const data = await response.json();
    hideLoading();

    if (!response.ok || data.error) {
      alert(data.error || 'Failed to analyze text.');
      return;
    }

    displayResults(data.profile, data.matchResult.jobs, data.matchResult.portalRedirectLinks, data.matchResult.googleJobs);
  } catch (error) {
    hideLoading();
    showConnectionError(error);
  }
}

// Load Demo Profile
async function loadDemoProfile(profileKey) {
  showLoading('Loading demo candidate profile into JobFit AI...');

  try {
    const response = await fetch(`${API_BASE}/api/sample-match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileKey })
    });

    const data = await response.json();
    hideLoading();

    if (!response.ok || data.error) {
      alert(data.error || 'Failed to load demo profile.');
      return;
    }

    displayResults(data.profile, data.matchResult.jobs, data.matchResult.portalRedirectLinks, data.matchResult.googleJobs);
  } catch (error) {
    hideLoading();
    showConnectionError(error);
  }
}

// Helper to show clear connection error guidance
function showConnectionError(error) {
  console.error('Fetch error:', error);
  alert(
    `Connection Error: Could not connect to backend server.\n\n` +
    `Troubleshooting Steps:\n` +
    `1. Make sure you open the application at: http://localhost:3000\n` +
    `2. Verify that the Node.js server is running: npm start`
  );
}

// Display Extracted Profile and Matched Jobs
function displayResults(profile, jobs, portalRedirectLinks, googleJobs) {
  state.currentProfile = profile;
  state.allMatchedJobs = jobs || [];
  state.portalRedirectLinks = portalRedirectLinks || [];
  state.googleJobs = googleJobs;

  // Auto-set location filter if detected in CV
  if (profile.detectedLocation) {
    const locLower = profile.detectedLocation.toLowerCase();
    const locSelect = document.getElementById('locationFilterSelect');
    if (locLower.includes('bengaluru') || locLower.includes('bangalore')) locSelect.value = 'bengaluru';
    else if (locLower.includes('hyderabad')) locSelect.value = 'hyderabad';
    else if (locLower.includes('pune')) locSelect.value = 'pune';
    else if (locLower.includes('delhi') || locLower.includes('noida') || locLower.includes('gurgaon')) locSelect.value = 'delhi';
    else if (locLower.includes('mumbai')) locSelect.value = 'mumbai';
    else if (locLower.includes('chennai')) locSelect.value = 'chennai';
    else if (locLower.includes('remote')) locSelect.value = 'remote';
    else if (locLower.includes('india')) locSelect.value = 'india';
  }

  // Update header count to show exact relevant count
  liveJobsCountEl.textContent = `${state.allMatchedJobs.length} Relevant Jobs Matched`;

  // 1. Render Profile Card & Google for Jobs Card
  renderProfile(profile, portalRedirectLinks, googleJobs);

  // 2. Render Jobs List
  filterJobsLocally();

  // Reveal sections with smooth scroll
  profileSection.classList.remove('hidden');
  resultsSection.classList.remove('hidden');
  
  profileSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderProfile(profile, portalRedirectLinks = [], googleJobs = null) {
  const initials = (profile.name || 'Candidate')
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  document.getElementById('profileAvatar').textContent = initials;

  document.getElementById('profileName').textContent = profile.name || 'Candidate';
  document.getElementById('profileRoleBadge').textContent = profile.primaryRole || 'Professional Specialist';
  
  const catBadge = document.getElementById('profileCategoryBadge');
  if (catBadge) {
    catBadge.textContent = profile.primaryCategory || 'General Professional';
    catBadge.classList.remove('hidden');
  }

  document.getElementById('profileExpBadge').textContent = profile.experienceLevel || 'Mid-Level';

  // Location Badge
  const locBadge = document.getElementById('profileLocationBadge');
  if (profile.detectedLocation) {
    locBadge.textContent = `📍 ${profile.detectedLocation}`;
    locBadge.classList.remove('hidden');
  } else {
    locBadge.textContent = '📍 Target: India / Remote / Global';
  }

  document.getElementById('profileSummary').textContent = profile.summary || '';

  // Metadata
  const metaEl = document.getElementById('profileMeta');
  metaEl.innerHTML = '';
  if (profile.email) {
    metaEl.innerHTML += `<span>✉ ${escapeHtml(profile.email)}</span>`;
  }
  if (profile.phone) {
    metaEl.innerHTML += `<span>📞 ${escapeHtml(profile.phone)}</span>`;
  }

  // Skill Pills
  const skillsContainer = document.getElementById('skillsPillsContainer');
  skillsContainer.innerHTML = '';
  const skills = profile.skills || [];
  document.getElementById('totalSkillsCount').textContent = skills.length;

  if (skills.length === 0) {
    skillsContainer.innerHTML = '<span class="skills-hint">No specific tech keywords recognized. Browse all available jobs below.</span>';
  } else {
    skills.forEach(skill => {
      const pill = document.createElement('span');
      pill.className = 'skill-pill';
      pill.innerHTML = `<span>⚡</span> ${escapeHtml(skill)}`;
      skillsContainer.appendChild(pill);
    });
  }

  // Setup Google for Jobs Feature Card
  if (googleJobs && googleJobsDirectBtn) {
    googleJobsDirectBtn.href = googleJobs.url;
    googleJobsQueryDesc.textContent = `Custom Web Query: "${googleJobs.queryDisplay}". Click to view thousands of live postings indexed across every website by Google.`;
  }

  // 1-Click Multi-Portal Shortcuts
  const shortcutsContainer = document.getElementById('portalShortcutsContainer');
  shortcutsContainer.innerHTML = '';

  const shortcuts = portalRedirectLinks.length > 0 ? portalRedirectLinks : [
    { name: 'Google for Jobs (All Web)', icon: '🌐', badge: 'google-jobs', url: `https://www.google.com/search?ibp=htl;jobs&q=${encodeURIComponent(profile.primaryRole || 'Software Engineer')}` },
    { name: 'Google Careers', icon: '🔍', badge: 'google', url: `https://www.google.com/about/careers/applications/jobs/results?q=${encodeURIComponent(profile.primaryRole || 'Software Engineer')}` },
    { name: 'Microsoft Careers', icon: '🪟', badge: 'microsoft', url: `https://jobs.careers.microsoft.com/global/en/search?q=${encodeURIComponent(profile.primaryRole || 'Software Engineer')}` },
    { name: 'Amazon Jobs', icon: '📦', badge: 'amazon', url: `https://www.amazon.jobs/en/search?base_query=${encodeURIComponent(profile.primaryRole || 'Software Engineer')}` },
    { name: 'LinkedIn Jobs', icon: '💼', badge: 'linkedin', url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(profile.primaryRole || 'Software Engineer')}` },
    { name: 'Naukri.com', icon: '🔷', badge: 'naukri', url: `https://www.naukri.com/software-developer-jobs` },
    { name: 'Indeed', icon: '🌐', badge: 'indeed', url: `https://in.indeed.com/jobs?q=${encodeURIComponent(profile.primaryRole || 'Software Engineer')}` }
  ];

  shortcuts.forEach(item => {
    const sc = document.createElement('a');
    sc.href = item.url;
    sc.target = '_blank';
    sc.rel = 'noopener noreferrer';
    sc.className = `portal-shortcut-card sc-${item.badge || 'linkedin'}`;
    sc.innerHTML = `<span>${item.icon || '🚀'}</span> <span>${escapeHtml(item.name)} ↗</span>`;
    shortcutsContainer.appendChild(sc);
  });
}

// Client-side multi-criteria filtering with exact count updates
function filterJobsLocally() {
  const searchQuery = (document.getElementById('jobSearchInput').value || '').toLowerCase().trim();
  const selectedCompany = (document.getElementById('companyFilterSelect').value || 'all').toLowerCase();
  const selectedLocation = (document.getElementById('locationFilterSelect').value || 'all').toLowerCase();
  const selectedRole = (document.getElementById('roleFilterSelect').value || 'all').toLowerCase();
  const selectedExp = (document.getElementById('expFilterSelect').value || 'all').toLowerCase();
  const selectedPortal = (document.getElementById('portalFilterSelect').value || 'all').toLowerCase();
  const remoteOnly = document.getElementById('remoteFilterCheck').checked;
  const minScore = parseInt(document.getElementById('scoreFilterSelect').value, 10) || 0;

  let filtered = state.allMatchedJobs.filter(job => {
    // 1. Score filter
    if (job.match.score < minScore) return false;

    // 2. Remote filter
    if (remoteOnly && !job.isRemote) return false;

    // 3. Company filter
    if (selectedCompany !== 'all') {
      if (!(job.company || '').toLowerCase().includes(selectedCompany)) return false;
    }

    // 4. Role / Domain filter
    if (selectedRole !== 'all') {
      const jobRole = (job.roleCategory || '').toLowerCase();
      const jobTitle = (job.title || '').toLowerCase();
      if (!jobRole.includes(selectedRole) && !jobTitle.includes(selectedRole)) return false;
    }

    // 5. Experience filter
    if (selectedExp !== 'all') {
      const jobExp = (job.experienceRequired || '').toLowerCase();
      const jobTitle = (job.title || '').toLowerCase();
      if (!jobExp.includes(selectedExp) && !jobTitle.includes(selectedExp)) return false;
    }

    // 6. Location filter
    if (selectedLocation !== 'all') {
      const jobLoc = (job.location || '').toLowerCase();
      const jobCity = (job.city || '').toLowerCase();
      const jobCountry = (job.country || '').toLowerCase();

      if (selectedLocation === 'remote') {
        if (!job.isRemote && !jobLoc.includes('remote')) return false;
      } else if (selectedLocation === 'india') {
        const isIndia = jobCountry === 'india' || jobLoc.includes('india') ||
          ['bengaluru', 'bangalore', 'hyderabad', 'pune', 'mumbai', 'noida', 'gurgaon', 'gurugram', 'delhi', 'chennai'].some(c => jobLoc.includes(c));
        if (!isIndia) return false;
      } else if (selectedLocation.includes('delhi') || selectedLocation.includes('noida') || selectedLocation.includes('gurgaon') || selectedLocation.includes('gurugram')) {
        const isDelhi = ['delhi', 'noida', 'gurgaon', 'gurugram', 'ncr'].some(c => jobLoc.includes(c) || jobCity.includes(c));
        if (!isDelhi) return false;
      } else if (selectedLocation.includes('bengaluru') || selectedLocation.includes('bangalore')) {
        const isBlr = jobLoc.includes('bengaluru') || jobLoc.includes('bangalore') || jobCity.includes('bengaluru');
        if (!isBlr) return false;
      } else if (selectedLocation.includes('mumbai')) {
        const isMumb = jobLoc.includes('mumbai') || jobLoc.includes('navi mumbai') || jobLoc.includes('thane') || jobCity.includes('mumbai');
        if (!isMumb) return false;
      } else if (selectedLocation.includes('hyderabad')) {
        const isHyd = jobLoc.includes('hyderabad') || jobLoc.includes('secunderabad') || jobCity.includes('hyderabad');
        if (!isHyd) return false;
      } else if (selectedLocation.includes('pune')) {
        const isPune = jobLoc.includes('pune') || jobCity.includes('pune');
        if (!isPune) return false;
      } else if (selectedLocation.includes('chennai')) {
        const isChn = jobLoc.includes('chennai') || jobCity.includes('chennai');
        if (!isChn) return false;
      } else {
        if (!jobLoc.includes(selectedLocation) && !jobCity.includes(selectedLocation)) {
          return false;
        }
      }
    }

    // 7. Portal filter
    if (selectedPortal !== 'all') {
      const jobPortal = (job.portal || '').toLowerCase();
      const jobSource = (job.sourceBadge || '').toLowerCase();
      if (!jobPortal.includes(selectedPortal) && !jobSource.includes(selectedPortal)) {
        return false;
      }
    }

    // 8. Search query
    if (searchQuery) {
      const matchesTitle = job.title.toLowerCase().includes(searchQuery);
      const matchesCompany = job.company.toLowerCase().includes(searchQuery);
      const matchesLocation = job.location.toLowerCase().includes(searchQuery);
      const matchesPortal = (job.portal || '').toLowerCase().includes(searchQuery);
      const matchesTags = (job.tags || []).some(t => t.toLowerCase().includes(searchQuery));
      const matchesDesc = (job.description || '').toLowerCase().includes(searchQuery);
      if (!matchesTitle && !matchesCompany && !matchesLocation && !matchesPortal && !matchesTags && !matchesDesc) {
        return false;
      }
    }

    return true;
  });

  renderJobsList(filtered);
}

function renderJobsList(jobs) {
  const resultsStats = document.getElementById('resultsStats');
  const total = state.allMatchedJobs.length;
  
  if (jobs.length === total) {
    resultsStats.textContent = `Showing ${jobs.length} relevant positions matching your CV skills & domain`;
    liveJobsCountEl.textContent = `${jobs.length} Relevant Jobs Matched`;
  } else {
    resultsStats.textContent = `Showing ${jobs.length} of ${total} relevant positions based on active filters`;
    liveJobsCountEl.textContent = `${jobs.length} Relevant Jobs Displayed`;
  }

  jobsGrid.innerHTML = '';

  if (jobs.length === 0) {
    resultsStats.textContent = `0 relevant positions match your current filter selection`;
    jobsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-primary); margin-bottom: 0.5rem;">0 jobs match your current filter selection.</p>
        <p style="font-size: 0.85rem; color: var(--text-muted);">Try selecting "All Companies" or "All Locations", or click the "Search on Google for Jobs" button above.</p>
      </div>
    `;
    return;
  }

  jobs.forEach(job => {
    const card = createJobCardElement(job);
    jobsGrid.appendChild(card);
  });
}

function createJobCardElement(job) {
  const card = document.createElement('div');
  card.className = 'job-card';

  const badgeColorClass = job.match.badgeColor || 'green';
  const portalName = job.portal || 'Career Portal';
  const sourceBadgeClass = getSourceBadgeClass(job.sourceBadge || job.portal);
  const btnApplyClass = getApplyButtonClass(job.sourceBadge || job.portal);

  const isShortlisted = state.shortlistedJobs.some(s => s.id === job.id);
  const isCompared = state.comparisonList.some(c => c.id === job.id);

  const matchedTagsHtml = (job.match.matchedSkills || [])
    .map(skill => `<span class="skill-tag-matched">✓ ${escapeHtml(skill)}</span>`)
    .join('');

  const missingTagsHtml = (job.match.missingSkills || [])
    .map(skill => `<span class="skill-tag-missing">+ ${escapeHtml(skill)}</span>`)
    .join('');

  card.innerHTML = `
    <div>
      <div class="job-card-top-bar">
        <span class="job-portal-badge ${sourceBadgeClass}">
          ${getPortalIcon(job.sourceBadge || job.portal)} ${escapeHtml(portalName)}
        </span>
        <div class="job-card-actions-top">
          <label class="compare-checkbox-label">
            <input type="checkbox" onchange="toggleCompare('${escapeHtml(job.id)}', this)" ${isCompared ? 'checked' : ''}>
            <span>Compare</span>
          </label>
          <button class="btn-shortlist-star ${isShortlisted ? 'active' : ''}" onclick="toggleShortlist('${escapeHtml(job.id)}', event)" title="${isShortlisted ? 'Remove from Shortlist' : 'Shortlist Job'}">
            ★
          </button>
        </div>
      </div>

      <div class="job-card-top">
        <div>
          <h4 class="job-title">${escapeHtml(job.title)}</h4>
          <div class="job-company">
            <span>🏢 ${escapeHtml(job.company)}</span>
          </div>
        </div>
        <div class="match-score-badge ${badgeColorClass}">
          <span>🎯</span>
          <span>${job.match.score}% Match</span>
        </div>
      </div>

      <div class="job-details-row">
        <span class="job-detail-item">📍 ${escapeHtml(job.location)}</span>
        ${job.isRemote ? '<span class="job-detail-item">🌐 Remote</span>' : ''}
        <span class="job-detail-item">💼 ${escapeHtml(job.jobType || 'Full-time')}</span>
        ${job.salary ? `<span class="job-detail-item">💰 ${escapeHtml(job.salary)}</span>` : ''}
      </div>

      <div class="job-match-reason">
        💡 ${escapeHtml(job.match.reason)}
      </div>

      <div class="job-skills-section">
        <div class="skills-label">Skill Alignment:</div>
        <div class="job-skills-tags">
          ${matchedTagsHtml}
          ${missingTagsHtml}
        </div>
      </div>

      <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.4; margin-bottom: 0.5rem;">
        ${escapeHtml(job.description.slice(0, 160))}...
      </p>
    </div>

    <div class="job-card-bottom">
      <button class="btn-details" onclick="openJobDetailsModal('${escapeHtml(job.id)}')">
        📄 View Details
      </button>
      <div class="job-actions-btn-group">
        <a href="${escapeHtml(job.applyUrl)}" target="_blank" rel="noopener noreferrer" class="btn-apply ${btnApplyClass}">
          <span>Apply on ${escapeHtml(portalName.split(' ')[0])}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </a>
      </div>
    </div>
  `;

  return card;
}

// ----------------------------------------------------
// SHORTLISTING ENGINE
// ----------------------------------------------------
function toggleShortlist(jobId, event) {
  if (event) event.stopPropagation();
  const job = state.allMatchedJobs.find(j => j.id === jobId);
  if (!job) return;

  const existingIndex = state.shortlistedJobs.findIndex(s => s.id === jobId);
  if (existingIndex > -1) {
    state.shortlistedJobs.splice(existingIndex, 1);
  } else {
    state.shortlistedJobs.push({
      ...job,
      shortlistedAt: new Date().toLocaleDateString(),
      status: 'Shortlisted',
      notes: ''
    });
  }

  localStorage.setItem('jobfit_ai_shortlist', JSON.stringify(state.shortlistedJobs));
  updateShortlistHeaderBadge();
  filterJobsLocally();
}

function updateShortlistHeaderBadge() {
  shortlistCountBadge.textContent = state.shortlistedJobs.length;
}

function updateShortlistStatus(jobId, newStatus) {
  const item = state.shortlistedJobs.find(s => s.id === jobId);
  if (item) {
    item.status = newStatus;
    localStorage.setItem('jobfit_ai_shortlist', JSON.stringify(state.shortlistedJobs));
    renderShortlistModalItems();
  }
}

function openShortlistModal() {
  renderShortlistModalItems();
  shortlistModal.classList.remove('hidden');
}

function closeShortlistModal(event) {
  if (event && event.target !== shortlistModal && !event.target.closest('.modal-close-btn') && !event.target.closest('.btn-secondary')) return;
  shortlistModal.classList.add('hidden');
}

function renderShortlistModalItems() {
  const container = document.getElementById('shortlistContainer');
  container.innerHTML = '';

  if (state.shortlistedJobs.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem;">
        <p style="font-size: 1.1rem; color: var(--text-secondary); margin-bottom: 0.4rem;">No jobs shortlisted yet (0 Saved).</p>
        <p style="font-size: 0.85rem; color: var(--text-muted);">Click the ★ star on any job card to save it here for tracking.</p>
      </div>
    `;
    return;
  }

  state.shortlistedJobs.forEach(job => {
    const card = document.createElement('div');
    card.className = 'shortlist-item-card';

    card.innerHTML = `
      <div class="shortlist-item-info">
        <h4 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 0.2rem;">${escapeHtml(job.title)}</h4>
        <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.4rem;">
          🏢 ${escapeHtml(job.company)} • 📍 ${escapeHtml(job.location)} • 💰 ${escapeHtml(job.salary || 'Competitive')}
        </div>
        <div class="match-score-badge green" style="display: inline-flex; font-size: 0.75rem;">
          🎯 ${job.match?.score || 90}% Match
        </div>
      </div>

      <div class="shortlist-actions">
        <select class="shortlist-status-select" onchange="updateShortlistStatus('${escapeHtml(job.id)}', this.value)">
          <option value="Shortlisted" ${job.status === 'Shortlisted' ? 'selected' : ''}>⭐ Shortlisted</option>
          <option value="Applied" ${job.status === 'Applied' ? 'selected' : ''}>📨 Applied</option>
          <option value="Interviewing" ${job.status === 'Interviewing' ? 'selected' : ''}>💬 Interviewing</option>
          <option value="Offer Received" ${job.status === 'Offer Received' ? 'selected' : ''}>🎉 Offer Received</option>
        </select>

        <a href="${escapeHtml(job.applyUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">
          <span>Apply on ${escapeHtml((job.portal || 'Portal').split(' ')[0])} ↗</span>
        </a>

        <button class="btn-remove-shortlist" onclick="toggleShortlist('${escapeHtml(job.id)}', event); renderShortlistModalItems();" title="Remove from list">
          🗑️
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

// ----------------------------------------------------
// COMPARISON ENGINE
// ----------------------------------------------------
function toggleCompare(jobId, checkbox) {
  const job = state.allMatchedJobs.find(j => j.id === jobId);
  if (!job) return;

  if (checkbox.checked) {
    if (state.comparisonList.length >= 3) {
      checkbox.checked = false;
      alert('You can compare a maximum of 3 jobs at the same time.');
      return;
    }
    state.comparisonList.push(job);
  } else {
    state.comparisonList = state.comparisonList.filter(c => c.id !== jobId);
  }

  updateCompareHeaderBadge();
}

function updateCompareHeaderBadge() {
  const count = state.comparisonList.length;
  compareCountBadge.textContent = `${count}/3`;
  compareBarCount.textContent = count;

  if (count > 0) {
    floatingCompareBar.classList.remove('hidden');
  } else {
    floatingCompareBar.classList.add('hidden');
  }
}

function clearComparisonList() {
  state.comparisonList = [];
  updateCompareHeaderBadge();
  filterJobsLocally();
}

function openCompareModal() {
  if (state.comparisonList.length === 0) {
    alert('Please select at least 1 or 2 jobs to compare using the "Compare" checkbox on job cards.');
    return;
  }

  renderComparisonTable();
  compareModal.classList.remove('hidden');
}

function closeCompareModal(event) {
  if (event && event.target !== compareModal && !event.target.closest('.modal-close-btn') && !event.target.closest('.btn-primary') && !event.target.closest('.btn-secondary')) return;
  compareModal.classList.add('hidden');
}

function renderComparisonTable() {
  const container = document.getElementById('compareTableContainer');
  container.innerHTML = '';

  state.comparisonList.forEach(job => {
    const card = document.createElement('div');
    card.className = 'compare-card';

    const matchedTags = (job.match.matchedSkills || []).map(s => `<span class="skill-tag-matched">✓ ${escapeHtml(s)}</span>`).join(' ');
    const missingTags = (job.match.missingSkills || []).map(s => `<span class="skill-tag-missing">+ ${escapeHtml(s)}</span>`).join(' ');

    card.innerHTML = `
      <div>
        <div class="compare-card-header">
          <span class="job-portal-badge ${getSourceBadgeClass(job.sourceBadge || job.portal)}">${escapeHtml(job.portal || 'Career Portal')}</span>
          <h4 style="font-size: 1.1rem; font-weight: 700; margin-top: 0.3rem;">${escapeHtml(job.title)}</h4>
          <div style="font-size: 0.85rem; color: var(--text-secondary);">🏢 ${escapeHtml(job.company)}</div>
        </div>

        <div class="compare-stat-row">
          <div class="compare-stat-title">Match Score</div>
          <div class="match-score-badge ${job.match.badgeColor || 'green'}">🎯 ${job.match.score}% Match</div>
        </div>

        <div class="compare-stat-row">
          <div class="compare-stat-title">Salary & Compensation</div>
          <div style="font-size: 0.95rem; font-weight: 700; color: #38bdf8;">${escapeHtml(job.salary || 'Market Competitive')}</div>
        </div>

        <div class="compare-stat-row">
          <div class="compare-stat-title">Location & Remote Policy</div>
          <div style="font-size: 0.85rem;">📍 ${escapeHtml(job.location)} ${job.isRemote ? '(🌐 Remote)' : ''}</div>
        </div>

        <div class="compare-stat-row">
          <div class="compare-stat-title">Experience Level</div>
          <div style="font-size: 0.85rem;">${escapeHtml(job.experienceRequired || 'Not specified')}</div>
        </div>

        <div class="compare-stat-row">
          <div class="compare-stat-title">Matched Skills</div>
          <div class="job-skills-tags">${matchedTags || '<span style="color:var(--text-muted); font-size:0.8rem;">General Match</span>'}</div>
        </div>

        <div class="compare-stat-row">
          <div class="compare-stat-title">Missing Skills</div>
          <div class="job-skills-tags">${missingTags || '<span style="color:var(--success); font-size:0.8rem;">None! Perfect Match</span>'}</div>
        </div>
      </div>

      <div style="margin-top: 1.25rem; border-top: 1px solid var(--border-color); padding-top: 0.85rem;">
        <a href="${escapeHtml(job.applyUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="width: 100%;">
          <span>Apply on ${escapeHtml((job.portal || 'Portal').split(' ')[0])} ↗</span>
        </a>
      </div>
    `;
    container.appendChild(card);
  });
}

// ----------------------------------------------------
// JOB DETAILS MODAL
// ----------------------------------------------------
function openJobDetailsModal(jobId) {
  const job = state.allMatchedJobs.find(j => j.id === jobId);
  if (!job) return;

  state.activeJobDetails = job;

  document.getElementById('modalJobPortalBadge').textContent = job.portal || 'Career Portal';
  document.getElementById('modalJobPortalBadge').className = `job-portal-badge ${getSourceBadgeClass(job.sourceBadge || job.portal)}`;
  document.getElementById('modalJobTitle').textContent = job.title;
  document.getElementById('modalJobCompanyRow').textContent = `🏢 ${job.company} • 📍 ${job.location} ${job.isRemote ? '• 🌐 Remote' : ''}`;

  const scoreBadge = document.getElementById('modalJobScoreBadge');
  scoreBadge.textContent = `🎯 ${job.match.score}% Match`;
  scoreBadge.className = `match-score-badge ${job.match.badgeColor || 'green'}`;
  document.getElementById('modalJobMatchReason').textContent = job.match.reason;

  document.getElementById('modalJobSalary').textContent = job.salary || 'Competitive';
  document.getElementById('modalJobType').textContent = job.jobType || 'Full-time';
  document.getElementById('modalJobExp').textContent = job.experienceRequired || 'Mid-Level';

  // Skills
  const skillsContainer = document.getElementById('modalJobSkillsContainer');
  skillsContainer.innerHTML = '';
  (job.tags || []).forEach(tag => {
    const isMatched = (job.match.matchedSkills || []).some(m => m.toLowerCase() === tag.toLowerCase());
    const pill = document.createElement('span');
    pill.className = isMatched ? 'skill-tag-matched' : 'skill-tag-missing';
    pill.textContent = `${isMatched ? '✓' : '+'} ${tag}`;
    skillsContainer.appendChild(pill);
  });

  // Perks
  const perksContainer = document.getElementById('modalJobPerksContainer');
  perksContainer.innerHTML = '';
  const perks = job.perks || ['Health Insurance', 'Flexible Working', 'Career Growth'];
  perks.forEach(perk => {
    const p = document.createElement('span');
    p.className = 'perk-tag';
    p.textContent = `✨ ${perk}`;
    perksContainer.appendChild(p);
  });

  document.getElementById('modalJobDescription').textContent = job.description;

  // Shortlist button state
  const isShortlisted = state.shortlistedJobs.some(s => s.id === job.id);
  const shortlistBtn = document.getElementById('modalShortlistBtn');
  shortlistBtn.innerHTML = isShortlisted ? '<span>★ Shortlisted (Saved)</span>' : '<span>⭐ Shortlist Job</span>';

  // Apply button
  const applyBtn = document.getElementById('modalApplyBtn');
  applyBtn.href = job.applyUrl;
  applyBtn.innerHTML = `<span>Apply on ${escapeHtml((job.portal || 'Portal').split(' ')[0])} ↗</span>`;

  jobDetailsModal.classList.remove('hidden');
}

function closeJobDetailsModal(event) {
  if (event && event.target !== jobDetailsModal && !event.target.closest('.modal-close-btn')) return;
  jobDetailsModal.classList.add('hidden');
}

function toggleShortlistFromModal() {
  if (!state.activeJobDetails) return;
  toggleShortlist(state.activeJobDetails.id);
  
  const isShortlisted = state.shortlistedJobs.some(s => s.id === state.activeJobDetails.id);
  const shortlistBtn = document.getElementById('modalShortlistBtn');
  shortlistBtn.innerHTML = isShortlisted ? '<span>★ Shortlisted (Saved)</span>' : '<span>⭐ Shortlist Job</span>';
}

// ----------------------------------------------------
// UI HELPERS
// ----------------------------------------------------
function getSourceBadgeClass(source) {
  const s = (source || '').toLowerCase();
  if (s.includes('google')) return 'portal-badge-google';
  if (s.includes('micro') || s.includes('msft')) return 'portal-badge-microsoft';
  if (s.includes('amazon')) return 'portal-badge-amazon';
  if (s.includes('linkedin')) return 'portal-badge-linkedin';
  if (s.includes('naukri')) return 'portal-badge-naukri';
  if (s.includes('indeed')) return 'portal-badge-indeed';
  if (s.includes('meta')) return 'portal-badge-meta';
  return 'portal-badge-web';
}

function getApplyButtonClass(source) {
  const s = (source || '').toLowerCase();
  if (s.includes('google')) return 'btn-apply-google';
  if (s.includes('micro') || s.includes('msft')) return 'btn-apply-microsoft';
  if (s.includes('amazon')) return 'btn-apply-amazon';
  if (s.includes('linkedin')) return 'btn-apply-linkedin';
  if (s.includes('naukri')) return 'btn-apply-naukri';
  if (s.includes('indeed')) return 'btn-apply-indeed';
  return '';
}

function getPortalIcon(source) {
  const s = (source || '').toLowerCase();
  if (s.includes('google')) return '🔍';
  if (s.includes('micro')) return '🪟';
  if (s.includes('amazon')) return '📦';
  if (s.includes('linkedin')) return '💼';
  if (s.includes('naukri')) return '🔷';
  if (s.includes('indeed')) return '🌐';
  if (s.includes('meta')) return '♾️';
  return '🌐';
}

function showLoading(text) {
  loadingStatusText.textContent = text || 'Processing...';
  loadingIndicator.classList.remove('hidden');
}

function hideLoading() {
  loadingIndicator.classList.add('hidden');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
