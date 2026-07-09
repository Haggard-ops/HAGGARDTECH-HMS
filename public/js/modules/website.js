// EHOS Public Hospital Website & Patient Portal Application
import { db } from '../mockData.js?v=3';

let sosInterval = null;

export function renderWebsite(container) {
  // Clear any existing SOS countdown loops to prevent memory leaks
  if (sosInterval) {
    clearInterval(sosInterval);
    sosInterval = null;
  }

  // Load UI state from local storage
  const activeTab = localStorage.getItem('ehos_website_tab') || 'home';
  const loggedInPatientId = localStorage.getItem('ehos_portal_patient_id') || null;

  // Retrieve data from DB
  const patients = db.getPatients();
  const activePatient = loggedInPatientId ? patients.find(p => p.id === loggedInPatientId) : null;
  const employees = db.getEmployees();
  const doctors = employees.filter(e => e.role.toLowerCase() === 'doctor');
  const ambulances = db.getAmbulances();

  // Inject Custom Styles
  const styleBlock = `
    <style>
      .web-container {
        font-family: 'Outfit', sans-serif;
        color: var(--text-main);
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 1.5rem 3rem;
      }
      .hospital-navbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #0b1a29;
        padding: 1rem 2rem;
        border-radius: 16px;
        margin-top: 1.5rem;
        margin-bottom: 2rem;
        box-shadow: var(--shadow-md);
        border: 1px solid rgba(255, 255, 255, 0.05);
      }
      .hospital-logo {
        display: flex;
        align-items: center;
        gap: 0.7rem;
        color: #ffffff;
      }
      .hospital-logo h2 {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.25rem;
        font-weight: 700;
        margin: 0;
        letter-spacing: -0.5px;
      }
      .hospital-logo span {
        color: var(--brand-green);
      }
      .web-nav-links {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .web-nav-btn {
        background: transparent;
        color: #94a3b8;
        border: none;
        padding: 0.6rem 1.1rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 0.9rem;
        transition: var(--transition-smooth);
        display: flex;
        align-items: center;
        gap: 0.4rem;
      }
      .web-nav-btn:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.05);
      }
      .web-nav-btn.active {
        color: #ffffff;
        background: var(--brand-blue);
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .web-nav-btn.btn-sos {
        background: var(--status-danger);
        color: #ffffff;
        animation: pulse-red-border 2s infinite;
      }
      .web-nav-btn.btn-sos:hover {
        background: #dc2626;
      }
      .web-nav-btn.btn-sos.active {
        background: #b91c1c;
      }
      .hero-banner {
        background: linear-gradient(135deg, #0b1a29 0%, #06111d 100%);
        border-radius: 24px;
        padding: 4rem 2rem;
        text-align: center;
        color: #ffffff;
        margin-bottom: 2.5rem;
        position: relative;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.05);
        box-shadow: var(--shadow-lg);
      }
      .hero-banner::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at 80% 20%, rgba(9, 130, 62, 0.15) 0%, transparent 60%);
        pointer-events: none;
      }
      .hero-banner h1 {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 3rem;
        font-weight: 700;
        margin-bottom: 1rem;
        line-height: 1.1;
      }
      .hero-banner p {
        font-size: 1.2rem;
        color: #94a3b8;
        max-width: 700px;
        margin: 0 auto 2.5rem;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1.5rem;
        margin-bottom: 3rem;
      }
      .stat-card {
        background: #ffffff;
        border-radius: 16px;
        padding: 1.5rem;
        text-align: center;
        box-shadow: var(--shadow-sm);
        border: 1px solid var(--border-color);
        transition: var(--transition-smooth);
      }
      .stat-card:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-md);
      }
      .stat-num {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 2.2rem;
        font-weight: 700;
        color: var(--brand-blue);
        margin-bottom: 0.3rem;
      }
      .stat-lbl {
        font-size: 0.85rem;
        color: var(--text-muted);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .section-title {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--brand-blue);
        margin-bottom: 1.5rem;
        display: flex;
        align-items: center;
        gap: 0.6rem;
      }
      .card-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1.5rem;
      }
      .glass-hospital-card {
        background: rgba(255, 255, 255, 0.8);
        backdrop-filter: blur(10px);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 1.8rem;
        box-shadow: var(--shadow-sm);
        transition: var(--transition-smooth);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .glass-hospital-card:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-md);
        border-color: rgba(13, 72, 117, 0.15);
      }
      .card-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: rgba(13, 72, 117, 0.06);
        color: var(--brand-blue);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 1.2rem;
        font-size: 1.5rem;
      }
      .card-title {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.15rem;
        font-weight: 700;
        color: var(--brand-blue);
        margin-bottom: 0.6rem;
      }
      .card-desc {
        font-size: 0.9rem;
        color: var(--text-muted);
        line-height: 1.5;
        margin-bottom: 1.5rem;
      }
      .search-bar-container {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
        background: #ffffff;
        padding: 0.8rem;
        border-radius: 12px;
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-sm);
      }
      .search-input {
        flex: 1;
        border: none;
        outline: none;
        font-family: inherit;
        font-size: 0.95rem;
        padding-left: 0.5rem;
      }
      .badge-status {
        font-size: 0.75rem;
        font-weight: 700;
        padding: 0.25rem 0.6rem;
        border-radius: 10px;
        display: inline-block;
      }
      .badge-green {
        background: var(--status-normal-bg);
        color: var(--brand-green);
      }
      .badge-red {
        background: var(--status-danger-bg);
        color: var(--status-danger);
      }
      .badge-blue {
        background: var(--status-info-bg);
        color: var(--status-info);
      }
      .badge-yellow {
        background: var(--status-warning-bg);
        color: var(--status-warning);
      }
      .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.2rem;
      }
      .form-group-full {
        grid-column: span 2;
      }
      .portal-layout {
        display: grid;
        grid-template-columns: 320px 1fr;
        gap: 2rem;
      }
      .portal-sidebar {
        background: #ffffff;
        border-radius: 16px;
        padding: 1.5rem;
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-sm);
        height: fit-content;
      }
      .portal-menu-item {
        display: flex;
        align-items: center;
        gap: 0.7rem;
        padding: 0.8rem 1rem;
        border-radius: 8px;
        color: var(--text-main);
        font-weight: 600;
        font-size: 0.9rem;
        cursor: pointer;
        transition: var(--transition-smooth);
        border: none;
        background: transparent;
        width: 100%;
        text-align: left;
        margin-bottom: 0.3rem;
      }
      .portal-menu-item:hover {
        background: var(--bg-primary);
        color: var(--brand-blue);
      }
      .portal-menu-item.active {
        background: var(--status-info-bg);
        color: var(--status-info);
      }
      .vitals-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        margin-bottom: 1.5rem;
      }
      .vital-card-sm {
        background: var(--bg-primary);
        border-radius: 12px;
        padding: 1rem;
        text-align: center;
        border: 1px solid var(--border-color);
      }
      .vital-card-sm i {
        font-size: 1.2rem;
        color: var(--brand-blue);
        margin-bottom: 0.4rem;
      }
      .vital-val {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.15rem;
        font-weight: 700;
        color: var(--text-main);
      }
      .vital-lbl {
        font-size: 0.7rem;
        color: var(--text-muted);
        text-transform: uppercase;
        font-weight: 600;
      }
      .momo-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(11, 26, 41, 0.6);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }
      .momo-modal {
        background: #ffffff;
        border-radius: 20px;
        width: 420px;
        padding: 2rem;
        box-shadow: var(--shadow-lg);
        border: 1px solid rgba(255, 255, 255, 0.2);
        position: relative;
        animation: modal-enter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes modal-enter {
        from { transform: scale(0.9) translateY(20px); opacity: 0; }
        to { transform: scale(1) translateY(0); opacity: 1; }
      }
      @keyframes pulse-red-border {
        0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
        70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
        100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
      }
      .pulse-emergency {
        animation: pulse-red-border 1.5s infinite;
      }
    </style>
  `;

  // Draw App Structure
  container.innerHTML = `
    ${styleBlock}
    <div class="web-container">
      
      <!-- Public Hospital Navbar -->
      <nav class="hospital-navbar">
        <div class="hospital-logo">
          <div style="width: 32px; height: 32px; border-radius: 50%; overflow: hidden; background: #fff; display: flex; align-items: center; justify-content: center; border: 1.5px solid #E2E8F0;">
            <img src="/logo.png" alt="Logo" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <h2>SmartCare <span>Hospital</span></h2>
        </div>
        
        <div class="web-nav-links">
          <button class="web-nav-btn ${activeTab === 'home' ? 'active' : ''}" data-tab="home">
            <i class="lucide-home"></i> Home
          </button>
          <button class="web-nav-btn ${activeTab === 'services' ? 'active' : ''}" data-tab="services">
            <i class="lucide-activity"></i> Services
          </button>
          <button class="web-nav-btn ${activeTab === 'doctors' ? 'active' : ''}" data-tab="doctors">
            <i class="lucide-stethoscope"></i> Our Doctors
          </button>
          <button class="web-nav-btn ${activeTab === 'register' ? 'active' : ''}" data-tab="register">
            <i class="lucide-user-plus"></i> Online Register
          </button>
          <button class="web-nav-btn ${activeTab === 'portal' ? 'active' : ''}" data-tab="portal">
            <i class="lucide-lock"></i> Patient Portal ${activePatient ? `(${activePatient.name})` : ''}
          </button>
          <button class="web-nav-btn btn-sos ${activeTab === 'sos' ? 'active' : ''}" data-tab="sos">
            <i class="lucide-alert-triangle"></i> EMERGENCY SOS
          </button>
        </div>
      </nav>

      <!-- Active Content Canvas -->
      <div id="website-tab-content" class="animate-fade-in"></div>

    </div>
  `;

  // Route Content Renders
  const tabContent = container.querySelector('#website-tab-content');
  if (activeTab === 'home') {
    renderHome(tabContent);
  } else if (activeTab === 'services') {
    renderServices(tabContent);
  } else if (activeTab === 'doctors') {
    renderDoctors(tabContent, doctors);
  } else if (activeTab === 'register') {
    renderRegister(tabContent);
  } else if (activeTab === 'portal') {
    renderPortal(tabContent, activePatient);
  } else if (activeTab === 'sos') {
    renderSOS(tabContent, ambulances);
  }

  // Attach Navigation Listeners
  container.querySelectorAll('.web-nav-links button').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      localStorage.setItem('ehos_website_tab', tab);
      renderWebsite(container);
    });
  });

  // Render icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// -------------------------------------------------------------
