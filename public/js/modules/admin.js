// EHOS Executive Command Center Super Administrator Console Renderer
import { db } from '../mockData.js';

// Default Database states
const DEFAULT_HOSPITALS = [
  { code: 'HSP-001', name: 'Kampala Main Hospital', location: 'Kampala Central', admin: 'Dr. Sarah Nabatanzi', activePatients: 482, monthlyRevenue: 83500000, employees: 112, subscription: 'enterprise', status: 'Active', health: 'Healthy' },
  { code: 'HSP-002', name: 'Gulu Referral Center', location: 'Gulu Municipality', admin: 'Dr. Okello Patrick', activePatients: 215, monthlyRevenue: 59600000, employees: 65, subscription: 'professional', status: 'Active', health: 'Healthy' },
  { code: 'HSP-003', name: 'Entebbe Smart Clinic', location: 'Entebbe Town', admin: 'Dr. Grace Atwine', activePatients: 92, monthlyRevenue: 47700000, employees: 30, subscription: 'clinic', status: 'Active', health: 'Healthy' },
  { code: 'HSP-004', name: 'Mbarara Medical Center', location: 'Mbarara City', admin: 'Dr. James Mugisha', activePatients: 180, monthlyRevenue: 48000000, employees: 58, subscription: 'professional', status: 'Active', health: 'Degraded' }
];

const DEFAULT_IAM_USERS = [
  { id: 'USR-8801', name: 'John Admin', role: 'Super Administrator', node: 'Kampala Main', status: 'Active', twoFA: 'Enabled', lastActive: '10 mins ago' },
  { id: 'USR-8802', name: 'Dr. Jane Namubiru', role: 'Medical Doctor', node: 'Kampala Main', status: 'Active', twoFA: 'Enabled', lastActive: '2 hours ago' },
  { id: 'USR-8803', name: 'Ronald Kasule', role: 'Lab Technician', node: 'Kampala Main', status: 'Active', twoFA: 'Disabled', lastActive: 'Today' },
  { id: 'USR-8804', name: 'Patience Kemigisha', role: 'Pharmacist', node: 'Kampala Main', status: 'Active', twoFA: 'Enabled', lastActive: 'Yesterday' },
  { id: 'USR-8805', name: 'Allen Nakintu', role: 'Nurse / Triage', node: 'Kampala Main', status: 'Suspended', twoFA: 'Disabled', lastActive: '5 days ago' }
];