// 1. HOME VIEW
// -------------------------------------------------------------
function renderHome(container) {
  const patientsCount = db.getPatients().length + 420;
  const docsCount = db.getEmployees().filter(e => e.role.toLowerCase() === 'doctor').length;
  const ambCount = db.getAmbulances().length;

  container.innerHTML = `
    <!-- Hero Banner -->
    <div class="hero-banner">
      <h1>Kampala HQ SmartCare Hospital</h1>
      <p>Providing enterprise-class patient diagnostics, real-time prescription management, and professional emergency clinical dispatch systems.</p>
      <div style="display: flex; justify-content: center; gap: 1rem;">
        <button class="btn btn-primary btn-go-register" style="padding: 0.8rem 1.8rem; font-size: 1rem;">Register Online Now</button>
        <button class="btn btn-outline btn-go-portal" style="padding: 0.8rem 1.8rem; font-size: 1rem; background: #ffffff; color: var(--brand-blue);">Access Patient Portal</button>
      </div>
    </div>

    <!-- Statistics Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-num">${patientsCount}+</div>
        <div class="stat-lbl">Patients Served</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${docsCount}</div>
        <div class="stat-lbl">Active Doctors</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${ambCount} Units</div>
        <div class="stat-lbl">Ambulance Fleet</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">99.8%</div>
        <div class="stat-lbl">Recovery Rate</div>
      </div>
    </div>

    <!-- Features Overview -->
    <h2 class="section-title"><i class="lucide-award"></i> Premium Medical Care Systems</h2>
    <div class="card-grid">
      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-stethoscope"></i></div>
          <h3 class="card-title">Professional Consultation</h3>
          <p class="card-desc">Book consultations online with our leading board-certified clinical specialists in pediatrics, gynecology, and general health.</p>
        </div>
        <button class="btn btn-outline btn-go-doctors" style="width: 100%;">View Specialists</button>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-test-tube"></i></div>
          <h3 class="card-title">Laboratory Diagnostics</h3>
          <p class="card-desc">State of the art hematology scanners, Malaria RDT testing, and chemical analyzer tests synced directly to your patient records.</p>
        </div>
        <button class="btn btn-outline btn-go-services" style="width: 100%;">Browse Lab Tests</button>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-shield-alert"></i></div>
          <h3 class="card-title">Emergency Ambulatory</h3>
          <p class="card-desc">Integrated GPS geofenced coordinates dispatch command center. Request emergency SOS response in a single click.</p>
        </div>
        <button class="btn btn-outline btn-go-sos" style="width: 100%; border-color: var(--status-danger); color: var(--status-danger);">SOS Emergency Request</button>
      </div>
    </div>
  `;

  // Attach Quick Action Listeners
  container.querySelector('.btn-go-register').addEventListener('click', () => triggerTabSwitch('register'));
  container.querySelector('.btn-go-portal').addEventListener('click', () => triggerTabSwitch('portal'));
  container.querySelector('.btn-go-doctors').addEventListener('click', () => triggerTabSwitch('doctors'));
  container.querySelector('.btn-go-services').addEventListener('click', () => triggerTabSwitch('services'));
  container.querySelector('.btn-go-sos').addEventListener('click', () => triggerTabSwitch('sos'));
}

function triggerTabSwitch(tabName) {
  localStorage.setItem('ehos_website_tab', tabName);
  window.dispatchEvent(new CustomEvent('ehos_state_change'));
}

// -------------------------------------------------------------
// 2. SERVICES VIEW
// -------------------------------------------------------------
function renderServices(container) {
  container.innerHTML = `
    <h2 class="section-title"><i class="lucide-activity"></i> Clinical Departments & Services</h2>
    <p style="color: var(--text-muted); margin-bottom: 2rem; max-width: 700px;">Our facility is fully integrated under the SmartCare Operating System, ensuring zero paperwork delay. Discover our primary clinical service departments.</p>

    <div class="card-grid">
      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-users"></i></div>
          <h3 class="card-title">Outpatient & Triage Registry</h3>
          <p class="card-desc">Patient registration, vital sign thresholds assessment (BP, Heart Rate, SpO2, Temperature) and immediate color-coded triage routing.</p>
        </div>
        <span class="badge-status badge-green">Fee: UGX 25,000</span>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-stethoscope"></i></div>
          <h3 class="card-title">Specialist Consultations</h3>
          <p class="card-desc">Comprehensive medical diagnosis, prescription scheduling, and pathology order routing directly to specialized EMR profiles.</p>
        </div>
        <span class="badge-status badge-green">Fee: UGX 30,000</span>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-pill"></i></div>
          <h3 class="card-title">Pharmacy & Dispensary</h3>
          <p class="card-desc">Automatic inventory medication deductions, real-time prescription auditing, and safety checks for Coartem, Paracetamol, and Antibiotics.</p>
        </div>
        <span class="badge-status badge-blue">Formulary Linked</span>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-test-tube"></i></div>
          <h3 class="card-title">Pathology Laboratory</h3>
          <p class="card-desc">Complete Blood Count (CBC) analysis, Malaria Rapid Diagnostic Tests (RDT), Urine analysis, and automated chemistry analyzer logs.</p>
        </div>
        <span class="badge-status badge-green">Fee: UGX 15,000 - 45,000</span>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-scan-eye"></i></div>
          <h3 class="card-title">Radiology & Ultrasound</h3>
          <p class="card-desc">Diagnostic imaging, Snohetta Ultrasound scanning, X-ray analysis reports, and secure cryptographic storage for diagnostics files.</p>
        </div>
        <span class="badge-status badge-green">Fee: UGX 60,000</span>
      </div>

      <div class="glass-hospital-card">
        <div>
          <div class="card-icon"><i class="lucide-navigation"></i></div>
          <h3 class="card-title">GPS Emergency Dispatch</h3>
          <p class="card-desc">Trauma response ambulance units, fully equipped ICU life-support setups, and live geofenced dispatch coordinators.</p>
        </div>
        <span class="badge-status badge-red">SOS Pulse Connected</span>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 3. DOCTORS VIEW
// -------------------------------------------------------------
function renderDoctors(container, doctors) {
  // If no doctors default to mock roster
  const doctorsList = doctors.length > 0 ? doctors : [
    { id: 'EMP-001', name: 'Dr. Sarah Nabatanzi', role: 'Doctor' },
    { id: 'EMP-002', name: 'Dr. Grace Atwine', role: 'Doctor' }
  ];

  const getDocSpecialty = (name) => {
    if (name.includes('Sarah')) return 'General Medicine Specialty';
    if (name.includes('Grace')) return 'Obstetrics & Gynecology';
    return 'Medical Specialist';
  };

  container.innerHTML = `
    <h2 class="section-title"><i class="lucide-stethoscope"></i> Our Rostered Medical Specialists</h2>
    <div class="search-bar-container">
      <i class="lucide-search" style="color:var(--text-muted); align-self:center;"></i>
      <input type="text" id="doc-search" class="search-input" placeholder="Search specialist by name or specialty...">
    </div>

    <div class="card-grid" id="doctors-list-container">
      ${doctorsList.map(doc => `
        <div class="glass-hospital-card doc-card" data-name="${doc.name.toLowerCase()}" data-spec="${getDocSpecialty(doc.name).toLowerCase()}">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1rem;">
              <div class="card-icon" style="margin:0;"><i class="lucide-stethoscope"></i></div>
              <span class="badge-status badge-green">On Duty Today</span>
            </div>
            <h3 class="card-title" style="margin-bottom:0.2rem;">${doc.name}</h3>
            <span style="font-size:0.8rem; color:var(--status-info); font-weight:700; text-transform:uppercase; letter-spacing:0.5px; display:block; margin-bottom:0.8rem;">${getDocSpecialty(doc.name)}</span>
            <p class="card-desc" style="font-size:0.85rem; margin-bottom:1rem;">Fully qualified practitioner registered with the Medical Board, synchronized under Kampala HQ clinical network node.</p>
          </div>
          <button class="btn btn-primary btn-book-doc-shortcut" data-doc="${doc.name}" style="width:100%;">Book Consultation</button>
        </div>
      `).join('')}
    </div>
  `;

  // Attach search filter logic
  const searchInput = container.querySelector('#doc-search');
  const cards = container.querySelectorAll('.doc-card');
  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    cards.forEach(card => {
      const name = card.getAttribute('data-name');
      const spec = card.getAttribute('data-spec');
      if (name.includes(val) || spec.includes(val)) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  });

  // Attach booking click
  container.querySelectorAll('.btn-book-doc-shortcut').forEach(btn => {
    btn.addEventListener('click', () => {
      const docName = btn.getAttribute('data-doc');
      localStorage.setItem('ehos_portal_book_doctor', docName);
      triggerTabSwitch('portal');
    });
  });
}

// -------------------------------------------------------------
// 4. PATIENT REGISTRATION
// -------------------------------------------------------------
function renderRegister(container) {
  container.innerHTML = `
    <div class="glass-card" style="max-width: 700px; margin: 0 auto; padding: 2.5rem; background:#fff; border-radius:16px;">
      <h2 style="text-align: center; margin-bottom: 0.5rem; font-family: 'Space Grotesk', sans-serif; color: var(--brand-blue);">Online Patient Intake Registry</h2>
      <p style="text-align: center; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 2rem;">Register yourself immediately to the SmartCare clinical database to access records online and book consultation slots.</p>
      
      <form id="online-register-form" class="medical-form">
        <div class="form-grid">
          <div class="form-group">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Full Name</label>
            <input type="text" id="reg-name" required placeholder="e.g. Kato Joseph" class="form-control" style="width:100%;">
          </div>

          <div class="form-group">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Age</label>
            <input type="number" id="reg-age" required placeholder="e.g. 30" class="form-control" style="width:100%;">
          </div>

          <div class="form-group">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Gender</label>
            <select id="reg-gender" class="form-control" style="width:100%; background:#fff;">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div class="form-group">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Phone Number</label>
            <input type="text" id="reg-phone" required placeholder="e.g. +256 702 444333" class="form-control" style="width:100%;">
          </div>

          <div class="form-group">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">National ID / NIN</label>
            <input type="text" id="reg-nin" required placeholder="e.g. CM96012411ABC" class="form-control" style="width:100%;">
          </div>

          <div class="form-group">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Insurance Provider</label>
            <select id="reg-insurance" class="form-control" style="width:100%; background:#fff;">
              <option value="Cash / Mobile Money">Cash / Mobile Money</option>
              <option value="Prudential Uganda">Prudential Uganda</option>
              <option value="Jubilee Insurance">Jubilee Insurance</option>
              <option value="UAP Old Mutual">UAP Old Mutual</option>
            </select>
          </div>

          <div class="form-group form-group-full">
            <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Residential Address</label>
            <input type="text" id="reg-address" required placeholder="e.g. Wandegeya, Kampala Central" class="form-control" style="width:100%;">
          </div>
        </div>

        <button type="submit" class="btn btn-primary w-full mt-4" style="padding:0.75rem;"><i class="lucide-save"></i> Submit EMR Registration</button>
      </form>
    </div>
  `;

  // Submit Listener
  const form = container.querySelector('#online-register-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#reg-name').value;
    const age = container.querySelector('#reg-age').value;
    const gender = container.querySelector('#reg-gender').value;
    const phone = container.querySelector('#reg-phone').value;
    const nin = container.querySelector('#reg-nin').value;
    const insurance = container.querySelector('#reg-insurance').value;
    const address = container.querySelector('#reg-address').value;

    const patient = db.addPatient({
      name, age, gender, phone, nin, insurance, address,
      operator: 'Online Self Registration'
    });

    container.innerHTML = `
      <div class="glass-card animate-scale-up" style="max-width: 600px; margin: 2rem auto; padding: 3rem 2.5rem; background:#fff; border-radius:16px; text-align:center;">
        <div class="card-icon" style="margin: 0 auto 1.5rem; width: 64px; height: 64px; border-radius: 50%; background: var(--status-normal-bg); color: var(--brand-green); font-size:2rem;">
          <i class="lucide-shield-check"></i>
        </div>
        <h2 style="font-family:'Space Grotesk', sans-serif; color:var(--brand-blue); margin-bottom:0.5rem;">Registration Successful!</h2>
        <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:2rem;">Welcome to SmartCare Health. Your electronic medical record has been securely created in our master database node.</p>
        
        <div style="background:var(--bg-primary); border: 1px dashed var(--border-color); border-radius:12px; padding:1.5rem; margin-bottom:2.5rem;">
          <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; font-weight:700; letter-spacing:0.5px;">Your Unique Patient Access ID</span>
          <h1 style="font-family:'Space Grotesk', sans-serif; color:var(--brand-blue); font-size:2.4rem; font-weight:700; margin-top:0.3rem;">${patient.id}</h1>
          <p style="font-size:0.8rem; color:var(--status-indigo); font-weight:600; margin-top:0.5rem;">Please copy this ID. You will need it to login to the Patient Portal.</p>
        </div>

        <button class="btn btn-primary btn-portal-login-now" data-pid="${patient.id}" style="width:100%; padding:0.75rem;">Access Secure Patient Portal</button>
      </div>
    `;

    container.querySelector('.btn-portal-login-now').addEventListener('click', (e) => {
      const pid = e.target.getAttribute('data-pid');
      localStorage.setItem('ehos_portal_patient_id', pid);
      triggerTabSwitch('portal');
    });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  });
}

// -------------------------------------------------------------
// 5. SECURE PATIENT PORTAL
// -------------------------------------------------------------
function renderPortal(container, activePatient) {
  if (!activePatient) {
    renderPortalLogin(container);
  } else {
    renderPortalDashboard(container, activePatient);
  }
}

// Sub-view: Login
function renderPortalLogin(container) {
  container.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:2.5rem; max-width:1000px; margin:0 auto; align-items:stretch;">
      
      <!-- Login Box -->
      <div class="glass-card" style="padding:2.5rem; background:#fff; border-radius:16px;">
        <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:1.5rem;">
          <i class="lucide-lock" style="font-size:1.8rem; color:var(--brand-blue);"></i>
          <h2 style="font-family:'Space Grotesk', sans-serif; color:var(--brand-blue); margin:0;">Secure Portal Sign In</h2>
        </div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:2rem;">Enter your patient authentication credentials below to view medical consultations, prescriptions, lab work, and outstanding ledger invoices.</p>
        
        <form id="portal-login-form">
          <div class="form-group" style="margin-bottom:1.5rem;">
            <label style="font-size:0.8rem; font-weight:700; color:var(--text-main);">Patient Access ID</label>
            <input type="text" id="login-pid" required placeholder="e.g. PT-2026-0001" class="form-control" style="width:100%; font-size:1.1rem; font-family:'Space Grotesk', sans-serif; font-weight:700;">
          </div>
          <button type="submit" class="btn btn-primary w-full" style="padding:0.75rem;"><i class="lucide-key"></i> Authenticate Session</button>
        </form>
      </div>

      <!-- Lookup Box -->
      <div class="glass-card" style="padding:2.5rem; background:#fff; border-radius:16px; border: 1px dashed var(--border-color); display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:1.5rem;">
            <i class="lucide-help-circle" style="font-size:1.8rem; color:var(--status-indigo);"></i>
            <h2 style="font-family:'Space Grotesk', sans-serif; color:var(--brand-blue); margin:0;">Recover Access ID</h2>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.5rem;">Can't find your Patient Access ID? Query the master index by entering your registered Full Name and Phone Number.</p>
          
          <form id="portal-lookup-form">
            <div class="form-group" style="margin-bottom:1rem;">
              <label style="font-size:0.8rem; font-weight:700; color:var(--text-main);">Registered Full Name</label>
              <input type="text" id="lookup-name" required placeholder="e.g. Kintu Moses" class="form-control" style="width:100%;">
            </div>
            <div class="form-group" style="margin-bottom:1.5rem;">
              <label style="font-size:0.8rem; font-weight:700; color:var(--text-main);">Registered Phone Number</label>
              <input type="text" id="lookup-phone" required placeholder="e.g. +256 782 111222" class="form-control" style="width:100%;">
            </div>
            <button type="submit" class="btn btn-outline w-full" style="padding:0.75rem;"><i class="lucide-search"></i> Query EMR Index</button>
          </form>
        </div>
        
        <div id="lookup-results" style="margin-top:1.5rem; display:none;"></div>
      </div>

    </div>
  `;

  // Attach Login Submit
  const form = container.querySelector('#portal-login-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const pid = container.querySelector('#login-pid').value.trim().toUpperCase();
    const patients = db.getPatients();
    const match = patients.find(p => p.id === pid);
    if (match) {
      localStorage.setItem('ehos_portal_patient_id', pid);
      triggerTabSwitch('portal');
    } else {
      alert(`Access Verification Failed!\nPatient Access ID "${pid}" was not found in Kampala HQ Master Registry.`);
    }
  });

  // Attach Lookup Submit
  const lookupForm = container.querySelector('#portal-lookup-form');
  const lookupResults = container.querySelector('#lookup-results');
  lookupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#lookup-name').value.trim().toLowerCase();
    const phone = container.querySelector('#lookup-phone').value.trim();
    const patients = db.getPatients();
    const match = patients.find(p => p.name.toLowerCase().includes(name) && p.phone.includes(phone));
    
    lookupResults.style.display = 'block';
    if (match) {
      lookupResults.innerHTML = `
        <div style="background:var(--status-normal-bg); color:var(--brand-green); padding:1rem; border-radius:8px; border: 1px solid rgba(16, 185, 129, 0.2); font-size:0.9rem;">
          <i class="lucide-check-circle" style="vertical-align:middle; margin-right:0.3rem;"></i> <strong>Record Found!</strong><br>
          Access ID for <strong>${match.name}</strong> is: <code style="font-size:1.1rem; font-weight:700; font-family:'Space Grotesk',sans-serif; background:#fff; padding:0.15rem 0.4rem; border-radius:4px; border:1px solid rgba(16,185,129,0.3); margin-left:0.2rem;">${match.id}</code>
        </div>
      `;
    } else {
      lookupResults.innerHTML = `
        <div style="background:var(--status-danger-bg); color:var(--status-danger); padding:1rem; border-radius:8px; border: 1px solid rgba(239, 68, 68, 0.2); font-size:0.9rem;">
          <i class="lucide-alert-circle" style="vertical-align:middle; margin-right:0.3rem;"></i> <strong>No Matches Found!</strong><br>
          Verify spelling and telephone formatting matching the intake index.
        </div>
      `;
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }
  });
}