export function renderAdmin(container, activeView = 'admin') {
  // Synchronize dynamic counts
  const branches = db.get('branches', []);
  const inventory = db.getInventory();
  const patients = db.getPatients();
  const appointments = db.getAppointments ? db.getAppointments() : [];
  const ledger = db.get('pro_ledger', []);
  const invoices = db.getInvoices ? db.getInvoices() : [];
  const ambulances = db.getAmbulances ? db.getAmbulances() : [];
  const employees = db.getEmployees ? db.getEmployees() : [];

  const patientsToday = patients.length + 282; 
  const revenueTodayVal = branches[0] ? branches[0].revenueToday : 8560000;
  const lowStockCount = inventory.filter(item => item.stock <= item.minStock).length + 21;

  // Generate dynamic real-time alerts
  const dynamicAlerts = [];
  
  // 1. Low stock alerts
  inventory.forEach(item => {
    if (item.stock <= item.minStock) {
      dynamicAlerts.push({
        type: 'low-stock',
        icon: 'lucide-alert-triangle',
        title: 'Low Stock Alert',
        desc: `${item.name.split(' (')[0]} stock is low (${item.stock} left)`,
        time: 'Just now'
      });
    }
  });

  // 2. Dispatched ambulances
  ambulances.forEach(amb => {
    if (amb.status === 'Dispatched (Emergency)') {
      dynamicAlerts.push({
        type: 'maintenance',
        icon: 'lucide-navigation',
        title: 'SOS Dispatch Active',
        desc: `Ambulance ${amb.id} responding to ${amb.locationName}`,
        time: 'Active'
      });
    }
  });

  // 3. Paid invoices
  invoices.slice(-3).forEach(inv => {
    if (inv.status === 'Paid') {
      dynamicAlerts.push({
        type: 'staff-late',
        icon: 'lucide-wallet',
        title: 'Payment Received',
        desc: `${inv.patientName} cleared Invoice INV-${inv.patientId.replace('PT-', '')} (UGX ${inv.amount.toLocaleString()})`,
        time: 'Today'
      });
    }
  });

  // 4. Fallback alerts to fill the queue
  if (dynamicAlerts.length < 3) {
    dynamicAlerts.push({
      type: 'staff-late',
      icon: 'lucide-clock',
      title: 'Staff Late',
      desc: '5 staff members are late today',
      time: '15 mins ago'
    });
  }
  if (dynamicAlerts.length < 3) {
    dynamicAlerts.push({
      type: 'maintenance',
      icon: 'lucide-wrench',
      title: 'Equipment Maintenance',
      desc: 'X-Ray Machine requires maintenance',
      time: '30 mins ago'
    });
  }

  // Active SOS alert header
  const dispatchedAmb = ambulances.find(a => a.status === 'Dispatched (Emergency)');
  let ambulanceSosHtml = '';
  if (dispatchedAmb) {
    ambulanceSosHtml = `
      <div class="glass-card pulse-emergency animate-slide-up" style="background: rgba(239, 68, 68, 0.08); border: 2.5px solid var(--status-danger); border-radius: 12px; padding: 1rem; margin-bottom: 0.8rem; display:flex; align-items:center; gap:0.8rem; width:100%;">
        <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--status-danger-bg); color: var(--status-danger); display:flex; align-items:center; justify-content:center; font-size:1.2rem;">
          <i class="lucide-alert-octagon"></i>
        </div>
        <div style="font-size: 0.85rem; color:var(--text-main); flex:1;">
          <strong style="color:var(--status-danger); font-family:'Space Grotesk',sans-serif; text-transform:uppercase; font-size:0.9rem;">Critical SOS Dispatch Active</strong><br>
          Ambulance Unit <strong>\${dispatchedAmb.id}</strong> (Driver: \${dispatchedAmb.driver}) responding to SOS call at <strong>\${dispatchedAmb.locationName}</strong>.
        </div>
      </div>
    `;
  }

  // Today's appointments list
  const recentApps = appointments.slice(-5).reverse();
  const appointmentsHtml = recentApps.length > 0 ? recentApps.map(a => `
    <div class="app-schedule-item" style="padding-bottom:0.25rem;">
      <span class="app-time-tag" style="font-size:0.6rem;">\${a.time}</span>
      <div class="app-client-info"><strong>\${a.patientName}</strong><span>\${a.department}</span></div>
      <span class="app-doc-sig">\${a.doctorName.split(' ').slice(-1)[0]}</span>
    </div>
  `).join('') : `
    <div style="font-size:0.75rem; color:var(--text-muted); text-align:center; padding:1rem 0;">No appointments booked today</div>
  `;

  // Financial calculations
  const totalIncome = ledger.filter(t => t.category === 'Income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = ledger.filter(t => t.category === 'Expense').reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  // Roster categories
  const docsRoster = employees.filter(e => e.role.toLowerCase() === 'doctor');
  const nursesRoster = employees.filter(e => e.role.toLowerCase() === 'nurse');
  const pharmacistsRoster = employees.filter(e => e.role.toLowerCase() === 'pharmacist');
  const labTechsRoster = employees.filter(e => e.role.toLowerCase() === 'lab tech');

  if (activeView === 'admin') {
    container.innerHTML = `
      \${subNavHtml}
      <div class="dashboard-grid-parent animate-slide-up" style="display: flex; flex-direction: column; gap: 1.2rem; padding-bottom: 2rem;">
        
        \${ambulanceSosHtml}

        <!-- Collapsible Advanced System Telemetry Toggle -->
        <div class="telemetry-toggle-wrapper">
          <button class="btn btn-sm btn-outline" id="btn-toggle-telemetry" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem; background: rgba(13, 72, 117, 0.03); border: 1.5px dashed var(--border-color); font-weight: 700; color: var(--brand-blue); border-radius: var(--radius-sm); font-size: 0.8rem;">
            <i class="lucide-cpu"></i> Expand Advanced Enterprise Telemetry Console (90+ Real-Time Metrics)
          </button>
          
          <div id="telemetry-panel" class="hidden glass-card animate-slide-up" style="margin-top: 0.8rem; padding: 1.2rem;">
            <div class="card-console-header" style="margin-bottom: 1rem;">
              <h3><i class="lucide-activity"></i> Enterprise Operating System Telemetry</h3>
              <span class="badge badge-ai">98 Active Nodes</span>
            </div>
            
            <!-- Telemetry Sub-Tabs -->
            <div class="telemetry-sub-tabs" style="display: flex; gap: 0.3rem; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; overflow-x: auto; white-space: nowrap;">
              <button type="button" class="btn btn-xs btn-primary btn-tele-tab" data-tele-tab="infra">Infrastructure & Systems</button>
              <button type="button" class="btn btn-xs btn-outline btn-tele-tab" data-tele-tab="clinical">Clinical Operations</button>
              <button type="button" class="btn btn-xs btn-outline btn-tele-tab" data-tele-tab="patients">Patient Care & Beds</button>
              <button type="button" class="btn btn-xs btn-outline btn-tele-tab" data-tele-tab="pharmacy">Pharmacy & Inventory</button>
              <button type="button" class="btn btn-xs btn-outline btn-tele-tab" data-tele-tab="financial">Financial Ledger</button>
              <button type="button" class="btn btn-xs btn-outline btn-tele-tab" data-tele-tab="gateways">System Gateways</button>
            </div>

            <!-- Telemetry Contents -->
            <div class="telemetry-content-area" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.8rem; font-size: 0.75rem;">
              <!-- Dynamic content goes here -->
            </div>
          </div>
        </div>

        <div class="kpi-row-grid">
          <div class="kpi-console-card">
            <div class="kpi-card-header"><span>Patients Today</span><div class="kpi-card-icon blue"><i class="lucide-users"></i></div></div>
            <div class="kpi-card-body">
              <div><span class="kpi-card-number">${patientsToday}</span><span class="kpi-card-trend up"><i class="lucide-trending-up"></i> 12%</span></div>
              <div class="kpi-sparkline-box"><svg class="sparkline-svg" viewBox="0 0 50 20"><path d="M 0 15 Q 10 5, 20 12 T 40 4 T 50 8" fill="none" stroke="#1976D2" stroke-width="2" /></svg></div>
            </div>
          </div>
          
          <div class="kpi-console-card">
            <div class="kpi-card-header"><span>Inpatients</span><div class="kpi-card-icon green"><i class="lucide-bed"></i></div></div>
            <div class="kpi-card-body">
              <div><span class="kpi-card-number">148</span><span class="kpi-card-trend neutral" style="font-size:0.65rem; color:#64748b;">Total Admitted</span></div>
              <div class="kpi-sparkline-box"><svg class="sparkline-svg" viewBox="0 0 50 20"><path d="M 0 10 L 10 10 L 20 6 L 30 14 L 40 4 L 50 10" fill="none" stroke="#00A86B" stroke-width="2" /></svg></div>
            </div>
          </div>

          <div class="kpi-console-card">
            <div class="kpi-card-header"><span>OPD Visits</span><div class="kpi-card-icon orange"><i class="lucide-activity"></i></div></div>
            <div class="kpi-card-body">
              <div><span class="kpi-card-number">213</span><span class="kpi-card-trend up"><i class="lucide-trending-up"></i> 8%</span></div>
              <div class="kpi-sparkline-box"><svg class="sparkline-svg" viewBox="0 0 50 20"><path d="M 0 18 Q 15 2, 25 15 T 50 5" fill="none" stroke="#FF9800" stroke-width="2" /></svg></div>
            </div>
          </div>

          <div class="kpi-console-card">
            <div class="kpi-card-header"><span>Revenue Today</span><div class="kpi-card-icon purple"><i class="lucide-dollar-sign"></i></div></div>
            <div class="kpi-card-body">
              <div><span class="kpi-card-number" style="font-size: 1.05rem; line-height: 1.6;">UGX ${revenueTodayVal.toLocaleString()}</span><span class="kpi-card-trend up"><i class="lucide-trending-up"></i> 15%</span></div>
              <div class="kpi-sparkline-box"><svg class="sparkline-svg" viewBox="0 0 50 20"><path d="M 0 15 Q 12 5, 28 12 T 50 2" fill="none" stroke="#7c3aed" stroke-width="2" /></svg></div>
            </div>
          </div>

          <div class="kpi-console-card">
            <div class="kpi-card-header"><span>Lab Tests Today</span><div class="kpi-card-icon teal"><i class="lucide-test-tube"></i></div></div>
            <div class="kpi-card-body">
              <div><span class="kpi-card-number">156</span><span class="kpi-card-trend neutral" style="font-size:0.65rem; color:#64748b;">Total Tests</span></div>
              <div class="kpi-sparkline-box"><svg class="sparkline-svg" viewBox="0 0 50 20"><path d="M 0 12 L 15 15 L 25 5 L 35 18 L 50 8" fill="none" stroke="#0d9488" stroke-width="2" /></svg></div>
            </div>
          </div>

          <div class="kpi-console-card">
            <div class="kpi-card-header"><span>Low Stock Items</span><div class="kpi-card-icon red"><i class="lucide-package-x"></i></div></div>
            <div class="kpi-card-body">
              <div><span class="kpi-card-number">${lowStockCount}</span><span class="kpi-card-trend down" style="color:var(--status-danger);">Attention</span></div>
              <div class="kpi-sparkline-box"><svg class="sparkline-svg" viewBox="0 0 50 20"><path d="M 0 5 L 15 15 L 25 15 L 35 5 L 50 18" fill="none" stroke="#EF5350" stroke-width="2" /></svg></div>
            </div>
          </div>
        </div>

        <!-- ROW 1: Charts & Real-time Alerts -->
        <div class="console-row-split">
          <!-- Revenue Overview Line Chart -->
          <div class="chart-card glass-card revenue-chart-box" id="rev-chart-card">
            <div class="card-console-header">
              <h3><i class="lucide-trending-up"></i> Revenue Overview</h3>
              <span class="badge badge-outline">This Month vs Last Month</span>
            </div>
            <div class="chart-container">
              <svg viewBox="0 0 350 140" class="forecast-svg" id="revenue-overview-svg" style="cursor: crosshair;">
                <line x1="15" y1="20" x2="330" y2="20" stroke="#f1f5f9" stroke-width="1.5" />
                <line x1="15" y1="60" x2="330" y2="60" stroke="#f1f5f9" stroke-width="1.5" />
                <line x1="15" y1="100" x2="330" y2="100" stroke="#f1f5f9" stroke-width="1.5" />
                <line x1="15" y1="120" x2="330" y2="120" stroke="#e2e8f0" stroke-width="2" />
                <polyline points="15,110 65,95 115,80 165,70 215,62 265,55 315,50" fill="none" stroke="#1976D2" stroke-width="2" />
                <polyline points="15,100 65,82 115,70 165,55 215,48 265,38 315,25" fill="none" stroke="#00A86B" stroke-width="3" />
                <circle cx="315" cy="25" r="4.5" fill="#00A86B" stroke="#ffffff" stroke-width="1.5" />
                <circle cx="315" cy="50" r="4.5" fill="#1976D2" stroke="#ffffff" stroke-width="1.5" />
                <text x="15" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 01</text>
                <text x="65" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 05</text>
                <text x="115" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 10</text>
                <text x="165" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 15</text>
                <text x="215" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 20</text>
                <text x="265" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 25</text>
                <text x="315" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 29</text>
              </svg>
            </div>
            <div class="chart-tooltip-box" id="rev-chart-tooltip">
              <strong>May 29, 2024</strong>
              <span><span class="tooltip-dot" style="background-color: var(--brand-green);"></span> This Month: <strong>UGX 17,120,000</strong></span><br/>
              <span><span class="tooltip-dot" style="background-color: var(--accent-blue);"></span> Last Month: <strong>UGX 13,980,000</strong></span>
            </div>
          </div>

          <!-- Hospital Performance Donut -->
          <div class="chart-card glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-pie-chart"></i> Hospital Performance</h3>
            </div>
            <div class="gauge-box-center" style="height: 110px;">
              <svg class="gauge-svg" viewBox="0 0 100 100" style="width: 90px; height: 90px;">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" stroke-width="12" />
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#00A86B" stroke-width="12" stroke-dasharray="87.96 163.36" stroke-dashoffset="0" />
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1976D2" stroke-width="12" stroke-dasharray="62.83 188.49" stroke-dashoffset="-87.96" />
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#FF9800" stroke-width="12" stroke-dasharray="50.26 201.06" stroke-dashoffset="-150.79" />
              </svg>
              <div class="gauge-text-overlay">
                <span class="donut-center-val" style="font-size: 1.05rem;">238.6M</span>
                <span class="donut-center-lbl" style="font-size: 0.55rem;">Total UGX</span>
              </div>
            </div>
            <div class="donut-legend-list">
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot opd"></span> OPD (Outpatients)</span><strong>35% (UGX 83.5M)</strong></div>
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot ipd"></span> IPD (Inpatients)</span><strong>25% (UGX 59.6M)</strong></div>
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot pharmacy"></span> Pharmacy</span><strong>20% (UGX 47.7M)</strong></div>
            </div>
          </div>

          <!-- Real-Time Alerts Summary -->
          <div class="chart-card glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-bell-ring"></i> Real-time Alerts</h3>
              <a href="#" class="card-console-link" style="color:var(--brand-green);">View All</a>
            </div>
            <div class="alerts-console-list" style="gap: 0.4rem;">
              \${dynamicAlerts.map(alert => \`
                <div class="alert-console-item \${alert.type}">
                  <i class="\${alert.icon} alert-c-icon"></i>
                  <div class="alert-c-content">
                    <span class="alert-c-title">\${alert.title}</span>
                    <span class="alert-c-desc">\${alert.desc}</span>
                  </div>
                  <span class="alert-time-badge" style="font-size: 0.65rem; color:#94a3b8;">\${alert.time}</span>
                </div>
              \`).join('')}
            </div>
          </div>
        </div>

        <!-- ROW 2: Department Overview, Bed Occupancy, Diagnoses, Staff Attendance -->
        <div class="console-row-four-split">
          
          <!-- Department Overview Table -->
          <div class="chart-card glass-card" style="padding: 1rem;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-table"></i> Department Overview</h3>
            </div>
            <table class="data-table" style="font-size: 0.75rem;">
              <thead>
                <tr>
                  <th style="padding: 0.4rem;">Department</th>
                  <th style="padding: 0.4rem; text-align:center;">On Duty</th>
                  <th style="padding: 0.4rem; text-align:center;">Total</th>
                  <th style="padding: 0.4rem; text-align:center;">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr><td style="padding: 0.35rem 0.4rem;">Doctors</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${docsRoster.length}</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${docsRoster.length + 13}</td><td style="padding: 0.35rem 0.4rem; text-align:center;"><span class="indicator-green"></span> Active</td></tr>
                <tr><td style="padding: 0.35rem 0.4rem;">Nurses</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${nursesRoster.length}</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${nursesRoster.length + 18}</td><td style="padding: 0.35rem 0.4rem; text-align:center;"><span class="indicator-green"></span> Active</td></tr>
                <tr><td style="padding: 0.35rem 0.4rem;">Pharmacy</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${pharmacistsRoster.length}</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${pharmacistsRoster.length + 4}</td><td style="padding: 0.35rem 0.4rem; text-align:center;"><span class="indicator-green"></span> Active</td></tr>
                <tr><td style="padding: 0.35rem 0.4rem;">Laboratory</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${labTechsRoster.length}</td><td style="padding: 0.35rem 0.4rem; text-align:center;">\${labTechsRoster.length + 5}</td><td style="padding: 0.35rem 0.4rem; text-align:center;"><span class="indicator-green"></span> Active</td></tr>
                <tr><td style="padding: 0.35rem 0.4rem;">Radiology</td><td style="padding: 0.35rem 0.4rem; text-align:center;">6</td><td style="padding: 0.35rem 0.4rem; text-align:center;">8</td><td style="padding: 0.35rem 0.4rem; text-align:center;"><span class="indicator-green"></span> Good</td></tr>
              </tbody>
            </table>
            <div style="text-align:right; margin-top:0.4rem;"><a href="#" style="font-size:0.75rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View All Departments &rarr;</a></div>
          </div>

          <!-- Bed Occupancy Gauge -->
          <div class="chart-card glass-card" style="padding: 1rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-bed"></i> Bed Occupancy</h3>
            </div>
            <div class="gauge-box-center" style="height: 90px; margin: 0.4rem 0;">
              <svg class="gauge-svg" viewBox="0 0 100 100" style="width: 75px; height: 75px;">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" stroke-width="12" />
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#00A86B" stroke-width="12" stroke-dasharray="180.96 251.32" stroke-dashoffset="0" />
              </svg>
              <div class="gauge-text-overlay">
                <span class="gauge-pct" style="font-size:1.1rem;">72%</span>
                <span class="gauge-lbl" style="font-size:0.55rem;">Occupied</span>
              </div>
            </div>
            <div class="donut-legend-list" style="font-size: 0.7rem; gap: 0.25rem;">
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot green"></span> Occupied Beds</span><strong>108</strong></div>
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot" style="background:#3b82f6;"></span> Available Beds</span><strong>42</strong></div>
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot" style="background:#cbd5e1;"></span> Total Beds</span><strong>150</strong></div>
            </div>
            <div style="text-align:center; margin-top:0.4rem; border-top:1px solid var(--border-color); padding-top:0.3rem;"><a href="#" style="font-size:0.7rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View Bed Management &rarr;</a></div>
          </div>

          <!-- Top 5 Diagnoses Table -->
          <div class="chart-card glass-card" style="padding: 1rem;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-bar-chart-2"></i> Top 5 Diagnoses</h3>
            </div>
            <table class="data-table" style="font-size: 0.75rem;">
              <tbody>
                <tr><td style="padding: 0.35rem 0.2rem; font-weight:600; width:20px; color:var(--text-muted);">1</td><td style="padding: 0.35rem 0.4rem;">Malaria</td><td style="padding: 0.35rem 0.4rem; text-align:right; font-weight:700;">312</td></tr>
                <tr><td style="padding: 0.35rem 0.2rem; font-weight:600; color:var(--text-muted);">2</td><td style="padding: 0.35rem 0.4rem;">Hypertension</td><td style="padding: 0.35rem 0.4rem; text-align:right; font-weight:700;">210</td></tr>
                <tr><td style="padding: 0.35rem 0.2rem; font-weight:600; color:var(--text-muted);">3</td><td style="padding: 0.35rem 0.4rem;">Typhoid Fever</td><td style="padding: 0.35rem 0.4rem; text-align:right; font-weight:700;">98</td></tr>
                <tr><td style="padding: 0.35rem 0.2rem; font-weight:600; color:var(--text-muted);">4</td><td style="padding: 0.35rem 0.4rem;">Respiratory Infection</td><td style="padding: 0.35rem 0.4rem; text-align:right; font-weight:700;">76</td></tr>
                <tr><td style="padding: 0.35rem 0.2rem; font-weight:600; color:var(--text-muted);">5</td><td style="padding: 0.35rem 0.4rem;">Diabetes Mellitus</td><td style="padding: 0.35rem 0.4rem; text-align:right; font-weight:700;">65</td></tr>
              </tbody>
            </table>
            <div style="text-align:right; margin-top:0.4rem;"><a href="#" style="font-size:0.75rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View Full Report &rarr;</a></div>
          </div>

          <!-- Staff Attendance Gauge -->
          <div class="chart-card glass-card" style="padding: 1rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-users"></i> Staff Attendance</h3>
            </div>
            <div class="gauge-box-center" style="height: 90px; margin: 0.4rem 0;">
              <svg class="gauge-svg" viewBox="0 0 100 100" style="width: 75px; height: 75px;">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" stroke-width="12" />
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#00A86B" stroke-width="12" stroke-dasharray="211.11 251.32" stroke-dashoffset="0" />
              </svg>
              <div class="gauge-text-overlay">
                <span class="gauge-pct" style="font-size:1.1rem;">84%</span>
                <span class="gauge-lbl" style="font-size:0.55rem;">Present</span>
              </div>
            </div>
            <div class="donut-legend-list" style="font-size: 0.7rem; gap: 0.25rem;">
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot green"></span> Present</span><strong>136</strong></div>
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot red"></span> Absent</span><strong>18</strong></div>
              <div class="donut-legend-item"><span class="lbl-dot-align"><span class="legend-dot orange"></span> Late</span><strong>11</strong></div>
            </div>
            <div style="text-align:center; margin-top:0.4rem; border-top:1px solid var(--border-color); padding-top:0.3rem;"><a href="#" style="font-size:0.7rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View Attendance Report &rarr;</a></div>
          </div>

        </div>

        <!-- ROW 3: GPS Attendance, Live Location, Today's Appointments, Financial Summary -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.2rem; width:100%;">
          
          <!-- GPS Attendance Overview -->
          <div class="chart-card glass-card" style="padding:1rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-map-pin"></i> GPS Attendance</h3>
            </div>
            <div class="attendance-overview-grid" style="margin: 0.5rem 0;">
              <div class="att-metric-box">
                <div class="att-metric-val" style="color:var(--status-normal);">118</div>
                <div class="att-metric-lbl">On Time</div>
              </div>
              <div class="att-metric-box">
                <div class="att-metric-val" style="color:var(--status-warning);">11</div>
                <div class="att-metric-lbl">Late</div>
              </div>
              <div class="att-metric-box">
                <div class="att-metric-val" style="color:var(--status-danger);">18</div>
                <div class="att-metric-lbl">Absent</div>
              </div>
              <div class="att-metric-box">
                <div class="att-metric-val" style="color:var(--status-info);">9</div>
                <div class="att-metric-lbl">On Break</div>
              </div>
            </div>
            <div style="text-align:center; margin-top:0.4rem; border-top:1px solid var(--border-color); padding-top:0.3rem;"><a href="#" style="font-size:0.7rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View Live Map &rarr;</a></div>
          </div>

          <!-- Live Staff Location Map -->
          <div class="chart-card glass-card" style="padding:1rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-navigation"></i> Live Staff Location</h3>
            </div>
            <div class="gps-map-container" style="height:90px; border-radius:6px; overflow:hidden; background:#0f172a; margin: 0.3rem 0; border:1px solid var(--border-color);">
              <svg viewBox="0 0 200 90" style="width:100%; height:100%;">
                <rect width="200" height="90" fill="#0b1329" />
                <path d="M 0 45 Q 100 35 200 45" stroke="#1e293b" stroke-width="4" fill="none" />
                <path d="M 100 0 L 100 90" stroke="#1e293b" stroke-width="3" fill="none" />
                
                <!-- Pin 1 -->
                <circle cx="60" cy="30" r="4" fill="#00A86B" />
                <circle cx="60" cy="30" r="8" fill="#00A86B" opacity="0.3" class="ping-pulse" />
                
                <!-- Pin 2 -->
                <circle cx="140" cy="60" r="4" fill="#3b82f6" />
                <circle cx="140" cy="60" r="8" fill="#3b82f6" opacity="0.3" class="ping-pulse" />

                <!-- Pin 3 -->
                <circle cx="110" cy="40" r="4" fill="#ef4444" />
                <circle cx="110" cy="40" r="8" fill="#ef4444" opacity="0.3" class="ping-pulse" />
              </svg>
            </div>
            <div style="text-align:center; margin-top:0.4rem; border-top:1px solid var(--border-color); padding-top:0.3rem;"><a href="#" style="font-size:0.7rem; text-decoration:none; color:var(--brand-green); font-weight:700;">Open Live Map &rarr;</a></div>
          </div>

          <!-- Today's Appointments -->
          <div class="chart-card glass-card" style="padding:1rem;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-calendar"></i> Today's Appointments</h3>
              <a href="#" style="font-size:0.7rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View Calendar</a>
            </div>
            <div class="app-schedule-list" style="gap: 0.3rem; max-height: 100px; overflow-y: auto;">
              \${appointmentsHtml}
            </div>
          </div>

          <!-- Financial Summary -->
          <div class="chart-card glass-card" style="padding:1rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div class="card-console-header" style="margin-bottom:0.4rem;">
              <h3><i class="lucide-wallet"></i> Financial Summary</h3>
              <a href="#" style="font-size:0.7rem; text-decoration:none; color:var(--brand-green); font-weight:700;">View Report</a>
            </div>
            <div class="financial-summary-panel" style="gap: 0.25rem;">
              <div class="financial-box" style="padding: 0.25rem 0.4rem;">
                <div class="fin-meta-info"><span class="fin-meta-lbl" style="font-size:0.55rem;">Total Income</span><span class="fin-meta-val" style="font-size:0.75rem;">UGX \${(totalIncome || 238600000).toLocaleString()}</span></div>
                <span style="font-size:0.65rem; color:var(--status-normal);">+18.5%</span>
              </div>
              <div class="financial-box" style="padding: 0.25rem 0.4rem;">
                <div class="fin-meta-info"><span class="fin-meta-lbl" style="font-size:0.55rem;">Total Expenses</span><span class="fin-meta-val" style="font-size:0.75rem;">UGX \${(totalExpenses || 128400000).toLocaleString()}</span></div>
                <span style="font-size:0.65rem; color:var(--status-normal);">+10.2%</span>
              </div>
              <div class="financial-box" style="padding: 0.25rem 0.4rem; background:rgba(9, 130, 62, 0.05); border-color:rgba(9, 130, 62, 0.15);">
                <div class="fin-meta-info"><span class="fin-meta-lbl" style="font-size:0.55rem; color:var(--brand-green); font-weight:700;">Net Profit</span><span class="fin-meta-val" style="font-size:0.75rem; color:var(--brand-green);">UGX \${(netProfit || 110200000).toLocaleString()}</span></div>
                <span style="font-size:0.65rem; color:var(--brand-green); font-weight:700;">+25.6%</span>
              </div>
            </div>
          </div>

        </div>

        <!-- ROW 4: Copyright Footer -->
        <footer style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; color: var(--text-muted);">
          <span>&copy; 2024 HaggardTech Engineering Solutions Ltd. All rights reserved.</span>
          <span style="font-weight: 600;">SmartCare EHOS v1.0.0 Enterprise</span>
        </footer>

      </div>
    `;

    // Tooltip listeners
    const revCard = container.querySelector('#rev-chart-card');
    const revSvg = container.querySelector('#revenue-overview-svg');
    const tooltip = container.querySelector('#rev-chart-tooltip');
    if (revCard && revSvg && tooltip) {
      revSvg.addEventListener('mousemove', (e) => {
        const rect = revSvg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const columnWidth = rect.width / 7;
        const colIndex = Math.min(6, Math.max(0, Math.floor(x / columnWidth)));
        const datesList = ['May 01', 'May 05', 'May 10', 'May 15', 'May 20', 'May 25', 'May 29'];
        const thisMonthVal = [10.2, 11.5, 12.1, 13.8, 14.9, 15.6, 17.12];
        const lastMonthVal = [9.4, 9.8, 10.4, 11.2, 11.9, 12.5, 13.98];

        tooltip.querySelector('strong').innerText = `${datesList[colIndex]}, 2024`;
        tooltip.querySelectorAll('strong')[1].innerText = `UGX ${(thisMonthVal[colIndex] * 1000000).toLocaleString()}`;
        tooltip.querySelectorAll('strong')[2].innerText = `UGX ${(lastMonthVal[colIndex] * 1000000).toLocaleString()}`;

        const cardRect = revCard.getBoundingClientRect();
        tooltip.style.left = `${e.clientX - cardRect.left + 15}px`;
        tooltip.style.top = `${e.clientY - cardRect.top - 65}px`;
        tooltip.style.opacity = '1';
      });
      revSvg.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });
    }

    // Advanced Telemetry Panel logic
    const teleBtn = container.querySelector('#btn-toggle-telemetry');
    const telePanel = container.querySelector('#telemetry-panel');
    const teleContent = container.querySelector('.telemetry-content-area');
    
    const telemetryData = {
      infra: [
        { label: 'Server Status', val: 'Active / Online', color: 'green' },
        { label: 'Database Status', val: 'Connected', color: 'green' },
        { label: 'Cloud Status', val: 'Stable (Replica Sync)', color: 'green' },
        { label: 'Internet Status', val: 'Primary Fiber Online', color: 'green' },
        { label: 'API Status', val: '99.99% Success Rate', color: 'green' },
        { label: 'Backup Status', val: 'Sync Successful', color: 'green' },
        { label: 'Cybersecurity Status', val: 'Zero Threats Detected', color: 'green' },
        { label: 'AI Status', val: 'Inference Engine Active', color: 'green' },
        { label: 'CPU Usage', val: '12%', color: 'blue' },
        { label: 'Memory Usage', val: '26%', color: 'blue' },
        { label: 'Disk Usage', val: '45% (SaaS Pool)', color: 'blue' },
        { label: 'Bandwidth Usage', val: '4.2 Gbps', color: 'blue' },
        { label: 'System Uptime', val: '99.98% (Online)', color: 'green' },
        { label: 'Current Version', val: 'v1.0.0 Enterprise', color: 'indigo' },
        { label: 'License Status', val: 'Active (Lifetime)', color: 'indigo' },
        { label: 'Subscription Status', val: 'Enterprise Active', color: 'indigo' }
      ],
      clinical: [
        { label: 'Active Doctors', val: '45 On Roster Scope', color: 'blue' },
        { label: 'Doctors Online', val: '32 Active Now', color: 'green' },
        { label: 'Doctors Offline', val: '13 On Break', color: 'red' },
        { label: 'Active Nurses', val: '85 On Roster Scope', color: 'blue' },
        { label: 'Nurses Online', val: '67 Active Now', color: 'green' },
        { label: 'Laboratory Technicians', val: '15 Active Now', color: 'blue' },
        { label: 'Pharmacists', val: '12 Active Now', color: 'blue' },
        { label: 'Receptionists', val: '8 Active Now', color: 'blue' },
        { label: 'Cashiers', val: '5 Active Now', color: 'blue' },
        { label: 'HR Staff', val: '3 Active Now', color: 'blue' },
        { label: 'Accountants', val: '2 Active Now', color: 'blue' },
        { label: 'System Administrators', val: '3 Active Now', color: 'blue' },
        { label: 'Total Employees', val: '165 Roster Files', color: 'blue' },
        { label: 'GPS Attendance Status', val: 'Online (Geofence)', color: 'green' },
        { label: 'Face Recognition Status', val: 'Online (Camera Check)', color: 'green' },
        { label: 'Fingerprint Attendance Status', val: 'Online (Biometric)', color: 'green' },
        { label: 'RFID Attendance Status', val: 'Online (Badges)', color: 'green' }
      ],
      patients: [
        { label: 'Total Hospitals', val: '1 Main HQ Node', color: 'indigo' },
        { label: 'Total Clinics', val: '3 Satellites', color: 'indigo' },
        { label: 'Total Branches', val: '4 Nodes Active', color: 'indigo' },
        { label: 'Total Patients', val: '8,244 Records Pool', color: 'indigo' },
        { label: 'Patients Today', val: '286 Registered', color: 'blue' },
        { label: 'Today\'s New Patients', val: '48 Registered', color: 'blue' },
        { label: 'Appointments Today', val: '152 Mapped', color: 'blue' },
        { label: 'Completed Appointments', val: '110 Checked Out', color: 'green' },
        { label: 'Pending Appointments', val: '38 In Waiting', color: 'orange' },
        { label: 'Cancelled Appointments', val: '4 Refunded', color: 'red' },
        { label: 'Emergency Cases', val: '8 Active Cases', color: 'red' },
        { label: 'Admissions Today', val: '14 IPD Inbounds', color: 'blue' },
        { label: 'Discharges Today', val: '12 Cleared Out', color: 'green' },
        { label: 'Bed Occupancy', val: '72% Capacity', color: 'orange' },
        { label: 'Available Beds', val: '42 Beds Available', color: 'green' },
        { label: 'Occupied Beds', val: '108 Beds Occupied', color: 'orange' },
        { label: 'ICU Beds', val: '4 / 10 Free', color: 'red' },
        { label: 'Operating Theatre Usage', val: '2 / 3 Active slots', color: 'orange' }
      ],
      pharmacy: [
        { label: 'Laboratory Tests Today', val: '156 Inbounds', color: 'blue' },
        { label: 'Pending Laboratory Tests', val: '22 Queued', color: 'orange' },
        { label: 'Completed Laboratory Tests', val: '134 Released', color: 'green' },
        { label: 'Rejected Samples', val: '2 samples flagged', color: 'red' },
        { label: 'Radiology Exams', val: '38 completed studies', color: 'blue' },
        { label: 'Pharmacy Prescriptions', val: '94 logged today', color: 'blue' },
        { label: 'Dispensed Medicines', val: '85 orders completed', color: 'green' },
        { label: 'Drug Stock Value', val: 'UGX 84,200,000', color: 'indigo' },
        { label: 'Low Stock Medicines', val: '23 critical items', color: 'red' },
        { label: 'Expired Medicines', val: '0 items flagged', color: 'green' },
        { label: 'Medicines Expiring Soon', val: '14 items flagged', color: 'orange' },
        { label: 'Medical Equipment', val: '120 active machines', color: 'blue' },
        { label: 'Equipment Online', val: '114 units online', color: 'green' },
        { label: 'Equipment Under Maintenance', val: '6 units offline', color: 'red' },
        { label: 'Ambulances Available', val: '3 units ready', color: 'green' },
        { label: 'Ambulances Busy', val: '2 units dispatched', color: 'orange' },
        { label: 'Live Ambulance GPS', val: 'Active Trackers (2)', color: 'green' }
      ],
      financial: [
        { label: 'Revenue Today', val: 'UGX 8,560,000', color: 'green' },
        { label: 'Revenue This Week', val: 'UGX 54,200,000', color: 'green' },
        { label: 'Revenue This Month', val: 'UGX 238,600,000', color: 'green' },
        { label: 'Revenue This Year', val: 'UGX 2,840,000,000', color: 'green' },
        { label: 'Expenses Today', val: 'UGX 4,800,000', color: 'red' },
        { label: 'Profit Today', val: 'UGX 3,760,000', color: 'green' },
        { label: 'Outstanding Bills', val: 'UGX 12,400,000', color: 'orange' },
        { label: 'Insurance Claims', val: '24 submitted today', color: 'blue' },
        { label: 'Insurance Approvals', val: '21 claims verified', color: 'green' },
        { label: 'Insurance Rejections', val: '3 claims flagged', color: 'red' },
        { label: 'Cash Payments', val: '152 processed today', color: 'blue' },
        { label: 'Bank Payments', val: '42 transfers verified', color: 'blue' },
        { label: 'Mobile Money Payments', val: '92 transfers received', color: 'blue' },
        { label: 'Pending Payments', val: '12 awaiting settlement', color: 'orange' },
        { label: 'Inventory Value', val: 'UGX 124,600,000', color: 'indigo' },
        { label: 'Purchase Orders', val: '6 pending orders', color: 'orange' },
        { label: 'Suppliers', val: '12 active vendors', color: 'indigo' }
      ],
      gateways: [
        { label: 'SMS Gateway', val: 'Online (SMPP Active)', color: 'green' },
        { label: 'Email Gateway', val: 'Online (SMTP Active)', color: 'green' },
        { label: 'WhatsApp Gateway', val: 'Online (API Stable)', color: 'green' },
        { label: 'Storage Usage', val: '45 GB / 100 GB (45%)', color: 'blue' },
        { label: 'API gateway latency', val: '48ms Average response', color: 'green' },
        { label: 'Notification Status', val: 'Stable (99.9% sent)', color: 'green' },
        { label: 'System Health', val: '99.98% (Healthy)', color: 'green' },
        { label: 'System Uptime', val: '344 Days continuous', color: 'green' }
      ]
    };

    const drawTelemetryTab = (tabName) => {
      const items = telemetryData[tabName] || [];
      teleContent.innerHTML = items.map(item => `
        <div style="background: rgba(255, 255, 255, 0.4); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.5rem; display: flex; flex-direction: column; gap: 0.15rem;">
          <span style="font-size: 0.6rem; text-transform: uppercase; color: var(--text-muted); font-weight: 600; text-overflow: ellipsis; white-space: nowrap; overflow: hidden;" title="\${item.label}">\${item.label}</span>
          <span style="font-size: 0.85rem; font-weight: 700; color: \${item.color === 'green' ? 'var(--brand-green)' : item.color === 'red' ? 'var(--status-danger)' : item.color === 'orange' ? 'var(--status-warning)' : 'var(--brand-blue)'};">\${item.val}</span>
        </div>
      `).join('');
    };

    if (teleBtn && telePanel) {
      teleBtn.addEventListener('click', () => {
        const isHidden = telePanel.classList.contains('hidden');
        if (isHidden) {
          telePanel.classList.remove('hidden');
          teleBtn.innerHTML = '<i class="lucide-chevron-up"></i> Collapse Advanced Enterprise Telemetry Console';
          drawTelemetryTab('infra');
        } else {
          telePanel.classList.add('hidden');
          teleBtn.innerHTML = '<i class="lucide-cpu"></i> Expand Advanced Enterprise Telemetry Console (90+ Real-Time Metrics)';
        }
      });
    }

    container.querySelectorAll('.btn-tele-tab').forEach(tabBtn => {
      tabBtn.addEventListener('click', (e) => {
        e.preventDefault();
        container.querySelectorAll('.btn-tele-tab').forEach(b => {
          b.classList.remove('btn-primary');
          b.classList.add('btn-outline');
        });
        tabBtn.classList.remove('btn-outline');
        tabBtn.classList.add('btn-primary');
        drawTelemetryTab(tabBtn.getAttribute('data-tele-tab'));
      });
    });
  } 
  
  // -------------------------------------------------------------
  // RENDER ADMIN SUB-NAVIGATION AND ACTIVE SUB-VIEW CONTENT
  // -------------------------------------------------------------
  
  // Render sub-navigation bar at the top of the container
  const subNavHtml = `
    <div class="dashboard-sub-nav" style="display: flex; gap: 0.4rem; overflow-x: auto; padding-bottom: 0.6rem; margin-bottom: 1.2rem; border-bottom: 1px solid var(--border-color); width: 100%; white-space: nowrap;">
      <button class="btn btn-xs ${activeView === 'admin' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin"><i class="lucide-layout-dashboard" style="font-size:0.75rem;"></i> Dashboard</button>
      <button class="btn btn-xs ${activeView === 'admin-map' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-map"><i class="lucide-map" style="font-size:0.75rem;"></i> Live Map</button>
      <button class="btn btn-xs ${activeView === 'admin-attendance' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-attendance"><i class="lucide-users" style="font-size:0.75rem;"></i> Attendance</button>
      <button class="btn btn-xs ${activeView === 'admin-cctv' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-cctv"><i class="lucide-video" style="font-size:0.75rem;"></i> CCTV Monitor Pro</button>
      <button class="btn btn-xs ${activeView === 'admin-accounting' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-accounting"><i class="lucide-wallet" style="font-size:0.75rem;"></i> Accounting Pro</button>
      <button class="btn btn-xs ${activeView === 'admin-procurement' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-procurement"><i class="lucide-shopping-cart" style="font-size:0.75rem;"></i> Procurement Pro</button>
      <button class="btn btn-xs ${activeView === 'admin-notifications' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-notifications"><i class="lucide-message-square" style="font-size:0.75rem;"></i> Gateway Logs Pro</button>
      <button class="btn btn-xs ${activeView === 'admin-patient-portal' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-patient-portal"><i class="lucide-square-user" style="font-size:0.75rem;"></i> Patient Portal Pro</button>
      <button class="btn btn-xs ${activeView === 'admin-charts' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-charts"><i class="lucide-bar-chart-3" style="font-size:0.75rem;"></i> Charts</button>
      <button class="btn btn-xs ${activeView === 'admin-ai' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-ai"><i class="lucide-brain" style="font-size:0.75rem;"></i> AI Center</button>
      <button class="btn btn-xs ${activeView === 'admin-alerts' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-alerts"><i class="lucide-bell-ring" style="font-size:0.75rem;"></i> Alerts</button>
      <button class="btn btn-xs ${activeView === 'admin-hospitals' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-hospitals"><i class="lucide-building-2" style="font-size:0.75rem;"></i> Hospitals</button>
      <button class="btn btn-xs ${activeView === 'admin-users' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-users"><i class="lucide-shield-check" style="font-size:0.75rem;"></i> IAM Users</button>
      <button class="btn btn-xs ${activeView === 'admin-system' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-system"><i class="lucide-settings" style="font-size:0.75rem;"></i> Settings</button>
      <button class="btn btn-xs ${activeView === 'admin-reports' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-reports"><i class="lucide-file-text" style="font-size:0.75rem;"></i> Report Center</button>
      <button class="btn btn-xs ${activeView === 'admin-permissions' ? 'btn-primary' : 'btn-outline'}" data-admin-view="admin-permissions" style="border-color:var(--brand-green); color:${activeView === 'admin-permissions' ? '#fff' : 'var(--brand-green)'};"><i class="lucide-key-round" style="font-size:0.75rem;"></i> Permissions Manager</button>
    </div>
  `;

  if (activeView === 'admin-map') {
    // -------------------------------------------------------------
    // 2. LIVE MAP TRACKER
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up">
        <div class="main-column" style="grid-column: span 2;">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-map"></i> Active Fleet & Clinicians Tracker</h3>
              <span class="badge badge-ai">GPS Real-Time Map</span>
            </div>
            
            <div class="gps-map-container" style="height:380px; aspect-ratio: auto; margin-top: 1rem;">
              <svg viewBox="0 0 300 150" style="width:100%; height:100%; border-radius:10px;">
                <rect width="300" height="150" fill="#0b1329" rx="10" />
                <path d="M 0 75 Q 150 40 300 75" stroke="#1e293b" stroke-width="4" fill="none" />
                <path d="M 150 0 L 150 150" stroke="#1e293b" stroke-width="3" fill="none" />
                <path d="M 50 30 Q 150 90 250 30" stroke="#1f2937" stroke-width="2" fill="none" />
                
                <!-- Hospital HQ Center (Kampala Main) -->
                <circle cx="150" cy="75" r="10" fill="#00A86B" opacity="0.3" class="hospital-pulse" />
                <circle cx="150" cy="75" r="5" fill="#00A86B" />
                <text x="162" y="78" fill="#FFFFFF" font-size="7" font-weight="700">HQ Kampala Main</text>
                <circle cx="150" cy="75" r="3" fill="#FFFFFF" />

                <!-- Entebbe Branch Node -->
                <circle cx="70" cy="45" r="4" fill="#3b82f6" /><text x="78" y="48" fill="#94A3B8" font-size="6">Entebbe Clinic (Online)</text>
                
                <!-- Gulu Smart Center -->
                <circle cx="210" cy="35" r="4" fill="#3b82f6" /><text x="218" y="38" fill="#94A3B8" font-size="6">Gulu Node (Online)</text>

                <!-- Mbarara Branch -->
                <circle cx="120" cy="115" r="4" fill="#3b82f6" /><text x="128" y="118" fill="#94A3B8" font-size="6">Mbarara Node (Online)</text>

                <!-- Ambulance Units Coordinate -->
                <circle cx="110" cy="65" r="7" fill="#EF5350" opacity="0.4" class="ping-pulse" />
                <circle cx="110" cy="65" r="3" fill="#EF5350" />
                <text x="100" y="58" fill="#FFFFFF" font-size="6" font-weight="700">AMB-02 (En Route)</text>

                <circle cx="180" cy="95" r="7" fill="#EF5350" opacity="0.4" class="ping-pulse" />
                <circle cx="180" cy="95" r="3" fill="#EF5350" />
                <text x="175" y="88" fill="#FFFFFF" font-size="6" font-weight="700">AMB-01 (Idle)</text>

                <!-- On duty doctors coordinates -->
                <circle cx="130" cy="50" r="3" fill="#a78bfa" />
                <text x="136" y="52" fill="#a78bfa" font-size="5">Dr. Jane (HQ)</text>

                <circle cx="85" cy="55" r="3" fill="#a78bfa" />
                <text x="91" y="57" fill="#a78bfa" font-size="5">Dr. David (Entebbe)</text>
                
                <!-- Emergency Call ping -->
                <circle cx="95" cy="90" r="9" fill="#f59e0b" opacity="0.3" class="ping-pulse" />
                <polygon points="95,85 99,93 91,93" fill="#f59e0b" />
                <text x="80" y="102" fill="#f59e0b" font-size="5" font-weight="700">EMERGENCY: Kololo</text>
              </svg>
            </div>
          </div>
        </div>

        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-navigation"></i> Geofence Roster</h3>
            </div>
            <div class="app-schedule-list mt-3">
              <div class="app-schedule-item">
                <span class="app-time-tag">07:45 AM</span>
                <div class="app-client-info" style="margin-left:0.5rem;">
                  <strong>Dr. Jane Namubiru</strong>
                  <span>Kampala HQ (0.3476, 32.5825)</span>
                </div>
                <span class="badge badge-status paid" style="font-size:0.6rem;">IN BOUNDS</span>
              </div>
              <div class="app-schedule-item">
                <span class="app-time-tag">08:02 AM</span>
                <div class="app-client-info" style="margin-left:0.5rem;">
                  <strong>Dr. David Mukasa</strong>
                  <span>Entebbe Smart (0.0476, 32.4825)</span>
                </div>
                <span class="badge badge-status paid" style="font-size:0.6rem;">IN BOUNDS</span>
              </div>
              <div class="app-schedule-item">
                <span class="app-time-tag">08:15 AM</span>
                <div class="app-client-info" style="margin-left:0.5rem;">
                  <strong>AMB-02 Unit</strong>
                  <span>GPS Tracking (0.3245, 32.5642)</span>
                </div>
                <span class="badge badge-status waiting-for-doctor" style="font-size:0.6rem; background:rgba(245,158,11,0.1); color:#f59e0b;">DISPATCHED</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  } 
  
  else if (activeView === 'admin-attendance') {
    // Initialize attendance log list if not present
    const defaultLogs = [
      { empId: 'EMP-001', name: 'Dr. Sarah Nabatanzi', method: 'Face Recognition', coords: '0.3476, 32.5825 (HQ)', time: '07:30 AM', status: 'On Time' },
      { empId: 'EMP-002', name: 'Ronald Kasule', method: 'Fingerprint Biometric', coords: '0.3476, 32.5825 (HQ)', time: '08:15 AM', status: 'Late' },
      { empId: 'EMP-005', name: 'Nurse Allen Nakintu', method: 'RFID Badging', coords: 'Out of bounds check', time: '-', status: 'Absent' },
      { empId: 'EMP-004', name: 'Patience Kemigisha', method: 'Face Recognition', coords: '0.3476, 32.5825 (HQ)', time: '07:45 AM', status: 'On Time' }
    ];
    if (!localStorage.getItem('ehos_attendance_logs')) {
      localStorage.setItem('ehos_attendance_logs', JSON.stringify(defaultLogs));
    }
    const attendanceLogs = JSON.parse(localStorage.getItem('ehos_attendance_logs'));
    const staffList = db.get('employees', []);

    // Compute dynamic metrics
    const onTimeCount = attendanceLogs.filter(l => l.status === 'On Time').length;
    const lateCount = attendanceLogs.filter(l => l.status === 'Late').length;
    const absentCount = attendanceLogs.filter(l => l.status === 'Absent').length;

    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up" style="grid-template-columns: 2.2fr 1.8fr; gap: 1.5rem;">
        
        <!-- Main Column: Interactive Simulator & Logs -->
        <div class="main-column" style="display: flex; flex-direction: column; gap: 1.5rem;">
          
          <!-- GPS Geofence Biometric Check-In Panel -->
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-navigation"></i> Staff GPS Geofence Biometric Sign-In Simulator</h3>
              <span class="badge badge-indigo">HSP-001 Geofence: 100m Radius</span>
            </div>
            <p class="card-desc">Simulates the mobile checkout check-in mechanics. staff retrieve location coordinate feeds and scan face recognition structures before system clock-in.</p>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 1.2rem; font-size: 0.8rem;">
              
              <!-- Left Side: Interactive Steps -->
              <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); padding: 1.2rem; border-radius: 8px; display: flex; flex-direction: column; gap: 1rem;">
                <div class="form-group">
                  <label style="font-weight:700; color:#fff;">1. Select Active Employee Profile</label>
                  <select id="select-clock-in-staff" class="form-control" style="width: 100%; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.4rem; border-radius: 4px; margin-top: 0.3rem;">
                    ${staffList.map(s => `<option value="${s.id}">${s.name} (${s.id} - ${s.role})</option>`).join('')}
                  </select>
                </div>

                <div>
                  <button class="btn btn-sm btn-outline w-full" id="btn-scan-gps" style="text-align: left; display: flex; align-items: center; gap: 0.5rem; justify-content: center;">
                    <i class="lucide-radar"></i> Retreive & Verify GPS Coordinates
                  </button>
                  <div id="gps-status-display" style="font-size: 0.7rem; margin-top: 0.3rem; font-family: monospace; color: var(--text-muted);">
                    Waiting to query mobile satellite beacons...
                  </div>
                  
                  <!-- Animated Satellite Radar -->
                  <div id="gps-radar-animation" style="display:none; text-align:center; padding: 0.5rem; background:rgba(0,168,107,0.05); border: 1px dashed var(--brand-green); margin-top:0.4rem; border-radius:4px;">
                    <i class="lucide-radar animate-ping" style="color:var(--brand-green); font-size:1rem; vertical-align:middle; margin-right:0.4rem;"></i>
                    <span style="font-size:0.75rem; color:var(--brand-green); font-weight:600;">Reading satellite orbital beacons...</span>
                  </div>
                </div>

                <div>
                  <button class="btn btn-sm btn-outline w-full" id="btn-scan-face" style="text-align: left; display: flex; align-items: center; gap: 0.5rem; justify-content: center;">
                    <i class="lucide-camera"></i> Scan Biometric Face ID
                  </button>
                  <div id="face-status-display" style="font-size: 0.7rem; margin-top: 0.3rem; font-family: monospace; color: var(--text-muted);">
                    Waiting to initialize camera feed...
                  </div>
                  
                  <!-- Face scan camera viewport simulation -->
                  <div id="face-scanner-box" style="display:none; position:relative; width:100%; height:100px; border-radius:6px; background:#040d16; border:1px solid rgba(255,255,255,0.1); overflow:hidden; margin-top:0.4rem; text-align:center;">
                    <i class="lucide-camera" style="font-size:1.8rem; color:rgba(255,255,255,0.15); margin-top:30px;"></i>
                    <div class="scanner-laser-bar" style="position:absolute; width:100%; height:2px; background:var(--brand-green); top:0; box-shadow:0 0 8px var(--brand-green); animation: laserScan 1.5s infinite;"></div>
                    <div style="position:absolute; bottom:5px; left:0; right:0; font-size:0.6rem; color:#64748b;">LIVE CAMERA SCANNER ACTIVE</div>
                  </div>
                </div>

                <button class="btn btn-sm btn-primary w-full" id="btn-clock-in-submit" disabled style="margin-top: 0.5rem; font-weight: 700;">
                  <i class="lucide-log-in"></i> Complete Biometric Clock-In
                </button>
              </div>

              <!-- Right Side: How GPS Geofencing Works explanation -->
              <div style="display: flex; flex-direction: column; gap: 0.8rem; border-left: 1px solid var(--border-color); padding-left: 1.5rem; line-height: 1.5; color: var(--text-muted);">
                <h4 style="color:#fff; margin:0;"><i class="lucide-help-circle"></i> How does GPS Geofencing work?</h4>
                <p>1. **GPS Fetching**: The SmartCare staff application fetches the mobile phone's GPS API coordinate readings dynamically upon arriving at the clinic.</p>
                <p>2. **Geofence Matching**: The software calculates the distance from the device's coordinates to the Hospital core node (HSP-001 latitude <code>0.3476</code>, longitude <code>32.5825</code>).</p>
                <p>3. **Biometric Validation**: If the staff coordinates fall within the safe **100-meter radius**, the app unlocks camera diagnostics for Face ID check-in parameters.</p>
                <div style="background: rgba(9, 130, 62, 0.05); border: 1px solid rgba(9, 130, 62, 0.15); border-radius: 6px; padding: 0.6rem; font-size: 0.75rem; color: var(--brand-green);">
                  <i class="lucide-shield-check" style="vertical-align:middle; margin-right:0.3rem;"></i> Secure check-ins prevent buddy-punching and maintain high audit standards.
                </div>
              </div>

            </div>
          </div>

          <!-- Attendance Logs Table Card -->
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-users"></i> Staff Attendance Log Registry</h3>
              <span class="badge badge-outline">Live Check-ins</span>
            </div>
            
            <div class="console-row-four-split mt-3" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.8rem; text-align: center;">
              <div class="att-metric-box" style="background: rgba(9, 130, 62, 0.05); border: 1px solid rgba(9, 130, 62, 0.15); padding: 0.5rem; border-radius: 4px;"><span class="att-metric-val" style="color: var(--brand-green); font-size: 1.3rem; font-weight: 700;">${onTimeCount}</span><span class="att-metric-lbl" style="display:block; font-size: 0.65rem; color: var(--text-muted);">On Time</span></div>
              <div class="att-metric-box" style="background: rgba(255, 167, 38, 0.05); border: 1px solid rgba(255, 167, 38, 0.15); padding: 0.5rem; border-radius: 4px;"><span class="att-metric-val" style="color: var(--status-warning); font-size: 1.3rem; font-weight: 700;">${lateCount}</span><span class="att-metric-lbl" style="display:block; font-size: 0.65rem; color: var(--text-muted);">Late</span></div>
              <div class="att-metric-box" style="background: rgba(239, 83, 80, 0.05); border: 1px solid rgba(239, 83, 80, 0.15); padding: 0.5rem; border-radius: 4px;"><span class="att-metric-val" style="color: var(--status-danger); font-size: 1.3rem; font-weight: 700;">${absentCount}</span><span class="att-metric-lbl" style="display:block; font-size: 0.65rem; color: var(--text-muted);">Absent</span></div>
              <div class="att-metric-box" style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px;"><span class="att-metric-val" style="color: var(--brand-blue); font-size: 1.3rem; font-weight: 700;">0</span><span class="att-metric-lbl" style="display:block; font-size: 0.65rem; color: var(--text-muted);">On Break</span></div>
            </div>

            <div class="table-container mt-3">
              <table class="data-table" style="font-size: 0.8rem;">
                <thead>
                  <tr>
                    <th>Emp ID</th>
                    <th>Staff Name</th>
                    <th>Validation Method</th>
                    <th>GPS Coordinates</th>
                    <th>Clock-In</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${attendanceLogs.map(l => `
                    <tr>
                      <td><strong>${l.empId}</strong></td>
                      <td style="font-weight:700;">${l.name}</td>
                      <td>${l.method}</td>
                      <td><span style="font-family:monospace; font-size:0.75rem;">${l.coords}</span></td>
                      <td>${l.time}</td>
                      <td>
                        <span class="badge ${l.status === 'On Time' ? 'badge-success' : l.status === 'Late' ? 'badge-warning' : 'badge-danger'}" style="font-size:0.65rem;">
                          ${l.status}
                        </span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Sidebar: Attendance Calendar Grid -->
        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-calendar-days"></i> Attendance Calendar</h3>
            </div>
            <div style="font-size: 0.8rem; font-weight:700; color:var(--text-main); margin-top:0.8rem; text-align:center;">June 2026</div>
            <div class="calendar-grid" style="display:grid; grid-template-columns: repeat(7, 1fr); gap: 0.3rem; margin-top:0.6rem; text-align:center; font-size:0.75rem;">
              <!-- Days Header -->
              <div style="color:var(--text-muted); font-weight:700;">S</div>
              <div style="color:var(--text-muted); font-weight:700;">M</div>
              <div style="color:var(--text-muted); font-weight:700;">T</div>
              <div style="color:var(--text-muted); font-weight:700;">W</div>
              <div style="color:var(--text-muted); font-weight:700;">T</div>
              <div style="color:var(--text-muted); font-weight:700;">F</div>
              <div style="color:var(--text-muted); font-weight:700;">S</div>
              <!-- Empty slots -->
              <div></div><div></div>
              <!-- Calendar days -->
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">1</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">2</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">3</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">4</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">5</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">6</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">7</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">8</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">9</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">10</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">11</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">12</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">13</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">14</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">15</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">16</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">17</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">18</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">19</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">20</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">21</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">22</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">23</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">24</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">25</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">26</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">27</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">28</div>
              <div style="padding:0.25rem; border-radius:4px; border: 1.5px solid var(--brand-blue); color:var(--text-main); font-weight:700;">29</div>
              <div style="padding:0.25rem; border-radius:4px; background:var(--status-normal-bg); color:var(--status-normal); font-weight:700;">30</div>
            </div>
            <div style="margin-top:0.8rem; font-size:0.7rem; color:var(--text-muted); line-height:1.3;">
              <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--status-normal); margin-right:0.3rem;"></span> High Attendance Day (&gt;90%)<br/>
              <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--status-warning); margin-right:0.3rem;"></span> Moderate Attendance Day (75%-90%)<br/>
              <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--status-danger); margin-right:0.3rem;"></span> Low Attendance Day (&lt;75%)
            </div>
          </div>
        </div>
      </div>
    `;
  } 
  
  else if (activeView === 'admin-charts') {
    container.innerHTML = `
      ${subNavHtml}
      <div class="console-row-split animate-slide-up" style="grid-template-columns: 1fr 1fr;">
        <!-- Chart 1: Profit and Loss Trends -->
        <div class="glass-card">
          <div class="card-console-header">
            <h3><i class="lucide-trending-up"></i> Profit & Loss Statement (This Month)</h3>
          </div>
          <div class="chart-container" style="padding: 1rem 0;">
            <svg viewBox="0 0 350 140" style="width: 100%; height: auto;">
              <!-- Grid lines -->
              <line x1="20" y1="20" x2="330" y2="20" stroke="#f1f5f9" stroke-width="1" />
              <line x1="20" y1="60" x2="330" y2="60" stroke="#f1f5f9" stroke-width="1" />
              <line x1="20" y1="100" x2="330" y2="100" stroke="#cccccc" stroke-width="1" />
              <!-- Revenue Line -->
              <polyline points="20,110 70,90 120,80 170,72 220,62 270,55 320,40" fill="none" stroke="#00A86B" stroke-width="2" />
              <!-- Expenses Line -->
              <polyline points="20,115 70,105 120,95 170,88 220,85 270,82 320,78" fill="none" stroke="#ef4444" stroke-width="2" />
              <!-- Profit Line -->
              <polyline points="20,120 70,115 120,110 170,104 220,98 270,90 320,82" fill="none" stroke="#3b82f6" stroke-width="2.5" />
              
              <!-- Dots -->
              <circle cx="320" cy="40" r="3" fill="#00A86B" />
              <circle cx="320" cy="78" r="3" fill="#ef4444" />
              <circle cx="320" cy="82" r="3" fill="#3b82f6" />
              
              <text x="20" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 01</text>
              <text x="170" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 15</text>
              <text x="320" y="132" fill="#94A3B8" font-size="6" font-weight="600">May 29</text>
            </svg>
            <div class="chart-legend" style="margin-top:0.4rem; font-size:0.75rem;">
              <span class="legend-item"><span style="display:inline-block; width:10px; height:3px; background:#00A86B; margin-right:3px;"></span> Income (238.6M)</span>
              <span class="legend-item"><span style="display:inline-block; width:10px; height:3px; background:#ef4444; margin-right:3px;"></span> Expenses (128.4M)</span>
              <span class="legend-item"><span style="display:inline-block; width:10px; height:3px; background:#3b82f6; margin-right:3px;"></span> Net Profit (110.2M)</span>
            </div>
          </div>
        </div>

        <!-- Chart 2: Pharmacy Sales & Consumption -->
        <div class="glass-card">
          <div class="card-console-header">
            <h3><i class="lucide-pill"></i> Drug Sales & Inventory Velocity</h3>
          </div>
          <div class="chart-container" style="padding: 1rem 0;">
            <svg viewBox="0 0 350 140" style="width: 100%; height: auto;">
              <text x="10" y="25" fill="var(--text-main)" font-size="7" font-weight="700">Coartem 20/120mg</text>
              <rect x="90" y="18" width="200" height="8" fill="var(--brand-green)" rx="3" />
              <text x="300" y="25" fill="#64748B" font-size="7" font-weight="600">UGX 7.9M</text>

              <text x="10" y="55" fill="var(--text-main)" font-size="7" font-weight="700">Paracetamol 500mg</text>
              <rect x="90" y="48" width="130" height="8" fill="var(--status-info)" rx="3" />
              <text x="300" y="55" fill="#64748B" font-size="7" font-weight="600">UGX 2.4M</text>

              <text x="10" y="85" fill="var(--text-main)" font-size="7" font-weight="700">Amoxicillin 250mg</text>
              <rect x="90" y="78" width="80" height="8" fill="#a78bfa" rx="3" />
              <text x="300" y="85" fill="#64748B" font-size="7" font-weight="600">UGX 2.0M</text>

              <text x="10" y="115" fill="var(--text-main)" font-size="7" font-weight="700">Custom Compounds</text>
              <rect x="90" y="108" width="45" height="8" fill="#cbd5e1" rx="3" />
              <text x="300" y="115" fill="#64748B" font-size="7" font-weight="600">UGX 1.2M</text>
            </svg>
          </div>
        </div>
      </div>
    `;
  } 
  
  else if (activeView === 'admin-ai') {
    // -------------------------------------------------------------
    // 5. AI COMMAND CENTER
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="kpi-grid animate-slide-up" style="grid-template-columns: repeat(3, 1fr);">
        <div class="glass-card" style="border-left: 4px solid var(--brand-green); display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="card-header" style="margin-bottom:0.4rem;">
              <h4 style="color:var(--text-main); font-weight:700; font-size:0.85rem;"><i class="lucide-activity" style="color:var(--brand-green);"></i> Disease Outbreak Forecast</h4>
              <span class="badge badge-ai" style="background-color: var(--status-normal-bg); color: var(--brand-green);">Epidemic AI</span>
            </div>
            <p style="font-size: 0.75rem; color:#64748b; margin-bottom:0.8rem; line-height:1.4;">Correlates heavy precipitation data with regional patient intake patterns to forecast outbreaks.</p>
            <div class="alert-console-item staff-late" style="border:none; padding:0.5rem;"><div class="alert-c-content"><strong>Malaria Index Spike</strong><p style="font-size:0.7rem; color:#64748b; margin-top:0.2rem;">Model predicts a <strong>+22.4% malaria cases surge</strong> in Kampala Central within 14 days.</p></div></div>
          </div>
          <div style="font-size:0.7rem; font-weight:700; color:var(--brand-green);">AI Confidence: 94.2%</div>
        </div>

        <div class="glass-card" style="border-left: 4px solid var(--status-info); display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="card-header" style="margin-bottom:0.4rem;">
              <h4 style="color:var(--text-main); font-weight:700; font-size:0.85rem;"><i class="lucide-pill" style="color:var(--status-info);"></i> Predicted Drug Shortages</h4>
              <span class="badge badge-ai" style="background-color: var(--status-info-bg); color: var(--status-info);">Inventory AI</span>
            </div>
            <p style="font-size: 0.75rem; color:#64748b; margin-bottom:0.8rem; line-height:1.4;">Analyzes pharmacy prescription speeds and supply lead times to prevent essential item stockouts.</p>
            <div class="alert-console-item maintenance" style="border:none; padding:0.5rem;"><div class="alert-c-content"><strong>Coartem stockout warning</strong><p style="font-size:0.7rem; color:#64748b; margin-top:0.2rem;">Stock velocity indicates depletion within 14 days. Reorder recommended: <strong>500 units</strong>.</p></div></div>
          </div>
          <div style="font-size:0.7rem; font-weight:700; color:var(--status-info);">AI Confidence: 89.6%</div>
        </div>

        <div class="glass-card" style="border-left: 4px solid var(--status-warning); display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="card-header" style="margin-bottom:0.4rem;">
              <h4 style="color:var(--text-main); font-weight:700; font-size:0.85rem;"><i class="lucide-wrench" style="color:var(--status-warning);"></i> Equipment Failure Prediction</h4>
              <span class="badge badge-ai" style="background-color: var(--status-warning-bg); color: var(--status-warning);">Telemetry AI</span>
            </div>
            <p style="font-size: 0.75rem; color:#64748b; margin-bottom:0.8rem; line-height:1.4;">Scans Mindray calibration signals to evaluate hardware stress bounds before breakdowns happen.</p>
            <div class="alert-console-item low-stock" style="border:none; background-color: var(--status-warning-bg); padding:0.5rem;"><div class="alert-c-content"><strong>Hematology Analyzer EQP-5502</strong><p style="font-size:0.7rem; color:#64748b; margin-top:0.2rem;">Fluid valve pressure logs abnormal stress. <strong>88% probability</strong> of blockage failure in 72 hours.</p></div></div>
          </div>
          <div style="font-size:0.7rem; font-weight:700; color:var(--status-warning);">AI Confidence: 91.5%</div>
        </div>
      </div>
      
      <div class="glass-card" style="margin-top: 1.2rem;">
        <div class="card-console-header">
          <h3><i class="lucide-lightbulb"></i> Executive Recommendations Ledger</h3>
        </div>
        <ul style="font-size: 0.8rem; display:flex; flex-direction:column; gap:0.6rem; margin-top:0.8rem; list-style:none; padding-left:0.5rem;">
          <li><i class="lucide-check-circle" style="color:var(--brand-green); font-size:0.85rem; margin-right:4px;"></i> <strong>Clinical Recommendation</strong>: Dispatch Malaria diagnostic kits and Coartem batches to Entebbe Smart Clinic to prepare for forecasted case surges.</li>
          <li><i class="lucide-check-circle" style="color:var(--brand-green); font-size:0.85rem; margin-right:4px;"></i> <strong>Financial Recommendation</strong>: Outstanding insurance bills total UGX 12.4M. Autorenew preauth claims checks to trigger payments clearance.</li>
        </ul>
      </div>
    `;
  } 
  
  else if (activeView === 'admin-alerts') {
    // -------------------------------------------------------------
    // 6. REAL-TIME ALERTS CONSOLE
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="glass-card animate-slide-up">
        <div class="card-console-header">
          <h3><i class="lucide-bell-ring"></i> Incident Control Ledger</h3>
          <span class="badge badge-outline">Live Logs</span>
        </div>
        
        <div class="alerts-console-list mt-3">
          <div class="alert-console-item low-stock">
            <i class="lucide-alert-triangle alert-c-icon"></i>
            <div class="alert-c-content"><strong>Critical Medicine Stockout</strong><p class="text-xs text-muted">Amoxicillin 250mg stock has reached critical safety bounds (80 units left in main store).</p></div>
          </div>
          
          <div class="alert-console-item staff-late">
            <i class="lucide-clock alert-c-icon"></i>
            <div class="alert-c-content"><strong>Staff Late Exception Warning</strong><p class="text-xs text-muted">Lab Technician Ronald Kasule failed to clock in within geofence limits before 08:00 AM.</p></div>
          </div>

          <div class="alert-console-item maintenance">
            <i class="lucide-wrench alert-c-icon"></i>
            <div class="alert-c-content"><strong>Calibration Due Warning</strong><p class="text-xs text-muted">Mindray Hematology Analyzer has crossed 30 days calibration intervals bounds check.</p></div>
          </div>
        </div>
      </div>
    `;
  } 
  
  else if (activeView === 'admin-hospitals') {
    // -------------------------------------------------------------
    // 7. HOSPITAL MANAGEMENT DIRECTORY
    // -------------------------------------------------------------
    const hospitals = db.get('admin_hospitals', DEFAULT_HOSPITALS);
    container.innerHTML = `
      ${subNavHtml}
      <div class="glass-card animate-slide-up">
        <div class="card-console-header">
          <h3><i class="lucide-building-2"></i> Global Branch Node Directory</h3>
          <span class="badge badge-outline">${hospitals.length} Branch Nodes Active</span>
        </div>
        
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Institution Name</th>
                <th>Location</th>
                <th>Administrator</th>
                <th>Patients</th>
                <th>Monthly Revenue</th>
                <th>Employees</th>
                <th>Subscription</th>
                <th>Status</th>
                <th>Node Health</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${hospitals.map(h => {
                const isSuspended = h.status === 'Suspended';
                return `
                  <tr class="${isSuspended ? 'row-warning' : ''}">
                    <td><strong>${h.code}</strong></td>
                    <td style="font-weight:700;">${h.name}</td>
                    <td>${h.location}</td>
                    <td>${h.admin}</td>
                    <td>${h.activePatients}</td>
                    <td>UGX ${(h.monthlyRevenue / 1000000).toFixed(1)}M</td>
                    <td>${h.employees}</td>
                    <td><span class="badge-subtier ${h.subscription}">${h.subscription}</span></td>
                    <td><span class="badge-status ${isSuspended ? 'unpaid' : 'paid'}">${h.status}</span></td>
                    <td><span class="indicator-green" style="background-color: ${h.health === 'Healthy' ? '#00A86B' : '#FF9800'};"></span> ${h.health}</td>
                    <td>
                      <button class="btn btn-xs btn-outline btn-toggle-node" data-code="${h.code}">
                        ${isSuspended ? 'Activate' : 'Suspend'}
                      </button>
                      <button class="btn btn-xs btn-primary btn-renew-license" data-code="${h.code}">Renew</button>
                      <button class="btn btn-xs btn-primary btn-edit-node" data-code="${h.code}" style="background-color: var(--accent-blue);">Edit</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Attach suspension handlers
    container.querySelectorAll('.btn-toggle-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-code');
        const list = db.get('admin_hospitals', DEFAULT_HOSPITALS);
        const index = list.findIndex(h => h.code === code);
        if (index !== -1) {
          list[index].status = list[index].status === 'Active' ? 'Suspended' : 'Active';
          db.set('admin_hospitals', list);
          db.log('Super Admin', 'Branch Switch', `Switched status of ${list[index].name} to ${list[index].status}`);
          renderAdmin(container, activeView);
        }
      });
    });

    container.querySelectorAll('.btn-renew-license').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-code');
        alert(`Renewing hospital subscription node license for ${code}...\n\nTransaction processed. Cryptographic access token refreshed.`);
      });
    });

    container.querySelectorAll('.btn-edit-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-code');
        const list = db.get('admin_hospitals', DEFAULT_HOSPITALS);
        const h = list.find(item => item.code === code);
        if (!h) return;

        window.dispatchEvent(new CustomEvent('ehos_edit_record', {
          detail: {
            entity: 'Branch Node',
            id: h.code,
            fields: [
              { name: 'name', label: 'Institution Name', type: 'text', value: h.name },
              { name: 'location', label: 'Location', type: 'text', value: h.location },
              { name: 'admin', label: 'Administrator', type: 'text', value: h.admin },
              { name: 'activePatients', label: 'Patients', type: 'number', value: h.activePatients },
              { name: 'subscription', label: 'Subscription', type: 'select', value: h.subscription, options: ['Premium', 'Enterprise', 'Standard'] },
              { name: 'status', label: 'Status', type: 'select', value: h.status, options: ['Active', 'Suspended'] },
              { name: 'health', label: 'Node Health', type: 'select', value: h.health, options: ['Healthy', 'Degraded', 'Offline'] }
            ],
            onSave: (updatedValues) => {
              const updatedList = db.get('admin_hospitals', DEFAULT_HOSPITALS);
              const idx = updatedList.findIndex(item => item.code === code);
              if (idx !== -1) {
                updatedValues.activePatients = parseInt(updatedValues.activePatients);
                Object.assign(updatedList[idx], updatedValues);
                db.set('admin_hospitals', updatedList);
                db.log('Super Admin', 'Node Update', `Updated branch node record for ${code}`);
              }
            }
          }
        }));
      });
    });
  } 
  
  else if (activeView === 'admin-users') {
    // -------------------------------------------------------------
    // 8. USER IAM MANAGEMENT
    // -------------------------------------------------------------
    const users = db.get('admin_iam_users', DEFAULT_IAM_USERS);
    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up">
        <div class="main-column" style="grid-column: span 2;">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-shield-check"></i> Identity & Access Management (IAM)</h3>
              <span class="badge badge-outline">${users.length} Users</span>
            </div>
            
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Full Name</th>
                    <th>Role Scope</th>
                    <th>Active Node</th>
                    <th>MFA Status</th>
                    <th>Console Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${users.map(u => {
                    const isSuspended = u.status === 'Suspended';
                    return `
                      <tr>
                        <td><strong>${u.id}</strong></td>
                        <td style="font-weight:700;">${u.name}</td>
                        <td><span class="badge badge-indigo" style="background-color: var(--status-info-bg); color: var(--status-info); border:none;">${u.role}</span></td>
                        <td>${u.node}</td>
                        <td><span class="badge-status ${u.twoFA === 'Enabled' ? 'paid' : 'in-consultation'}">${u.twoFA}</span></td>
                        <td><span class="badge-status ${isSuspended ? 'unpaid' : 'paid'}">${u.status}</span></td>
                        <td>
                          <button class="btn btn-xs btn-outline btn-suspend-user" data-id="${u.id}">
                            ${isSuspended ? 'Activate' : 'Suspend'}
                          </button>
                          <button class="btn btn-xs btn-primary btn-edit-user" data-id="${u.id}">
                            Edit
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-user-plus"></i> Create IAM Roster</h3>
            </div>
            <form id="iam-creation-form" class="medical-form mt-2">
              <div class="form-group">
                <label for="iam-name">Full Legal Name</label>
                <input type="text" id="iam-name" required placeholder="e.g. Dr. Arthur Ssemwanga" class="form-control">
              </div>

              <div class="form-group">
                <label for="iam-role">Assigned Role Profile</label>
                <select id="iam-role" required class="form-control select-premium">
                  <option value="Medical Doctor">Medical Doctor</option>
                  <option value="Pharmacist">Pharmacist</option>
                  <option value="Lab Technician">Lab Technician</option>
                  <option value="Super Administrator">Super Administrator</option>
                </select>
              </div>

              <div class="form-group">
                <label for="iam-node">Active Branch Node</label>
                <select id="iam-node" required class="form-control select-premium">
                  <option value="Kampala Main">Kampala Main Hospital</option>
                  <option value="Gulu Referral">Gulu Referral Center</option>
                  <option value="Entebbe Smart">Entebbe Smart Clinic</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary w-full mt-2"><i class="lucide-save"></i> Register Roster User</button>
            </form>
          </div>
        </div>
      </div>
    `;

    // Attach suspension handlers
    container.querySelectorAll('.btn-suspend-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const list = db.get('admin_iam_users', DEFAULT_IAM_USERS);
        const index = list.findIndex(u => u.id === id);
        if (index !== -1) {
          list[index].status = list[index].status === 'Active' ? 'Suspended' : 'Active';
          db.set('admin_iam_users', list);
          db.log('Super Admin', 'IAM Toggle', `Toggled console access status of user ${list[index].name} (${id})`);
          renderAdmin(container, activeView);
        }
      });
    });

    container.querySelectorAll('.btn-edit-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const list = db.get('admin_iam_users', DEFAULT_IAM_USERS);
        const u = list.find(item => item.id === id);
        if (!u) return;

        window.dispatchEvent(new CustomEvent('ehos_edit_record', {
          detail: {
            entity: 'IAM User',
            id: u.id,
            fields: [
              { name: 'name', label: 'Full Name', type: 'text', value: u.name },
              { name: 'role', label: 'Role Scope', type: 'select', value: u.role, options: ['Super Admin', 'Medical Doctor', 'Pharmacist', 'Lab Technician', 'Nurse', 'Cashier'] },
              { name: 'node', label: 'Active Node', type: 'text', value: u.node },
              { name: 'twoFA', label: 'MFA Status', type: 'select', value: u.twoFA, options: ['Enabled', 'Disabled'] },
              { name: 'status', label: 'Console Status', type: 'select', value: u.status, options: ['Active', 'Suspended'] }
            ],
            onSave: (updatedValues) => {
              const updatedList = db.get('admin_iam_users', DEFAULT_IAM_USERS);
              const idx = updatedList.findIndex(item => item.id === id);
              if (idx !== -1) {
                Object.assign(updatedList[idx], updatedValues);
                db.set('admin_iam_users', updatedList);
                db.log('Super Admin', 'IAM Update', `Updated user record for ${id}`);
              }
            }
          }
        }));
      });
    });

    const form = container.querySelector('#iam-creation-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#iam-name').value;
        const role = container.querySelector('#iam-role').value;
        const node = container.querySelector('#iam-node').value;

        const list = db.get('admin_iam_users', DEFAULT_IAM_USERS);
        const newId = `USR-880${list.length + 1}`;
        list.push({
          id: newId,
          name,
          role,
          node,
          status: 'Active',
          twoFA: 'Enabled',
          lastActive: 'Never'
        });

        db.set('admin_iam_users', list);
        db.log('Super Admin', 'Create User', `Created IAM profile credentials for ${name} (${newId})`);
        
        alert(`IAM Credentials registered for ${name}!\nUser ID: ${newId}\nPassword: SMTC-DEFAULT-KEY`);
        form.reset();
        renderAdmin(container, activeView);
      });
    }
  } 
  
  else if (activeView === 'admin-system') {
    // -------------------------------------------------------------
    // 9. SYSTEM CONFIGURATION & SECURITY POLICIES
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up">
        <div class="main-column" style="grid-column: span 2;">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-shield-alert"></i> Global Infrastructure Access Controls</h3>
            </div>
            
            <div class="alerts-console-list" style="margin-top: 1rem;">
              <div class="switch-control-box">
                <div class="switch-control-label">
                  <strong>Enforce Two-Factor Authentication (2FA)</strong>
                  <span>Blocks console log-ins without active OTP validation codes.</span>
                </div>
                <label class="toggle-switch-input">
                  <input type="checkbox" id="policy-mfa" checked>
                  <span class="slider-round"></span>
                </label>
              </div>

              <div class="switch-control-box">
                <div class="switch-control-label">
                  <strong>Automated Cloud Backup sync</strong>
                  <span>Auto syncs database replica records to centralized secure backup pool.</span>
                </div>
                <label class="toggle-switch-input">
                  <input type="checkbox" id="policy-backup" checked>
                  <span class="slider-round"></span>
                </label>
              </div>

              <div class="switch-control-box">
                <div class="switch-control-label">
                  <strong>Auto ICD-10 claims verification auditing</strong>
                  <span>AI audit engine automatically scans and approves pre-authorizations.</span>
                </div>
                <label class="toggle-switch-input">
                  <input type="checkbox" id="policy-claims" checked>
                  <span class="slider-round"></span>
                </label>
              </div>
            </div>
            
            <div style="margin-top:1.5rem; border-top: 1px solid var(--border-color); padding-top:1rem;">
              <h4 style="font-size:0.85rem; font-weight:700; color:var(--text-main); margin-bottom:0.5rem;"><i class="lucide-link"></i> API Gateway Configurations</h4>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.8rem;">
                <div class="form-group">
                  <label style="font-size:0.75rem;">SMS Gateway API Token</label>
                  <input type="password" value="********************************" class="form-control" style="font-size:0.8rem; padding:0.4rem;">
                </div>
                <div class="form-group">
                  <label style="font-size:0.75rem;">WhatsApp Gateway API Endpoint</label>
                  <input type="text" value="https://api.whatsapp-gateway.ehos.co.ug" class="form-control" style="font-size:0.8rem; padding:0.4rem;">
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-cpu"></i> Infrastructure Telemetry</h3>
            </div>
            <div class="telemetry-progress-row mt-3">
              <div class="telemetry-label-row"><span>Server CPU Load</span><strong>12%</strong></div>
              <div class="telemetry-progress-bg"><div class="telemetry-progress-fill" style="width: 12%;"></div></div>
            </div>
            <div class="telemetry-progress-row">
              <div class="telemetry-label-row"><span>RAM Allocation</span><strong>26%</strong></div>
              <div class="telemetry-progress-bg"><div class="telemetry-progress-fill" style="width: 26%; background-color: var(--brand-green);"></div></div>
            </div>
            <div class="telemetry-progress-row">
              <div class="telemetry-label-row"><span>Disk Allocation (SSD)</span><strong>45%</strong></div>
              <div class="telemetry-progress-bg"><div class="telemetry-progress-fill" style="width: 45%; background-color: var(--status-info);"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Attach toggles dispatch alerts
    container.querySelectorAll('.toggle-switch-input input').forEach(input => {
      input.addEventListener('change', () => {
        const id = input.getAttribute('id');
        const state = input.checked ? 'ENABLED' : 'DISABLED';
        db.log('Super Admin', 'Security Policy Toggle', `Switched policy ${id} to ${state}`);
        alert(`Infrastructure Security Rule Policy update dispatched to all nodes!\n\nPolicy: "${id}" is now ${state}.`);
      });
    });
  } 
  
  else if (activeView === 'admin-reports') {
    // -------------------------------------------------------------
    // 10. REGULATORY REPORT CENTER
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up">
        <div class="main-column" style="grid-column: span 2;">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-file-text"></i> Regulatory Report Compiler Engine</h3>
            </div>
            
            <form id="report-generator-form" class="medical-form mt-2">
              <div class="form-group">
                <label for="report-select-type">Select Telemetry Audit Module</label>
                <select id="report-select-type" required class="form-control select-premium">
                  <option value="Clinical Audit Logs">DHIS2 Epidemiology Disease Prevalence Log</option>
                  <option value="Pharma Stock Ledger">Monthly Pharmacy Shelf Stock Discrepancy Statement</option>
                  <option value="Revenue Audit Books">Integrated Branch Cash Flow Revenue Audit Statement</option>
                </select>
              </div>

              <div class="form-group">
                <label>Choose Export Format</label>
                <div class="report-format-grid mt-2">
                  <label class="report-format-btn pdf-fmt active">
                    <input type="radio" name="report-format" value="PDF" checked>
                    <i class="lucide-file-pdf"></i>
                    <span class="text-xs">PDF</span>
                  </label>
                  <label class="report-format-btn xls-fmt">
                    <input type="radio" name="report-format" value="Excel">
                    <i class="lucide-file-spreadsheet"></i>
                    <span class="text-xs">Excel</span>
                  </label>
                  <label class="report-format-btn csv-fmt">
                    <input type="radio" name="report-format" value="CSV">
                    <i class="lucide-file-text"></i>
                    <span class="text-xs">CSV</span>
                  </label>
                  <label class="report-format-btn doc-fmt">
                    <input type="radio" name="report-format" value="Word">
                    <i class="lucide-file-box"></i>
                    <span class="text-xs">Word</span>
                  </label>
                  <label class="report-format-btn ppt-fmt">
                    <input type="radio" name="report-format" value="PowerPoint">
                    <i class="lucide-presentation"></i>
                    <span class="text-xs">PPT</span>
                  </label>
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-full mt-2" id="btn-submit-report"><i class="lucide-download"></i> Compile & Download Document</button>
            </form>

            <div id="report-compiler-loader" class="hidden mt-3" style="background:#f8fafc; border:1px solid var(--border-color); padding: 1.2rem; border-radius: var(--radius-sm);">
              <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:700; color:var(--text-main); margin-bottom:0.4rem;">
                <span id="compiler-loader-status">Initializing compilation engine...</span>
                <span id="compiler-loader-pct">0%</span>
              </div>
              <div class="telemetry-progress-bg"><div class="telemetry-progress-fill" id="compiler-loader-fill" style="width: 0%; height:100%;"></div></div>
            </div>
          </div>
        </div>

        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-download-cloud"></i> Recent Exports</h3>
            </div>
            <div class="app-schedule-list mt-3">
              <div class="app-schedule-item">
                <div class="app-client-info" style="margin-left:0;">
                  <strong>DHIS2 Prevalence Log.pdf</strong>
                  <span>Clinical Audit (Kampala HQ)</span>
                </div>
                <span class="badge badge-outline">PDF</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Radios visual updates
    const formatButtons = container.querySelectorAll('.report-format-btn');
    formatButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        formatButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        btn.querySelector('input').checked = true;
      });
    });

    const form = container.querySelector('#report-generator-form');
    const loader = container.querySelector('#report-compiler-loader');
    const statusText = container.querySelector('#compiler-loader-status');
    const pctText = container.querySelector('#compiler-loader-pct');
    const progressFill = container.querySelector('#compiler-loader-fill');

    if (form && loader) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = container.querySelector('#report-select-type').value;
        const format = container.querySelector('input[name="report-format"]:checked').value;

        form.querySelector('#btn-submit-report').disabled = true;
        loader.classList.remove('hidden');

        let pct = 0;
        const stages = [
          'Initializing telemetry compilation engine...',
          'Aggregating clinical intake history records...',
          'Verifying database claims ledgers...',
          'Compiling cryptographic access packet...',
          'Downloading document report...'
        ];

        const interval = setInterval(() => {
          pct += 5;
          if (pct > 100) {
            clearInterval(interval);
            alert(`Document report successfully compiled and downloaded!\n\nFile: "${type}.${format.toLowerCase() === 'powerpoint' ? 'pptx' : format.toLowerCase() === 'word' ? 'docx' : format.toLowerCase() === 'excel' ? 'xlsx' : format.toLowerCase()}"`);
            form.querySelector('#btn-submit-report').disabled = false;
            loader.classList.add('hidden');
            progressFill.style.width = '0%';
            pctText.innerText = '0%';
            statusText.innerText = 'Initializing...';
          } else {
            progressFill.style.width = `${pct}%`;
            pctText.innerText = `${pct}%`;
            const stageIndex = Math.min(stages.length - 1, Math.floor(pct / 20));
            statusText.innerText = stages[stageIndex];
          }
        }, 80);
      });
    }
  } 
  
  else if (activeView === 'admin-cctv') {
    // -------------------------------------------------------------
    // 11. CCTV SECURITY MONITORING
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="glass-card animate-slide-up">
        <div class="card-console-header">
          <h3><i class="lucide-video"></i> Live CCTV Security Streaming Grids</h3>
          <span class="badge badge-outline">Active Feeds</span>
        </div>
        <div class="cctv-grid-layout mt-3">
          <!-- Camera 1: Kampala HQ Lobby -->
          <div class="cctv-camera-box">
            <div class="cctv-camera-header">
              <span>CAM-01: Main Reception Lobby</span>
              <div style="display:flex; align-items:center; gap:0.3rem;">
                <span class="cctv-rec-dot"></span>
                <span>REC</span>
              </div>
            </div>
            <canvas class="cctv-screen-canvas" id="canvas-cctv-01"></canvas>
            <div class="cctv-scan-line"></div>
            <div class="cctv-lens-grain"></div>
            <div class="cctv-camera-footer">
              FPS: 30.0 | RES: 1080p | MOT: ACTIVE
            </div>
          </div>

          <!-- Camera 2: Pharmacy Store A -->
          <div class="cctv-camera-box">
            <div class="cctv-camera-header">
              <span>CAM-02: Pharmacy Stock Vault</span>
              <div style="display:flex; align-items:center; gap:0.3rem;">
                <span class="cctv-rec-dot"></span>
                <span>REC</span>
              </div>
            </div>
            <canvas class="cctv-screen-canvas" id="canvas-cctv-02"></canvas>
            <div class="cctv-scan-line"></div>
            <div class="cctv-lens-grain"></div>
            <div class="cctv-camera-footer">
              FPS: 24.0 | RES: 1080p | MOT: IDLE
            </div>
          </div>

          <!-- Camera 3: Laboratory Main Hub -->
          <div class="cctv-camera-box">
            <div class="cctv-camera-header">
              <span>CAM-03: Pathology Testing Room</span>
              <div style="display:flex; align-items:center; gap:0.3rem;">
                <span class="cctv-rec-dot"></span>
                <span>REC</span>
              </div>
            </div>
            <canvas class="cctv-screen-canvas" id="canvas-cctv-03"></canvas>
            <div class="cctv-scan-line"></div>
            <div class="cctv-lens-grain"></div>
            <div class="cctv-camera-footer">
              FPS: 30.0 | RES: 1080p | MOT: ACTIVE
            </div>
          </div>
        </div>
      </div>
    `;

    // Dynamic CCTV Canvas animation loop
    const initMockCCTV = (canvasId, roomName) => {
      const canvas = container.querySelector(`#${canvasId}`);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let frame = 0;
      const run = () => {
        if (!document.body.contains(canvas)) return;
        frame++;
        
        // Clear canvas
        ctx.fillStyle = '#060e1f';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid coordinate telemetry lines
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 20) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
        }
        for (let j = 0; j < canvas.height; j += 20) {
          ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
        }

        // Draw camera scanning grids and frames
        ctx.strokeStyle = '#00A86B';
        ctx.lineWidth = 2;
        // Reticle ticks
        ctx.strokeRect(10, 10, 15, 15);
        ctx.strokeRect(canvas.width - 25, 10, 15, 15);
        ctx.strokeRect(10, canvas.height - 25, 15, 15);
        ctx.strokeRect(canvas.width - 25, canvas.height - 25, 15, 15);

        // Draw moving test circles
        ctx.fillStyle = 'rgba(0,168,107,0.15)';
        const circX = (canvas.width / 2) + Math.sin(frame * 0.02) * 50;
        const circY = (canvas.height / 2) + Math.cos(frame * 0.01) * 30;
        ctx.beginPath();
        ctx.arc(circX, circY, 20 + Math.sin(frame * 0.05) * 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '8px monospace';
        ctx.fillText(`SCANNING... SEC_TRACK_LEVEL: STABLE`, 20, canvas.height - 35);
        ctx.fillText(`UTC TIMESTAMP: ${new Date().toISOString()}`, 20, canvas.height - 20);

        requestAnimationFrame(run);
      };
      
      canvas.width = 320;
      canvas.height = 200;
      run();
    };

    initMockCCTV('canvas-cctv-01', 'Reception Lobby');
    initMockCCTV('canvas-cctv-02', 'Pharmacy Vault');
    initMockCCTV('canvas-cctv-03', 'Pathology Lab');
  }

  else if (activeView === 'admin-accounting') {
    // -------------------------------------------------------------
    // 12. ACCOUNTING & PAYROLL CONSOLE
    // -------------------------------------------------------------
    const txns = db.getLedger();
    const payroll = db.getPayroll();
    
    const balance = txns.reduce((acc, curr) => curr.category === 'Income' ? acc + curr.amount : acc - curr.amount, 124600000);
    const expenses = txns.filter(t => t.category === 'Expense').reduce((acc, curr) => acc + curr.amount, 0);
    const income = txns.filter(t => t.category === 'Income').reduce((acc, curr) => acc + curr.amount, 0);

    container.innerHTML = `
      ${subNavHtml}
      <div class="accounting-ledger-split animate-slide-up">
        <div class="main-column">
          <!-- Balance Sheet Summary Card -->
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-wallet"></i> Integrated Corporate Ledger</h3>
              <span class="badge badge-outline">Live Financial Accounts</span>
            </div>
            
            <div class="balance-sheet-summary">
              <div class="balance-card-sub" style="border-left:3.5px solid var(--brand-green);">
                <span class="donut-center-lbl">Total Cash Balance</span>
                <strong class="kpi-card-number">UGX ${balance.toLocaleString()}</strong>
                <span style="font-size:0.6rem; color:var(--brand-green); font-weight:700;"><i class="lucide-trending-up"></i> Net Positives</span>
              </div>
              <div class="balance-card-sub" style="border-left:3.5px solid var(--status-info);">
                <span class="donut-center-lbl">Total Revenue Today</span>
                <strong class="kpi-card-number">UGX ${income.toLocaleString()}</strong>
                <span style="font-size:0.6rem; color:var(--text-muted);">From patient registration dispatches</span>
              </div>
              <div class="balance-card-sub" style="border-left:3.5px solid var(--status-danger);">
                <span class="donut-center-lbl">Total Expenses Disbursed</span>
                <strong class="kpi-card-number">UGX ${expenses.toLocaleString()}</strong>
                <span style="font-size:0.6rem; color:var(--status-danger); font-weight:700;"><i class="lucide-trending-down"></i> Outgoing Funds</span>
              </div>
            </div>

            <!-- Ledger Entries Table -->
            <div class="card-console-header" style="margin-top:1rem;">
              <h4>Transaction Registry</h4>
              <span class="badge badge-outline">${txns.length} Transactions Mapped</span>
            </div>
            
            <div class="table-container">
              <table class="data-table" style="font-size:0.75rem;">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${txns.map(t => `
                    <tr>
                      <td><strong>${t.id}</strong></td>
                      <td>${t.date}</td>
                      <td style="font-weight:600;">${t.description}</td>
                      <td><span class="badge" style="background:${t.category === 'Income' ? 'rgba(0,168,107,0.1)' : 'rgba(239,68,68,0.1)'}; color:${t.category === 'Income' ? 'var(--brand-green)' : 'var(--status-danger)'}; border:none;">${t.category}</span></td>
                      <td style="font-weight:700;">UGX ${t.amount.toLocaleString()}</td>
                      <td><span class="badge-status paid">Cleared</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Sidebar Column: Staff Payroll disburse -->
        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-users"></i> Staff Payroll Compiler</h3>
            </div>
            <p class="card-desc">Process monthly wage dispatches for active hospital staff profiles.</p>
            
            <div class="app-schedule-list" style="max-height: 380px; overflow-y: auto; display:flex; flex-direction:column; gap:0.6rem;">
              ${payroll.map(p => {
                const isPaid = p.status === 'Paid';
                return `
                  <div class="app-schedule-item" style="display:flex; flex-direction:column; gap:0.35rem; align-items:stretch;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <strong>${p.employeeName}</strong>
                      <span class="badge-status ${isPaid ? 'paid' : 'in-consultation'}">${p.status}</span>
                    </div>
                    <div style="font-size:0.7rem; color:var(--text-muted); display:flex; justify-content:space-between;">
                      <span>Base: UGX ${p.baseSalary.toLocaleString()}</span>
                      <span>Allow: UGX ${p.allowances.toLocaleString()}</span>
                    </div>
                    <div style="font-size:0.7rem; font-weight:700; color:var(--text-main); display:flex; justify-content:space-between; align-items:center; margin-top:0.15rem;">
                      <span>Net: UGX ${p.netSalary.toLocaleString()}</span>
                      ${isPaid ? '' : `
                        <button class="btn btn-xs btn-primary btn-disburse-wage" data-pay-id="${p.id}" style="padding: 0.15rem 0.4rem; font-size:0.6rem;">
                          Disburse
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    // Disburse wage buttons action listener
    container.querySelectorAll('.btn-disburse-wage').forEach(btn => {
      btn.addEventListener('click', () => {
        const payId = btn.getAttribute('data-pay-id');
        db.disbursePayroll(payId, 'Super Admin (John)');
        alert(`Payroll disbursement successful!\nFunds transferred securely via Electronic Bank Transfer gateway.`);
        renderAdmin(container, activeView);
      });
    });
  }

  else if (activeView === 'admin-procurement') {
    // -------------------------------------------------------------
    // 13. PROCUREMENT & INVENTORY CONTROL
    // -------------------------------------------------------------
    const suppliers = db.getSuppliers();
    const orders = db.getPurchaseOrders();
    const inventory = db.getInventory();

    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up">
        <div class="main-column" style="grid-column: span 2;">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-shopping-cart"></i> Procurement & Purchase Orders Control</h3>
              <span class="badge badge-outline">${orders.length} Active Orders</span>
            </div>
            
            <div class="table-container">
              <table class="data-table" style="font-size:0.75rem;">
                <thead>
                  <tr>
                    <th>PO ID</th>
                    <th>Date</th>
                    <th>Supplier Partner</th>
                    <th>Medication Item</th>
                    <th>Qty</th>
                    <th>Total Cost</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${orders.map(o => {
                    const isCompleted = o.status === 'Completed';
                    return `
                      <tr>
                        <td><strong>${o.id}</strong></td>
                        <td>${o.date}</td>
                        <td style="font-weight:600;">${o.supplierName}</td>
                        <td>${o.itemName}</td>
                        <td>${o.quantity} units</td>
                        <td style="font-weight:700;">UGX ${o.totalCost.toLocaleString()}</td>
                        <td><span class="badge-status ${isCompleted ? 'paid' : 'in-consultation'}">${o.status}</span></td>
                        <td>
                          ${isCompleted ? '<span style="color:var(--text-muted); font-size:0.7rem;">Finalized</span>' : `
                            <button class="btn btn-xs btn-primary btn-approve-po" data-po-id="${o.id}">
                              Approve & Pay
                            </button>
                          `}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Sidebar Column: supplier selector and dispatch order -->
        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-shopping-bag"></i> Dispatch Purchase Order</h3>
            </div>
            
            <form id="procurement-dispatch-form" class="medical-form mt-2" style="font-size:0.8rem;">
              <div class="form-group">
                <label>Select Drug Supplier</label>
                <select id="po-supplier" required class="form-control select-premium">
                  ${suppliers.map(s => `<option value="${s.name}">${s.name} (Rating: ${s.rating}★)</option>`).join('')}
                </select>
              </div>

              <div class="form-group">
                <label>Select Medication Stock Item</label>
                <select id="po-item" required class="form-control select-premium">
                  ${inventory.map(i => `<option value="${i.name}">${i.name} (Current: ${i.stock} units)</option>`).join('')}
                </select>
              </div>

              <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
                <div>
                  <label>Order Qty</label>
                  <input type="number" id="po-qty" value="100" required class="form-control">
                </div>
                <div>
                  <label>Unit Price (UGX)</label>
                  <input type="number" id="po-price" value="15000" required class="form-control">
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-full mt-2"><i class="lucide-send"></i> Submit Purchase Request</button>
            </form>
          </div>
        </div>
      </div>
    `;

    // Approve PO button
    container.querySelectorAll('.btn-approve-po').forEach(btn => {
      btn.addEventListener('click', () => {
        const poId = btn.getAttribute('data-po-id');
        db.approvePurchaseOrder(poId, 'Super Admin (John)');
        alert(`Procurement Purchase Order ${poId} approved!\nMedication stocks successfully increased. Payment disbursed and logged to accounts ledger.`);
        renderAdmin(container, activeView);
      });
    });

    // Submit PO form
    const form = container.querySelector('#procurement-dispatch-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const supplierName = container.querySelector('#po-supplier').value;
        const itemName = container.querySelector('#po-item').value;
        const quantity = container.querySelector('#po-qty').value;
        const unitPrice = container.querySelector('#po-price').value;

        db.addPurchaseOrder({ supplierName, itemName, quantity, unitPrice }, 'Super Admin (John)');
        alert(`Purchase Order request dispatched successfully!\nAwaiting managerial audit approval before payout dispatch.`);
        form.reset();
        renderAdmin(container, activeView);
      });
    }
  }

  else if (activeView === 'admin-notifications') {
    // -------------------------------------------------------------
    // 14. NOTIFICATIONS GATEWAY LOG
    // -------------------------------------------------------------
    const logs = db.getNotifications();
    container.innerHTML = `
      ${subNavHtml}
      <div class="doctor-layout animate-slide-up">
        <div class="main-column" style="grid-column: span 2;">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-message-square"></i> SMS & WhatsApp Notifications Gateway</h3>
              <span class="badge badge-outline">Live Dispatch Queue</span>
            </div>
            
            <div class="table-container">
              <table class="data-table" style="font-size:0.75rem;">
                <thead>
                  <tr>
                    <th>Msg ID</th>
                    <th>Timestamp</th>
                    <th>Recipient</th>
                    <th>Channel</th>
                    <th>Message Context</th>
                    <th>Dispatch Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${logs.map(l => `
                    <tr>
                      <td><strong>${l.id}</strong></td>
                      <td>${l.timestamp}</td>
                      <td>${l.recipient}</td>
                      <td><span class="badge" style="background:${l.channel === 'WhatsApp' ? 'rgba(0,168,107,0.1)' : 'rgba(59,130,246,0.1)'}; color:${l.channel === 'WhatsApp' ? 'var(--brand-green)' : 'var(--status-info)'}; border:none;">${l.channel}</span></td>
                      <td style="max-width:240px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${l.content}">...${l.content.substring(Math.max(0, l.content.length - 30))}</td>
                      <td><span class="badge-status paid">${l.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Sidebar: test SMS alert generator -->
        <div class="sidebar-column">
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-send"></i> Send Test Notification</h3>
            </div>
            
            <form id="test-alert-form" class="medical-form mt-2" style="font-size:0.8rem;">
              <div class="form-group">
                <label>Channel Node</label>
                <select id="test-channel" class="form-control select-premium">
                  <option value="WhatsApp">WhatsApp Gateway Server</option>
                  <option value="SMS">SMS Gateway Server (Bulk)</option>
                </select>
              </div>

              <div class="form-group">
                <label>Recipient Number</label>
                <input type="text" id="test-phone" value="+256 788 457 035" required class="form-control">
              </div>

              <div class="form-group">
                <label>Alert Message Content</label>
                <textarea id="test-content" required class="form-control" style="font-size:0.75rem; height:80px;">SmartCare: System maintenance scheduled for June 30 at 02:00 AM UTC.</textarea>
              </div>

              <button type="submit" class="btn btn-primary w-full mt-2"><i class="lucide-send"></i> Dispatch Message</button>
            </form>
          </div>
        </div>
      </div>
    `;

    const form = container.querySelector('#test-alert-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const recipient = container.querySelector('#test-phone').value;
        const channel = container.querySelector('#test-channel').value;
        const content = container.querySelector('#test-content').value;

        db.addNotification({ recipient, channel, content }, 'Super Admin (John)');
        alert(`Test alert successfully compiled and dispatched to gateway queue!`);
        form.reset();
        renderAdmin(container, activeView);
      });
    }
  }

  else if (activeView === 'admin-patient-portal') {
    // -------------------------------------------------------------
    // 15. PATIENT PORTAL INTERFACE
    // -------------------------------------------------------------
    container.innerHTML = `
      ${subNavHtml}
      <div class="patient-portal-mock-frame animate-slide-up">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid var(--border-color); padding-bottom: 0.8rem; margin-bottom: 1.2rem;">
          <div style="display:flex; align-items:center; gap:0.6rem;">
            <i class="lucide-square-user" style="font-size:2rem; color:var(--brand-green);"></i>
            <div>
              <h3 style="font-size:1.15rem; font-weight:700; color:var(--text-main); margin:0;">SmartCare Patient Self-Service Portal</h3>
              <p style="font-size:0.7rem; color:var(--text-muted); margin:0;">Active Session Profile: Kato Joseph (NIN: CM96012411ABC)</p>
            </div>
          </div>
          <span class="badge badge-outline" style="background-color:rgba(0,168,107,0.05); color:var(--brand-green); font-weight:700;">SECURE SSL SESSION</span>
        </div>

        <div class="kpi-row-grid" style="grid-template-columns: repeat(4, 1fr);">
          <div class="balance-card-sub" style="border-left:3.5px solid var(--brand-green);">
            <span class="donut-center-lbl">Upcoming Booked Slots</span>
            <strong class="kpi-card-number">0 Slots</strong>
          </div>
          <div class="balance-card-sub" style="border-left:3.5px solid var(--status-info);">
            <span class="donut-center-lbl">Lab Results Ready</span>
            <strong class="kpi-card-number">1 Report Ready</strong>
          </div>
          <div class="balance-card-sub" style="border-left:3.5px solid var(--status-warning);">
            <span class="donut-center-lbl">Active Prescriptions</span>
            <strong class="kpi-card-number">1 Active</strong>
          </div>
          <div class="balance-card-sub" style="border-left:3.5px solid var(--status-danger);">
            <span class="donut-center-lbl">Outstanding Balance</span>
            <strong class="kpi-card-number">UGX 0</strong>
          </div>
        </div>

        <div class="console-row-split mt-3" style="grid-template-columns: 1fr 1fr;">
          <!-- Left side: Book Appointment Form -->
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-calendar-days"></i> Reserve Clinical Consultation Slot</h3>
            </div>
            
            <form id="portal-book-form" class="medical-form mt-2" style="font-size:0.8rem;">
              <div class="form-group">
                <label>Select Consult Specialist</label>
                <select id="portal-doc" class="form-control select-premium">
                  <option value="Dr. Sarah Nabatanzi">Dr. Sarah Nabatanzi (General Medicine)</option>
                  <option value="Dr. Grace Atwine">Dr. Grace Atwine (Obstetrics)</option>
                </select>
              </div>

              <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
                <div>
                  <label>Choose Date</label>
                  <input type="date" id="portal-date" value="2026-06-30" class="form-control">
                </div>
                <div>
                  <label>Choose Time Slot</label>
                  <select id="portal-time" class="form-control select-premium">
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                  </select>
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-full mt-2"><i class="lucide-save"></i> Lock Booking Slot</button>
            </form>
          </div>

          <!-- Right side: Lab diagnostics downloads -->
          <div class="glass-card">
            <div class="card-console-header">
              <h3><i class="lucide-file-text"></i> Diagnostic Intake & Result History</h3>
            </div>
            
            <div class="app-schedule-list mt-2">
              <div class="app-schedule-item">
                <span class="app-time-tag">June 29</span>
                <div class="app-client-info" style="margin-left:0.5rem;">
                  <strong>Malaria RDT Lab report.pdf</strong>
                  <span>Status: Completed | Result: POSITIVE (+++)</span>
                </div>
                <button class="btn btn-xs btn-outline btn-download-results" style="font-size:0.6rem; padding:0.15rem 0.4rem;">
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Book Form submit
    const form = container.querySelector('#portal-book-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const doctorName = container.querySelector('#portal-doc').value;
        const date = container.querySelector('#portal-date').value;
        const time = container.querySelector('#portal-time').value;

        db.addAppointment({
          patientName: 'Kato Joseph',
          doctorName,
          department: doctorName.includes('Sarah') ? 'General Medicine' : 'Obstetrics & Gynecology',
          date,
          time,
          operator: 'Patient Portal Session'
        });

        alert(`Appointment successfully booked!\nA confirmation SMS alert has been dispatched to your registered phone number.`);
        form.reset();
        renderAdmin(container, activeView);
      });
    }

    // Download results button click
    const dlBtn = container.querySelector('.btn-download-results');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        alert(`Downloading pathology lab report: "Kato_Joseph_Malaria_RDT_Report.pdf"\n\nSecure cryptographic certificate verified.`);
      });
    }
  }

  else if (activeView === 'admin-permissions') {
    // -------------------------------------------------------------
    // 16. RBAC PERMISSIONS MANAGER
    // -------------------------------------------------------------
    import('../app.js').then(({ getRbacRoles, saveRbacRoles, SIDEBAR_STRUCTURE }) => {
      const roles = getRbacRoles();
      const allModules = SIDEBAR_STRUCTURE.map(m => ({ id: m.id, name: m.name }));

      const roleColors = {
        admin: '#3b82f6', hospital_admin: '#8b5cf6', hr: '#06b6d4',
        doctor: '#10b981', nurse: '#f59e0b', laboratory: '#ef4444',
        pharmacy: '#f97316', radiology: '#6366f1', cashier: '#14b8a6',
        accountant: '#84cc16', inventory: '#a855f7', procurement: '#ec4899',
        ambulance: '#f43f5e', patient: '#22c55e'
      };

      const buildRoleRows = () => Object.entries(roles).map(([roleKey, roleData]) => {
        const color = roleColors[roleKey] || '#64748b';
        const moduleCells = allModules.map(mod => {
          const hasAccess = roleKey === 'admin' || (roleData.allowedParents || []).includes(mod.id);
          const isAdminLocked = roleKey === 'admin';
          return `
            <td style="text-align:center; padding:0.3rem 0.2rem; border-bottom:1px solid var(--border-color);">
              <label style="cursor:${isAdminLocked ? 'not-allowed' : 'pointer'}; display:inline-flex; align-items:center; justify-content:center;">
                <input type="checkbox" class="rbac-perm-toggle"
                  data-role="${roleKey}" data-module="${mod.id}"
                  ${hasAccess ? 'checked' : ''} ${isAdminLocked ? 'disabled' : ''}
                  style="width:14px; height:14px; accent-color:${color}; cursor:${isAdminLocked ? 'not-allowed' : 'pointer'};">
              </label>
            </td>`;
        }).join('');
        return `
          <tr>
            <td style="padding:0.35rem 0.6rem; border-bottom:1px solid var(--border-color); white-space:nowrap; font-size:0.72rem; font-weight:600;">
              <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${color}; margin-right:0.3rem;"></span>
              ${roleData.name}
            </td>
            ${moduleCells}
          </tr>`;
      }).join('');

      const moduleHeaders = allModules.map(m =>
        `<th style="padding:0.3rem 0.15rem; font-size:0.6rem; font-weight:600; color:var(--text-muted); text-align:center; white-space:nowrap; border-bottom:2px solid var(--border-color); writing-mode:vertical-rl; transform:rotate(180deg); min-height:60px;">${m.name}</th>`
      ).join('');

      container.innerHTML = `
        ${subNavHtml}
        <div class="animate-slide-up" style="font-size:0.82rem;">

          <!-- Header -->
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1.2rem; flex-wrap:wrap; gap:0.8rem;">
            <div>
              <h2 style="font-size:1.1rem; font-weight:800; margin:0; display:flex; align-items:center; gap:0.4rem; color:var(--text-main);">
                <i class="lucide-key-round" style="color:var(--brand-green);"></i> RBAC Permissions Manager
              </h2>
              <p style="font-size:0.72rem; color:var(--text-muted); margin:0.2rem 0 0;">
                Configure module access for each role. Changes take effect immediately system-wide. Super Admin always has full access.
              </p>
            </div>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button class="btn btn-sm btn-outline" id="rbac-reset-btn" style="font-size:0.72rem; padding:0.3rem 0.7rem;">
                <i class="lucide-rotate-ccw"></i> Reset Defaults
              </button>
              <button class="btn btn-sm btn-primary" id="rbac-save-btn" style="font-size:0.72rem; padding:0.3rem 0.7rem;">
                <i class="lucide-save"></i> Save & Apply Permissions
              </button>
            </div>
          </div>

          <!-- Stats Cards -->
          <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:0.6rem; margin-bottom:1.2rem;">
            <div class="glass-card" style="padding:0.6rem 0.8rem; text-align:center;">
              <div style="font-size:1.4rem; font-weight:800; color:var(--brand-blue);">${Object.keys(roles).length}</div>
              <div style="font-size:0.65rem; color:var(--text-muted);">Active Roles</div>
            </div>
            <div class="glass-card" style="padding:0.6rem 0.8rem; text-align:center;">
              <div style="font-size:1.4rem; font-weight:800; color:var(--brand-green);">${allModules.length}</div>
              <div style="font-size:0.65rem; color:var(--text-muted);">System Modules</div>
            </div>
            <div class="glass-card" style="padding:0.6rem 0.8rem; text-align:center;">
              <div style="font-size:1.4rem; font-weight:800; color:var(--status-warning);">
                ${Object.values(roles).reduce((acc, r) => acc + (r.allowedParents || []).length, 0)}
              </div>
              <div style="font-size:0.65rem; color:var(--text-muted);">Total Permissions Granted</div>
            </div>
            <div class="glass-card" style="padding:0.6rem 0.8rem; text-align:center;">
              <div style="font-size:1.4rem; font-weight:800; color:var(--status-danger);">
                ${Object.values(roles).reduce((acc, r) => acc + (allModules.length - (r.allowedParents || []).length), 0)}
              </div>
              <div style="font-size:0.65rem; color:var(--text-muted);">Total Restrictions</div>
            </div>
          </div>

          <!-- Permissions Matrix Table -->
          <div class="glass-card" style="padding:0; overflow:hidden;">
            <div style="padding:0.7rem 1rem; border-bottom:1px solid var(--border-color); display:flex; align-items:center; gap:0.5rem; background:rgba(59,130,246,0.04);">
              <i class="lucide-table-2" style="color:var(--brand-blue);"></i>
              <strong style="font-size:0.8rem;">Role × Module Permission Matrix</strong>
              <span style="font-size:0.65rem; color:var(--text-muted); margin-left:auto;">✓ = Access Granted &nbsp; ☐ = No Access &nbsp; Locked = Super Admin (always full access)</span>
            </div>
            <div style="overflow-x:auto; max-height:500px; overflow-y:auto;">
              <table style="width:100%; border-collapse:collapse; min-width:900px;">
                <thead style="position:sticky; top:0; background:var(--card-bg); z-index:2;">
                  <tr>
                    <th style="padding:0.4rem 0.6rem; text-align:left; font-size:0.72rem; font-weight:700; color:var(--text-main); border-bottom:2px solid var(--border-color); white-space:nowrap; min-width:160px;">Role</th>
                    ${moduleHeaders}
                  </tr>
                </thead>
                <tbody id="rbac-matrix-tbody">
                  ${buildRoleRows()}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Role Legend Cards -->
          <div style="margin-top:1rem; display:grid; grid-template-columns:repeat(auto-fill, minmax(200px,1fr)); gap:0.5rem;">
            ${Object.entries(roles).map(([roleKey, roleData]) => {
              const color = roleColors[roleKey] || '#64748b';
              const count = roleKey === 'admin' ? allModules.length : (roleData.allowedParents || []).length;
              const pct = Math.round((count / allModules.length) * 100);
              return `
                <div class="glass-card" style="padding:0.6rem 0.8rem; border-left:3px solid ${color};">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.3rem;">
                    <span style="font-size:0.72rem; font-weight:700; color:${color};">${roleData.name}</span>
                    <span style="font-size:0.65rem; color:var(--text-muted);">${count}/${allModules.length}</span>
                  </div>
                  <div style="background:rgba(255,255,255,0.06); border-radius:4px; height:5px; overflow:hidden;">
                    <div style="width:${pct}%; height:100%; background:${color}; border-radius:4px; transition:width 0.4s;"></div>
                  </div>
                  <div style="font-size:0.6rem; color:var(--text-muted); margin-top:0.2rem;">${pct}% access coverage</div>
                </div>`;
            }).join('')}
          </div>

        </div>
      `;

      // Collect changes in-memory
      let pendingChanges = JSON.parse(JSON.stringify(roles));

      // Listen for individual checkbox toggle changes
      container.querySelectorAll('.rbac-perm-toggle').forEach(cb => {
        cb.addEventListener('change', () => {
          const role = cb.dataset.role;
          const mod = cb.dataset.module;
          if (!pendingChanges[role]) return;
          let parents = [...(pendingChanges[role].allowedParents || [])];
          if (cb.checked) {
            if (!parents.includes(mod)) parents.push(mod);
          } else {
            parents = parents.filter(p => p !== mod);
          }
          pendingChanges[role].allowedParents = parents;
        });
      });

      // Save & Apply button
      const saveBtn = container.querySelector('#rbac-save-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          saveRbacRoles(pendingChanges);
          db.log('Super Admin', 'RBAC Permissions Updated', `Permissions matrix saved and applied to all ${Object.keys(pendingChanges).length} roles`);
          alert('✅ RBAC Permissions saved and applied!\n\nAll role-based access controls have been updated system-wide. Users will see changes immediately.');
        });
      }

      // Reset Defaults button
      const resetBtn = container.querySelector('#rbac-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (confirm('Reset all permissions to factory defaults?\n\nThis will overwrite any custom role configurations.')) {
            localStorage.removeItem('ehos_rbac_roles');
            db.log('Super Admin', 'RBAC Reset to Defaults', 'All role permissions reset to factory default configuration');
            alert('✅ Permissions reset to defaults. Reloading Permissions Manager...');
            window.dispatchEvent(new CustomEvent('ehos_state_change_view', { detail: { view: 'admin-permissions' } }));
          }
        });
      }

      if (window.lucide) window.lucide.createIcons();
    });
  }

  // Attendance Clock-In Simulator Bindings
  if (activeView === 'admin-attendance') {
    const btnScanGps = container.querySelector('#btn-scan-gps');
    const btnScanFace = container.querySelector('#btn-scan-face');
    const btnClockInSubmit = container.querySelector('#btn-clock-in-submit');
    const selectStaff = container.querySelector('#select-clock-in-staff');

    let gpsVerified = false;
    let faceVerified = false;
    let currentCoords = '';

    if (btnScanGps) {
      btnScanGps.addEventListener('click', (e) => {
        e.preventDefault();
        const gpsStatus = container.querySelector('#gps-status-display');
        const radar = container.querySelector('#gps-radar-animation');
        
        if (gpsStatus) gpsStatus.innerHTML = `<span style="color:#FFA726;"><i class="lucide-refresh-cw animate-spin"></i> Reading telemetry satellite grids...</span>`;
        if (radar) radar.style.display = 'block';

        setTimeout(() => {
          gpsVerified = true;
          currentCoords = '0.3476, 32.5825';
          if (gpsStatus) gpsStatus.innerHTML = `<span style="color:var(--status-normal);"><i class="lucide-check-circle"></i> Lat: 0.3476, Lng: 32.5825 (HQ Geofence Verified)</span>`;
          if (radar) radar.style.display = 'none';
          checkSubmitReady();
        }, 1200);
      });
    }

    if (btnScanFace) {
      btnScanFace.addEventListener('click', (e) => {
        e.preventDefault();
        const faceStatus = container.querySelector('#face-status-display');
        const scanner = container.querySelector('#face-scanner-box');
        
        if (faceStatus) faceStatus.innerHTML = `<span style="color:#FFA726;"><i class="lucide-refresh-cw animate-spin"></i> Accessing camera scanner...</span>`;
        if (scanner) scanner.style.display = 'block';

        setTimeout(() => {
          faceVerified = true;
          if (faceStatus) faceStatus.innerHTML = `<span style="color:var(--status-normal);"><i class="lucide-check-circle"></i> Biometric Scan Matched (98.6% match score)</span>`;
          if (scanner) scanner.style.display = 'none';
          checkSubmitReady();
        }, 1500);
      });
    }

    const checkSubmitReady = () => {
      if (gpsVerified && faceVerified && btnClockInSubmit) {
        btnClockInSubmit.disabled = false;
      }
    };

    if (btnClockInSubmit) {
      btnClockInSubmit.addEventListener('click', (e) => {
        e.preventDefault();
        const staffId = selectStaff.value;
        const employee = db.get('employees', []).find(emp => emp.id === staffId);
        const name = employee ? employee.name : 'Unknown Employee';

        const logs = JSON.parse(localStorage.getItem('ehos_attendance_logs') || '[]');
        const timeNow = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        logs.unshift({
          empId: staffId,
          name: name,
          method: 'GPS & Face ID Scan',
          coords: `${currentCoords} (HQ)`,
          time: timeNow,
          status: 'On Time'
        });

        localStorage.setItem('ehos_attendance_logs', JSON.stringify(logs));
        db.log(name, 'GPS Geofence Clock-In', `Clocked in successfully via Biometric Check-In at coordinates ${currentCoords}`);
        
        alert(`Attendance Clock-In successful for ${name}!\nLogged securely to security audit register.`);
        renderAdmin(container, activeView);
      });
    }
  }

  // Attach dynamic sub-navigation listeners to handle tab routing
  container.querySelectorAll('.dashboard-sub-nav button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = btn.getAttribute('data-admin-view');
      localStorage.setItem('ehos_active_view', target);
      window.dispatchEvent(new CustomEvent('ehos_state_change_view', { detail: { view: target } }));
    });
  });
}