// Sub-view: Active Dashboard
function renderPortalDashboard(container, patient) {
  // Pre-load shortcut doctor booking selection if available
  const shortcutDoc = localStorage.getItem('ehos_portal_book_doctor') || '';
  localStorage.removeItem('ehos_portal_book_doctor');

  // Compute Invoices outstanding total
  const allInvoices = db.getInvoices();
  const myInvoices = allInvoices.filter(inv => inv.patientId === patient.id);
  const outstandingBal = myInvoices
    .filter(inv => inv.status.toLowerCase() === 'unpaid')
    .reduce((sum, inv) => sum + inv.amount, 0);

  // Retrieve upcoming appointments for patient
  const apps = db.getAppointments().filter(a => a.patientName.toLowerCase() === patient.name.toLowerCase());

  // Left sidebar menu and main body view
  const portalSubView = localStorage.getItem('ehos_portal_sub_view') || 'dashboard';

  container.innerHTML = `
    <!-- Top Greeting Banner -->
    <div style="display:flex; justify-content:space-between; align-items:center; background:#ffffff; border-radius:16px; padding:1.2rem 2rem; border:1px solid var(--border-color); box-shadow:var(--shadow-sm); margin-bottom:2rem;">
      <div style="display:flex; align-items:center; gap:0.8rem;">
        <div style="width:48px; height:48px; border-radius:50%; background:var(--status-info-bg); color:var(--status-info); display:flex; align-items:center; justify-content:center; font-size:1.3rem; font-weight:700;">
          ${patient.name.charAt(0)}
        </div>
        <div>
          <h2 style="font-family:'Space Grotesk', sans-serif; color:var(--brand-blue); font-size:1.2rem; margin:0;">Welcome, ${patient.name}</h2>
          <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">Secure Portal Session | NIN: ${patient.nin}</span>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:1rem;">
        <span class="badge-status badge-blue" style="font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:0.85rem;">Patient ID: ${patient.id}</span>
        <button class="btn btn-outline btn-portal-logout" style="padding:0.4rem 1rem; font-size:0.8rem; border-color:var(--status-danger); color:var(--status-danger); background:transparent;"><i class="lucide-log-out"></i> Log Out</button>
      </div>
    </div>

    <!-- Portal Master Layout -->
    <div class="portal-layout">
      
      <!-- Side Menu -->
      <aside class="portal-sidebar">
        <button class="portal-menu-item ${portalSubView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
          <i class="lucide-layout-dashboard"></i> My Dashboard
        </button>
        <button class="portal-menu-item ${portalSubView === 'appointments' ? 'active' : ''}" data-view="appointments">
          <i class="lucide-calendar-days"></i> Booking & Appointments
        </button>
        <button class="portal-menu-item ${portalSubView === 'prescriptions' ? 'active' : ''}" data-view="prescriptions">
          <i class="lucide-pill"></i> Prescriptions Ledger
        </button>
        <button class="portal-menu-item ${portalSubView === 'labs' ? 'active' : ''}" data-view="labs">
          <i class="lucide-test-tube"></i> Diagnostics & Labs
        </button>
        <button class="portal-menu-item ${portalSubView === 'billing' ? 'active' : ''}" data-view="billing">
          <i class="lucide-wallet"></i> Invoices & Payments ${outstandingBal > 0 ? `<span style="background:var(--status-danger); color:#fff; font-size:0.6rem; padding:0.1rem 0.3rem; border-radius:10px; margin-left:0.3rem; font-weight:700;">Unpaid</span>` : ''}
        </button>
      </aside>

      <!-- Sub View Panel -->
      <main id="portal-sub-content"></main>

    </div>
  `;

  // Attach side menu action hooks
  container.querySelectorAll('.portal-menu-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-view');
      localStorage.setItem('ehos_portal_sub_view', v);
      renderPortalDashboard(container, patient);
    });
  });

  // Attach Logout Hook
  container.querySelector('.btn-portal-logout').addEventListener('click', () => {
    localStorage.removeItem('ehos_portal_patient_id');
    localStorage.removeItem('ehos_portal_sub_view');
    triggerTabSwitch('portal');
  });

  const subPanel = container.querySelector('#portal-sub-content');
  if (portalSubView === 'dashboard') {
    renderDashboardView(subPanel, patient, apps, outstandingBal);
  } else if (portalSubView === 'appointments') {
    renderAppointmentsView(subPanel, patient, apps, shortcutDoc);
  } else if (portalSubView === 'prescriptions') {
    renderPrescriptionsView(subPanel, patient);
  } else if (portalSubView === 'labs') {
    renderLabsView(subPanel, patient);
  } else if (portalSubView === 'billing') {
    renderBillingView(subPanel, patient, myInvoices);
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Portal Sub-view: Main Dashboard Home
function renderDashboardView(panel, patient, apps, outstandingBal) {
  const latestVitals = patient.vitals;
  const nextApp = apps.find(a => a.status === 'Confirmed');

  panel.innerHTML = `
    <!-- Top KPIs -->
    <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:1rem; margin-bottom:2rem;">
      <div class="stat-card" style="text-align:left; border-left:4px solid var(--brand-green); padding:1rem 1.2rem;">
        <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">Triage Status</span>
        <div style="display:flex; align-items:center; gap:0.5rem; margin-top:0.4rem;">
          <span class="badge-status ${patient.triageLevel === 'Red' ? 'badge-red' : (patient.triageLevel === 'Yellow' ? 'badge-yellow' : 'badge-green')}" style="font-size:1rem; font-weight:700;">
            ${patient.triageLevel || 'Green'}
          </span>
          <span style="font-size:0.7rem; color:var(--text-muted);">${latestVitals ? 'Assessment Stable' : 'Awaiting Check-in'}</span>
        </div>
      </div>
      <div class="stat-card" style="text-align:left; border-left:4px solid var(--status-info); padding:1rem 1.2rem;">
        <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">Consultations Slot</span>
        <h4 style="font-family:'Space Grotesk',sans-serif; margin-top:0.4rem; color:var(--brand-blue); font-size:1rem; font-weight:700;">
          ${nextApp ? `${nextApp.doctorName} (${nextApp.time})` : 'No upcoming bookings'}
        </h4>
      </div>
      <div class="stat-card" style="text-align:left; border-left:4px solid var(--status-danger); padding:1rem 1.2rem;">
        <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">Ledger Balance</span>
        <h4 style="font-family:'Space Grotesk',sans-serif; margin-top:0.4rem; color:var(--status-danger); font-size:1.15rem; font-weight:700;">
          UGX ${outstandingBal.toLocaleString()}
        </h4>
      </div>
    </div>

    <!-- Master Grid split -->
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem;">
      
      <!-- Vitals check-ins -->
      <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
        <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem; display:flex; justify-content:space-between; align-items:center;">
          <span><i class="lucide-activity"></i> Intake Triage Vitals</span>
          ${latestVitals ? `<span style="font-size:0.65rem; color:var(--text-muted); font-weight:400;">Updated: ${latestVitals.updated || 'Today'}</span>` : ''}
        </h3>

        ${latestVitals ? `
          <div class="vitals-grid">
            <div class="vital-card-sm">
              <i class="lucide-activity"></i>
              <div class="vital-val">${latestVitals.bp}</div>
              <div class="vital-lbl">Blood Pressure</div>
            </div>
            <div class="vital-card-sm">
              <i class="lucide-thermometer"></i>
              <div class="vital-val">${latestVitals.temp}°C</div>
              <div class="vital-lbl">Body Temp</div>
            </div>
            <div class="vital-card-sm">
              <i class="lucide-heart"></i>
              <div class="vital-val">${latestVitals.heartRate} bpm</div>
              <div class="vital-lbl">Heart Rate</div>
            </div>
            <div class="vital-card-sm">
              <i class="lucide-droplets"></i>
              <div class="vital-val">${latestVitals.spo2}%</div>
              <div class="vital-lbl">SpO2 Level</div>
            </div>
            <div class="vital-card-sm">
              <i class="lucide-scale"></i>
              <div class="vital-val">${latestVitals.weight} kg</div>
              <div class="vital-lbl">Weight</div>
            </div>
          </div>
        ` : `
          <div style="text-align:center; padding:2rem 1rem; color:var(--text-muted);">
            <i class="lucide-activity" style="font-size:2rem; margin-bottom:0.5rem;"></i>
            <p style="font-size:0.85rem; margin:0;">No vitals recorded yet. Proceed to nursing triage room at Kampala Central node for intake vitalization.</p>
          </div>
        `}
      </div>

      <!-- Clinical diagnosis note -->
      <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
        <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-clipboard-list"></i> Clinical Consultation History</h3>
        
        <div style="max-height:220px; overflow-y:auto; padding-right:0.3rem;">
          ${patient.history && patient.history.length > 0 ? patient.history.map(h => `
            <div style="background:var(--bg-primary); border-radius:8px; padding:0.8rem; border:1px solid var(--border-color); margin-bottom:0.8rem; font-size:0.85rem;">
              <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                <strong style="color:var(--brand-blue);">${h.doctor}</strong>
                <span style="font-size:0.7rem; color:var(--text-muted);">${h.date}</span>
              </div>
              <div style="font-weight:600; color:var(--status-indigo); font-size:0.8rem; margin-bottom:0.2rem;">${h.diagnosis} (${h.type})</div>
              <p style="color:var(--text-main); font-style:italic; margin:0; line-height:1.4;">"${h.notes}"</p>
            </div>
          `).join('') : `
            <div style="text-align:center; padding:2.5rem 1rem; color:var(--text-muted);">
              <i class="lucide-clipboard-list" style="font-size:2rem; margin-bottom:0.5rem;"></i>
              <p style="font-size:0.85rem; margin:0;">Awaiting your first clinical diagnosis log by on-duty medical practitioner.</p>
            </div>
          `}
        </div>
      </div>

    </div>
  `;
}

// Portal Sub-view: Booking Form and appointments list
function renderAppointmentsView(panel, patient, apps, preselectedDoc) {
  const employees = db.getEmployees();
  const doctorsList = employees.filter(e => e.role.toLowerCase() === 'doctor');

  panel.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem;">
      
      <!-- Book slot -->
      <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
        <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-calendar-days"></i> Reserve Consultation Slot</h3>
        
        <form id="portal-booking-form" class="medical-form" style="font-size:0.8rem;">
          <div class="form-group" style="margin-bottom:0.8rem;">
            <label style="font-weight:700;">Specialist Doctor</label>
            <select id="book-doc" class="form-control" style="background:#fff; width:100%;">
              ${doctorsList.map(doc => `
                <option value="${doc.name}" ${doc.name === preselectedDoc ? 'selected' : ''}>${doc.name} (${doc.name.includes('Sarah') ? 'General Medicine' : 'Obstetrics & Gynecology'})</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group" style="margin-bottom:0.8rem;">
            <label style="font-weight:700;">Date</label>
            <input type="date" id="book-date" value="2026-06-30" required class="form-control" style="width:100%;">
          </div>

          <div class="form-group" style="margin-bottom:1.2rem;">
            <label style="font-weight:700;">Time Slot</label>
            <select id="book-time" class="form-control" style="background:#fff; width:100%;">
              <option value="09:00 AM">09:00 AM</option>
              <option value="10:00 AM">10:00 AM</option>
              <option value="11:30 AM">11:30 AM</option>
              <option value="02:00 PM">02:00 PM</option>
              <option value="03:30 PM">03:30 PM</option>
            </select>
          </div>

          <button type="submit" class="btn btn-primary w-full" style="padding:0.6rem;"><i class="lucide-save"></i> Lock Booking Slot</button>
        </form>
      </div>

      <!-- Booked lists -->
      <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
        <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-calendar"></i> My Booked Slots</h3>
        
        <div class="app-schedule-list" style="max-height:260px; overflow-y:auto;">
          ${apps.length > 0 ? apps.map(a => `
            <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-primary); border:1px solid var(--border-color); padding:0.8rem; border-radius:8px; margin-bottom:0.8rem; font-size:0.85rem;">
              <div>
                <span class="badge-status badge-blue" style="font-size:0.7rem; font-weight:700; margin-bottom:0.3rem;">${a.id}</span>
                <h4 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); font-size:0.9rem; font-weight:700; margin:0;">${a.doctorName}</h4>
                <p style="color:var(--text-muted); font-size:0.75rem; margin:0.1rem 0 0;">${a.department} | ${a.date}</p>
              </div>
              <div style="text-align:right;">
                <span class="badge-status badge-green" style="font-size:0.7rem; font-weight:700;">${a.time}</span>
                <span style="font-size:0.65rem; color:var(--brand-green); font-weight:700; display:block; margin-top:0.3rem;"><i class="lucide-check" style="font-size:0.6rem; vertical-align:middle;"></i> Confirmed</span>
              </div>
            </div>
          `).join('') : `
            <div style="text-align:center; padding:3rem 1rem; color:var(--text-muted);">
              <i class="lucide-calendar" style="font-size:2rem; margin-bottom:0.5rem;"></i>
              <p style="font-size:0.85rem; margin:0;">No booked slots scheduled in system calendars.</p>
            </div>
          `}
        </div>
      </div>

    </div>
  `;

  // Hook form submit
  const form = panel.querySelector('#portal-booking-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const doc = panel.querySelector('#book-doc').value;
    const date = panel.querySelector('#book-date').value;
    const time = panel.querySelector('#book-time').value;

    db.addAppointment({
      patientName: patient.name,
      doctorName: doc,
      department: doc.includes('Sarah') ? 'General Medicine' : 'Obstetrics & Gynecology',
      date,
      time,
      operator: 'Patient Portal Booking'
    });

    alert(`Consultation slot booked successfully!\nSMS Confirmation receipt dispatched.`);
    window.dispatchEvent(new CustomEvent('ehos_state_change'));
  });
}

// Portal Sub-view: Prescriptions
function renderPrescriptionsView(panel, patient) {
  panel.innerHTML = `
    <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
      <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-pill"></i> Prescriptions & Medication Dispensation</h3>
      
      <div style="max-height:350px; overflow-y:auto;">
        ${patient.prescriptions && patient.prescriptions.length > 0 ? patient.prescriptions.map(rx => `
          <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-primary); border:1px solid var(--border-color); padding:1rem; border-radius:8px; margin-bottom:0.8rem; font-size:0.85rem;">
            <div>
              <span class="badge-status badge-blue" style="font-size:0.7rem; font-weight:700; margin-bottom:0.4rem;">Rx ID: ${rx.id}</span>
              <h4 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); font-size:0.95rem; font-weight:700; margin:0;">${rx.drugName}</h4>
              <p style="color:var(--text-muted); font-size:0.8rem; margin:0.2rem 0 0;">Dosage: <strong>${rx.dosage}</strong> | Duration: <strong>${rx.duration}</strong></p>
              <span style="font-size:0.7rem; color:var(--text-muted); display:block; margin-top:0.3rem;">Prescribed Date: ${rx.date}</span>
            </div>
            
            <div style="text-align:right;">
              <span class="badge-status ${rx.status === 'Dispensed' ? 'badge-green' : (rx.status === 'Paid / Ready' ? 'badge-blue' : 'badge-yellow')}" style="font-weight:700; font-size:0.75rem;">
                ${rx.status}
              </span>
              ${rx.status === 'Pending' ? `
                <p style="font-size:0.65rem; color:var(--status-danger); font-weight:600; margin-top:0.3rem; max-width:120px; line-height:1.2;">* Outstanding balance payable at billing tab</p>
              ` : ''}
            </div>
          </div>
        `).join('') : `
          <div style="text-align:center; padding:4rem 1rem; color:var(--text-muted);">
            <i class="lucide-pill" style="font-size:2.5rem; margin-bottom:0.5rem;"></i>
            <p style="font-size:0.9rem; margin:0;">No clinical drug prescriptions on ledger records.</p>
          </div>
        `}
      </div>
    </div>
  `;
}

// Portal Sub-view: Lab diagnostics
function renderLabsView(panel, patient) {
  panel.innerHTML = `
    <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
      <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-test-tube"></i> Diagnostics & Pathological Reports</h3>
      
      <div style="max-height:350px; overflow-y:auto;">
        ${patient.labTests && patient.labTests.length > 0 ? patient.labTests.map(lab => `
          <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-primary); border:1px solid var(--border-color); padding:1rem; border-radius:8px; margin-bottom:0.8rem; font-size:0.85rem;">
            <div>
              <div style="display:flex; align-items:center; gap:0.4rem; margin-bottom:0.4rem;">
                <span class="badge-status badge-blue" style="font-size:0.7rem; font-weight:700;">Order ID: ${lab.id}</span>
                <span style="font-size:0.7rem; color:var(--text-muted);">${lab.date}</span>
              </div>
              <h4 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); font-size:0.95rem; font-weight:700; margin:0;">${lab.testName}</h4>
              <p style="color:var(--text-muted); font-size:0.75rem; margin:0.2rem 0 0;">Ordered By: <strong>${lab.orderedBy}</strong></p>
              
              ${lab.results ? `
                <div style="background:#fff; border:1px solid var(--border-color); border-radius:6px; padding:0.6rem 0.8rem; margin-top:0.6rem; font-size:0.8rem;">
                  <strong style="color:var(--brand-blue);">Diagnostic Readings:</strong>
                  <div style="display:flex; gap:1.5rem; margin-top:0.2rem;">
                    <span>Parameter: <strong>${lab.results.parameter}</strong></span>
                    <span>Result: <strong style="color:var(--status-danger);">${lab.results.value}</strong></span>
                    <span>Normal Range: <strong>${lab.results.range}</strong></span>
                  </div>
                </div>
              ` : ''}
            </div>

            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;">
              <span class="badge-status ${lab.status === 'Completed' ? 'badge-green' : (lab.status === 'Paid / Ready' ? 'badge-blue' : 'badge-yellow')}" style="font-weight:700; font-size:0.75rem;">
                ${lab.status}
              </span>
              ${lab.status === 'Completed' ? `
                <button class="btn btn-xs btn-outline btn-dl-report" data-labname="${lab.testName.replace(/ /g, '_')}" style="font-size:0.65rem; padding:0.2rem 0.5rem;"><i class="lucide-download" style="font-size:0.6rem; vertical-align:middle;"></i> Download PDF</button>
              ` : ''}
            </div>
          </div>
        `).join('') : `
          <div style="text-align:center; padding:4rem 1rem; color:var(--text-muted);">
            <i class="lucide-test-tube" style="font-size:2.5rem; margin-bottom:0.5rem;"></i>
            <p style="font-size:0.9rem; margin:0;">No laboratory tests or image orders on patient records.</p>
          </div>
        `}
      </div>
    </div>
  `;

  // Attach downloads click
  panel.querySelectorAll('.btn-dl-report').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const test = btn.getAttribute('data-labname');
      alert(`Downloading pathology diagnostics lab report: "${patient.name.replace(/ /g, '_')}_${test}_Result.pdf"\n\nSecure cryptographic certificate verified.`);
    });
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Portal Sub-view: Invoicing and Payments
function renderBillingView(panel, patient, invoices) {
  panel.innerHTML = `
    <div class="glass-card" style="padding:1.5rem; background:#fff; border-radius:12px;">
      <h3 style="font-family:'Space Grotesk',sans-serif; font-size:1rem; font-weight:700; color:var(--brand-blue); border-bottom:1.5px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-wallet"></i> Billing Ledger & Mobile Money Gateways</h3>
      
      <div style="max-height:350px; overflow-y:auto;">
        ${invoices.length > 0 ? invoices.map(inv => `
          <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-primary); border:1px solid var(--border-color); padding:1rem; border-radius:8px; margin-bottom:0.8rem; font-size:0.85rem;">
            <div>
              <div style="display:flex; align-items:center; gap:0.4rem; margin-bottom:0.4rem;">
                <span class="badge-status badge-blue" style="font-size:0.7rem; font-weight:700;">Invoice: ${inv.id}</span>
                <span style="font-size:0.7rem; color:var(--text-muted);">${inv.date}</span>
              </div>
              <h4 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); font-size:1.1rem; font-weight:700; margin:0;">UGX ${inv.amount.toLocaleString()}</h4>
              <p style="color:var(--text-muted); font-size:0.75rem; margin:0.2rem 0 0;">Insurance Provider: <strong>${inv.insurance}</strong></p>
            </div>

            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;">
              <span class="badge-status ${inv.status === 'Paid' ? 'badge-green' : 'badge-red'}" style="font-weight:700; font-size:0.75rem;">
                ${inv.status}
              </span>
              ${inv.status === 'Unpaid' ? `
                <button class="btn btn-primary btn-xs btn-pay-momo" data-invid="${inv.id}" data-amount="${inv.amount}" style="font-size:0.75rem; padding:0.3rem 0.7rem;"><i class="lucide-wallet" style="font-size:0.7rem; vertical-align:middle;"></i> Pay via MoMo</button>
              ` : ''}
            </div>
          </div>
        `).join('') : `
          <div style="text-align:center; padding:4rem 1rem; color:var(--text-muted);">
            <i class="lucide-wallet" style="font-size:2.5rem; margin-bottom:0.5rem;"></i>
            <p style="font-size:0.9rem; margin:0;">No financial ledger records found for this patient.</p>
          </div>
        `}
      </div>
    </div>

    <!-- Mobile Money Payment Checkout modal (hidden by default) -->
    <div id="momo-modal-container" style="display:none;"></div>
  `;

  // Attach Checkout listeners
  panel.querySelectorAll('.btn-pay-momo').forEach(btn => {
    btn.addEventListener('click', () => {
      const invId = btn.getAttribute('data-invid');
      const amount = parseInt(btn.getAttribute('data-amount'));
      showMoMoCheckout(panel, patient, invId, amount);
    });
  });
}

// MoMo payment simulated overlay
function showMoMoCheckout(panel, patient, invId, amount) {
  const modalContainer = panel.querySelector('#momo-modal-container');
  modalContainer.style.display = 'block';

  modalContainer.innerHTML = `
    <div class="momo-modal-overlay">
      <div class="momo-modal animate-scale-up">
        
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color); padding-bottom:0.8rem; margin-bottom:1.2rem;">
          <h3 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); font-size:1.1rem; margin:0;"><i class="lucide-wallet"></i> MoMo Secure Checkout</h3>
          <button class="btn-close-momo" style="background:transparent; border:none; color:var(--text-muted); cursor:pointer; font-size:1.2rem;"><i class="lucide-x"></i></button>
        </div>

        <div style="background:#fef3c7; color:#b45309; padding:0.6rem 0.8rem; border-radius:8px; font-size:0.75rem; margin-bottom:1.2rem; display:flex; align-items:center; gap:0.4rem;">
          <i class="lucide-info"></i>
          <span>Simulated Mobile Money payment network node.</span>
        </div>

        <div style="margin-bottom:1.2rem; text-align:center;">
          <span style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">Outpatient Invoice ${invId}</span>
          <h1 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); font-size:1.8rem; font-weight:700; margin:0.2rem 0 0;">UGX ${amount.toLocaleString()}</h1>
        </div>

        <form id="momo-checkout-form">
          <div class="form-group" style="margin-bottom:1rem;">
            <label style="font-size:0.8rem; font-weight:700; color:var(--text-main); display:block; margin-bottom:0.3rem;">Provider Selection</label>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
              <label style="border:1.5px solid #E2E8F0; padding:0.5rem; border-radius:8px; display:flex; align-items:center; gap:0.4rem; cursor:pointer; font-size:0.85rem; font-weight:600;">
                <input type="radio" name="momo-provider" value="MTN MoMo" checked>
                <span>MTN MoMo</span>
              </label>
              <label style="border:1.5px solid #E2E8F0; padding:0.5rem; border-radius:8px; display:flex; align-items:center; gap:0.4rem; cursor:pointer; font-size:0.85rem; font-weight:600;">
                <input type="radio" name="momo-provider" value="Airtel Money">
                <span>Airtel Money</span>
              </label>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:1.5rem;">
            <label style="font-size:0.8rem; font-weight:700; color:var(--text-main);">Mobile Money Number</label>
            <input type="text" id="momo-phone" required value="${patient.phone}" class="form-control" style="width:100%;">
          </div>

          <button type="submit" class="btn btn-primary w-full" style="padding:0.7rem;"><i class="lucide-shield-check"></i> Authorize Mobile Payment</button>
        </form>

        <div id="momo-processing-state" style="display:none; text-align:center; padding:1rem 0;">
          <div class="card-icon" style="margin:0 auto 1rem; width:48px; height:48px; background:var(--status-warning-bg); color:var(--status-warning); display:flex; align-items:center; justify-content:center; border-radius:50%; font-size:1.5rem;">
            <i class="lucide-loader-2 animate-spin"></i>
          </div>
          <h4 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); margin:0 0 0.3rem;">Awaiting PIN Approval</h4>
          <p style="font-size:0.75rem; color:var(--text-muted); margin:0;">We have pushed a USSD authorization request to your phone ${patient.phone}. Please enter your secret PIN to clear the invoice.</p>
        </div>

      </div>
    </div>
  `;

  // Attach Close Hook
  const closeModal = () => { modalContainer.style.display = 'none'; };
  modalContainer.querySelector('.btn-close-momo').addEventListener('click', closeModal);

  // Attach Checkout Form submit
  const momoForm = modalContainer.querySelector('#momo-checkout-form');
  momoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const provider = modalContainer.querySelector('input[name="momo-provider"]:checked').value;
    const phone = modalContainer.querySelector('#momo-phone').value;

    // Hide Form, show spinner
    momoForm.style.display = 'none';
    const processingState = modalContainer.querySelector('#momo-processing-state');
    processingState.style.display = 'block';

    // Update phone in text
    processingState.querySelector('p').innerText = `We have pushed a USSD authorization request to your phone ${phone}. Please enter your secret PIN to clear the invoice.`;

    setTimeout(() => {
      // Execute payment
      db.payInvoice(invId, 'Self Service Web Portal', provider);
      alert(`Payment Approved!\nUGX ${amount.toLocaleString()} has been received. Your clinical EMR prescriptions and lab diagnostics order codes have been updated to Paid / Ready status.`);
      closeModal();
      // Re-draw
      window.dispatchEvent(new CustomEvent('ehos_state_change'));
    }, 2500);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// -------------------------------------------------------------
// 6. EMERGENCY SOS DISPATCH
// -------------------------------------------------------------
function renderSOS(container, ambulances) {
  // Check if there is already an active ambulance dispatch from this session in local storage
  const activeSOSAmbId = localStorage.getItem('ehos_active_sos_amb_id');
  const activeSOSLocation = localStorage.getItem('ehos_active_sos_location');
  const activeSOSStart = localStorage.getItem('ehos_active_sos_start');

  if (activeSOSAmbId) {
    const amb = ambulances.find(a => a.id === activeSOSAmbId);
    renderSOSActiveConsole(container, amb, activeSOSLocation, activeSOSStart);
  } else {
    renderSOSForm(container, ambulances);
  }
}

function renderSOSForm(container, ambulances) {
  const idleAmbs = ambulances.filter(a => a.status.toLowerCase() === 'idle');

  container.innerHTML = `
    <div class="glass-card" style="max-width:650px; margin:0 auto; padding:2.5rem; background:#fff; border-radius:16px; border: 2px solid var(--status-danger);">
      
      <div style="text-align:center; margin-bottom:1.5rem;">
        <div class="card-icon pulse-emergency" style="margin: 0 auto 1rem; width: 64px; height: 64px; border-radius: 50%; background: var(--status-danger-bg); color: var(--status-danger); font-size:2rem; display:flex; align-items:center; justify-content:center;">
          <i class="lucide-alert-octagon"></i>
        </div>
        <h2 style="font-family:'Space Grotesk',sans-serif; color:var(--brand-blue); margin:0 0 0.4rem;">Trauma SOS Dispatch Center</h2>
        <p style="font-size:0.85rem; color:var(--text-muted); margin:0;">Immediate critical care response units. Select location node to dispatch active sirens.</p>
      </div>

      <form id="emergency-sos-form">
        <div class="form-group" style="margin-bottom:1rem;">
          <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Current Location Landmark</label>
          <input type="text" id="sos-landmark" required placeholder="e.g. Mulago Roundabout, Kampala Central" class="form-control" style="width:100%;">
        </div>

        <div class="form-group" style="margin-bottom:1.5rem;">
          <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Nearest Roster Branch Node</label>
          <select id="sos-branch" class="form-control" style="width:100%; background:#fff;">
            <option value="Kampala HQ Node">Kampala Central HQ Node</option>
            <option value="Gulu Referral Center">Gulu Referral Branch</option>
            <option value="Entebbe Smart Clinic">Entebbe Smart Clinic Node</option>
            <option value="Mbarara Medical Center">Mbarara Medical Node</option>
          </select>
        </div>

        <button type="submit" class="btn btn-primary w-full pulse-emergency" style="background:var(--status-danger); color:#fff; border:none; padding:0.8rem; font-size:1.1rem; font-weight:700;"><i class="lucide-navigation"></i> DISPATCH SIRENS NOW</button>
      </form>

      <div style="margin-top:1.5rem; text-align:center; font-size:0.75rem; color:var(--text-muted);">
        <i class="lucide-shield-alert" style="vertical-align:middle;"></i> Emergency dispatch alerts log GPS geofenced trackers immediately.
      </div>
    </div>
  `;

  // Submit Listener
  const form = container.querySelector('#emergency-sos-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const landmark = container.querySelector('#sos-landmark').value;
    const branch = container.querySelector('#sos-branch').value;

    // Pick an ambulance. Prefer idle, fallback to any
    const ambs = db.getAmbulances();
    let targetAmb = ambs.find(a => a.status.toLowerCase() === 'idle');
    if (!targetAmb) {
      targetAmb = ambs[0] || { id: 'AMB-01', driver: 'Paul Ssenyonga', status: 'Idle', lat: 0.33, lng: 32.57 };
    }

    // Call dispatch db method
    db.dispatchAmbulance(targetAmb.id, landmark, 'Website Emergency SOS Portal');

    // Save state
    localStorage.setItem('ehos_active_sos_amb_id', targetAmb.id);
    localStorage.setItem('ehos_active_sos_location', landmark);
    localStorage.setItem('ehos_active_sos_start', Date.now().toString());

    // Refresh Website to active console
    window.dispatchEvent(new CustomEvent('ehos_state_change'));
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Active SOS telemetry tracking console
function renderSOSActiveConsole(container, ambulance, location, startTime) {
  const startMs = parseInt(startTime);
  const totalDuration = 12 * 60 * 1000; // 12 Minutes

  const updateTelemetry = () => {
    const elapsed = Date.now() - startMs;
    const remaining = Math.max(0, totalDuration - elapsed);

    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    const padSecs = String(seconds).padStart(2, '0');

    const timerEl = container.querySelector('#sos-eta-timer');
    if (timerEl) {
      timerEl.innerText = `${minutes}:${padSecs}`;
    }

    // Simulating GPS coords changes
    const coordsEl = container.querySelector('#sos-gps-coords');
    if (coordsEl && ambulance) {
      const pct = elapsed / totalDuration;
      // Target Mulago Kampala coords approx: 0.3476, 32.5825
      const currentLat = (ambulance.lat || 0.33) + (0.3476 - (ambulance.lat || 0.33)) * Math.min(1, pct);
      const currentLng = (ambulance.lng || 32.57) + (32.5825 - (ambulance.lng || 32.57)) * Math.min(1, pct);
      coordsEl.innerText = `${currentLat.toFixed(5)}, ${currentLng.toFixed(5)}`;
    }

    if (remaining === 0) {
      clearInterval(sosInterval);
      const statusBlock = container.querySelector('#sos-status-alert');
      if (statusBlock) {
        statusBlock.innerHTML = `
          <div style="background:var(--status-normal-bg); color:var(--brand-green); padding:1rem; border-radius:8px; border:1px solid rgba(16,185,129,0.3); font-weight:700; margin-top:1rem;">
            <i class="lucide-check-circle" style="vertical-align:middle;"></i> UNIT ARRIVED AT LANDMARK
          </div>
        `;
      }
    }
  };

  container.innerHTML = `
    <div class="glass-card" style="max-width:650px; margin:0 auto; padding:2.5rem; background:#0b1a29; color:#fff; border-radius:16px; border: 2px solid var(--status-danger); box-shadow:var(--shadow-lg);">
      
      <div style="text-align:center; margin-bottom:1.5rem;">
        <div class="card-icon pulse-emergency" style="margin: 0 auto 1rem; width: 56px; height: 56px; border-radius: 50%; background: rgba(239, 68, 68, 0.2); color: var(--status-danger); font-size:1.8rem; display:flex; align-items:center; justify-content:center;">
          <i class="lucide-navigation"></i>
        </div>
        <h2 style="font-family:'Space Grotesk',sans-serif; color:#ffffff; margin:0 0 0.3rem;">Ambulance Dispatched</h2>
        <span class="badge-status badge-red" style="font-weight:700;">SIRENS ACTIVE | EMERGENCY RESPONDING</span>
      </div>

      <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:12px; padding:1.5rem; text-align:center; margin-bottom:1.5rem;">
        <span style="font-size:0.75rem; color:#94a3b8; text-transform:uppercase; font-weight:700;">Estimated Arrival ETA</span>
        <h1 id="sos-eta-timer" style="font-family:'Space Grotesk',sans-serif; font-size:3.5rem; font-weight:700; color:var(--status-danger); margin:0.3rem 0;">12:00</h1>
        <p style="font-size:0.8rem; color:#cbd5e1; margin:0;">Destination: <strong>${location}</strong></p>
      </div>

      <!-- Telemetry Box -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; font-size:0.85rem; margin-bottom:1.5rem;">
        <div style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); padding:0.8rem; border-radius:8px;">
          <span style="color:#94a3b8; font-size:0.7rem; font-weight:700; text-transform:uppercase; display:block;">Dispatched Unit</span>
          <strong style="font-family:'Space Grotesk',sans-serif; color:#fff; font-size:0.95rem;">${ambulance ? ambulance.id : 'AMB-02'}</strong>
          <span style="display:block; font-size:0.75rem; color:#cbd5e1; margin-top:0.1rem;">Driver: ${ambulance ? ambulance.driver : 'Paul Ssenyonga'}</span>
        </div>
        <div style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); padding:0.8rem; border-radius:8px;">
          <span style="color:#94a3b8; font-size:0.7rem; font-weight:700; text-transform:uppercase; display:block;">GPS Telemetry Grid</span>
          <strong id="sos-gps-coords" style="font-family:'Space Grotesk',sans-serif; color:#fff; font-size:0.95rem;">0.3476, 32.5825</strong>
          <span style="display:block; font-size:0.75rem; color:#cbd5e1; margin-top:0.1rem;">Speed: 48 km/h</span>
        </div>
      </div>

      <div id="sos-status-alert"></div>

      <!-- Cancel SOS Emergency -->
      <button class="btn btn-outline btn-cancel-sos" style="width:100%; border-color:rgba(255,255,255,0.2); color:#cbd5e1; background:transparent; margin-top:1.5rem;"><i class="lucide-x-circle"></i> Cancel SOS Dispatch</button>
    </div>
  `;

  // Start ticking loops
  updateTelemetry();
  sosInterval = setInterval(updateTelemetry, 1000);

  // Attach Cancel Button
  container.querySelector('.btn-cancel-sos').addEventListener('click', () => {
    if (confirm('Are you sure you want to cancel the emergency ambulance SOS request?')) {
      if (sosInterval) clearInterval(sosInterval);
      
      // Update ambulance status back to Idle
      if (ambulance) {
        const list = db.getAmbulances();
        const ambIndex = list.findIndex(a => a.id === ambulance.id);
        if (ambIndex !== -1) {
          list[ambIndex].status = 'Idle';
          list[ambIndex].locationName = 'Kampala HQ Node';
          db.set('ambulances', list);
          db.log('Website Portal', 'Cancel SOS', `Cancelled SOS dispatch for Ambulance ${ambulance.id}`);
        }
      }

      localStorage.removeItem('ehos_active_sos_amb_id');
      localStorage.removeItem('ehos_active_sos_location');
      localStorage.removeItem('ehos_active_sos_start');

      window.dispatchEvent(new CustomEvent('ehos_state_change'));
    }
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}
