// EHOS Receptionist Intake & Vitals Triage
import { db } from '../mockData.js?v=3';

export function renderReception(container) {
  const patients = db.getPatients();
  const activeView = localStorage.getItem('ehos_active_view') || 'patients-register';

  // --- INITIALIZE ROOMS & BEDS IN LOCAL STORAGE ---
  const defaultRooms = [
    { id: 'Room-101', name: 'General Consultation A', status: 'Occupied', doctor: 'Dr. Sarah Nabatanzi', patientName: 'Kintu Moses', patientId: 'PT-2026-0001' },
    { id: 'Room-102', name: 'Emergency Triage & Assessment', status: 'Available', doctor: 'Dr. Grace Atwine', patientName: null, patientId: null },
    { id: 'Room-103', name: 'Pediatrics Room', status: 'Available', doctor: 'Dr. James Ochen', patientName: null, patientId: null },
    { id: 'Room-104', name: 'Minor Surgery Unit', status: 'Occupied', doctor: 'Dr. Sarah Nabatanzi', patientName: 'Mugisha Emmanuel', patientId: 'PT-2026-0003' }
  ];

  const defaultBeds = [
    { id: 'Bed-01', ward: 'General Male Ward', status: 'Occupied', patientName: 'Kintu Moses', patientId: 'PT-2026-0001' },
    { id: 'Bed-02', ward: 'General Male Ward', status: 'Available', patientName: null, patientId: null },
    { id: 'Bed-03', ward: 'General Male Ward', status: 'Disinfection Pending', patientName: null, patientId: null },
    { id: 'Bed-04', ward: 'General Female Ward', status: 'Occupied', patientName: 'Nalwanga Proscovia', patientId: 'PT-2026-0002' },
    { id: 'Bed-05', ward: 'General Female Ward', status: 'Available', patientName: null, patientId: null },
    { id: 'Bed-06', ward: 'ICU (Intensive Care)', status: 'Occupied', patientName: 'Mugisha Emmanuel', patientId: 'PT-2026-0003' },
    { id: 'Bed-07', ward: 'ICU (Intensive Care)', status: 'Available', patientName: null, patientId: null }
  ];

  if (!localStorage.getItem('ehos_opd_rooms')) {
    localStorage.setItem('ehos_opd_rooms', JSON.stringify(defaultRooms));
  }
  if (!localStorage.getItem('ehos_ipd_beds')) {
    localStorage.setItem('ehos_ipd_beds', JSON.stringify(defaultBeds));
  }

  const opdRooms = JSON.parse(localStorage.getItem('ehos_opd_rooms'));
  const ipdBeds = JSON.parse(localStorage.getItem('ehos_ipd_beds'));

  // Triage pending lists
  const triageQueue = patients.filter(p => p.status === 'Triage Pending');
  const activeQueue = patients.filter(p => p.status !== 'Triage Pending');

  // -------------------------------------------------------------
  // VIEW 1: PATIENT REGISTRY & TRIAGE FORM
  // -------------------------------------------------------------
  if (activeView === 'patients-register' || activeView === 'patients-directory' || activeView === 'patients-search') {
    container.innerHTML = `
      <div class="reception-layout animate-fade-in">
        <div class="main-column">
          
          <!-- Registration Form Card -->
          <div class="form-card glass-card">
            <div class="card-header">
              <h3><i class="lucide-user-plus"></i> Patient Intake & Registration</h3>
              <span class="badge badge-indigo">Outpatient & Emergency Registration</span>
            </div>
            <p class="card-desc">Enter patient demographic data. Synced in real-time with National ID Registry system (NIRA).</p>
            
            <form id="patient-reg-form" class="medical-form">
              <div class="form-row">
                <div class="form-group">
                  <label for="reg-name">Full Name <span class="required">*</span></label>
                  <input type="text" id="reg-name" required placeholder="e.g. Mukasa Ronald" class="form-control">
                </div>
                <div class="form-group">
                  <label for="reg-phone">Phone Number <span class="required">*</span></label>
                  <input type="tel" id="reg-phone" required placeholder="e.g. +256 772 123456" class="form-control">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="reg-age">Age (Years) <span class="required">*</span></label>
                  <input type="number" id="reg-age" required min="0" max="120" placeholder="e.g. 32" class="form-control">
                </div>
                <div class="form-group">
                  <label for="reg-gender">Gender <span class="required">*</span></label>
                  <select id="reg-gender" required class="form-control select-premium">
                    <option value="" disabled selected>Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="reg-nin">National ID / NIN (Uganda)</label>
                  <input type="text" id="reg-nin" placeholder="e.g. CM85098124XYZ" class="form-control">
                </div>
                <div class="form-group">
                  <label for="reg-insurance">Insurance Carrier</label>
                  <select id="reg-insurance" class="form-control select-premium">
                    <option value="Cash / Mobile Money">Cash / Mobile Money</option>
                    <option value="Prudential Uganda">Prudential Uganda</option>
                    <option value="UAP Old Mutual">UAP Old Mutual</option>
                    <option value="Jubilee Insurance">Jubilee Insurance</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label for="reg-address">Residential Address <span class="required">*</span></label>
                <input type="text" id="reg-address" required placeholder="e.g. Kololo Hill Road, Kampala" class="form-control">
              </div>

              <div class="form-actions" style="margin-top: 1.5rem;">
                <button type="submit" class="btn btn-primary"><i class="lucide-check-circle"></i> Save Patient File</button>
                <button type="reset" class="btn btn-outline">Clear Form</button>
              </div>
            </form>
          </div>

          <!-- Digital Card Output -->
          <div id="patient-id-card-container"></div>

        </div>

        <!-- Sidebar Patient Triage queue -->
        <div class="sidebar-column">
          <div class="triage-queue-card glass-card">
            <div class="card-header">
              <h3><i class="lucide-activity"></i> Triage Intake Queue</h3>
              <span class="badge badge-danger" id="badge-triage-waiting">${triageQueue.length} Waiting</span>
            </div>
            <p class="card-desc">Registered outpatients awaiting vitals check before routing to treatment rooms.</p>
            
            <div class="queue-list" id="triage-waiting-list" style="margin-top: 1rem;">
              ${triageQueue.length === 0 ? `
                <div class="empty-state">
                  <i class="lucide-check-circle text-success"></i>
                  <p>All registered patients are triaged!</p>
                </div>
              ` : triageQueue.map(p => `
                <div class="queue-item">
                  <div class="queue-info">
                    <strong>${p.name}</strong>
                    <span>ID: ${p.id} | Age: ${p.age}</span>
                  </div>
                  <button class="btn btn-sm btn-triage" data-id="${p.id}" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;">
                    <i class="lucide-gauge"></i> Vitals
                  </button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Active Patients list -->
          <div class="triage-queue-card glass-card" style="margin-top: 1.5rem;">
            <div class="card-header">
              <h3><i class="lucide-users"></i> Patient Directory</h3>
            </div>
            <p class="card-desc">Active operations files verified for current node session.</p>
            <div class="queue-list" style="max-height: 250px; overflow-y: auto;">
              ${activeQueue.map(p => `
                <div class="queue-item status-${p.triageLevel?.toLowerCase() || 'green'}" style="display:flex; justify-content:space-between; align-items:center;">
                  <div class="queue-info">
                    <strong>${p.name}</strong>
                    <span>ID: ${p.id} | Status: <strong style="color:var(--brand-blue);">${p.status}</strong></span>
                  </div>
                  <div style="display:flex; align-items:center; gap:0.4rem;">
                    <span class="triage-indicator triage-${p.triageLevel?.toLowerCase() || 'green'}">${p.triageLevel || 'Green'}</span>
                    <button class="btn btn-xs btn-outline btn-share-patient" data-pid="${p.id}" style="padding: 0.2rem; border: none; background: rgba(255,255,255,0.06); border-radius: 4px; display:inline-flex; align-items:center;" title="Share File / Refer">
                      <i class="lucide-share-2" style="font-size: 0.7rem; color: var(--text-muted);"></i>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Triage Vitals Modal Dialog -->
      <div id="triage-modal" class="modal-container hidden">
        <div class="modal-content glass-card" style="width: 400px; padding: 2rem;">
          <div class="modal-header">
            <h3><i class="lucide-gauge"></i> Perform Vitals Triage</h3>
            <button class="btn-close-modal"><i class="lucide-x"></i></button>
          </div>
          <form id="triage-form" style="margin-top: 1rem; font-size:0.85rem;">
            <input type="hidden" id="triage-patient-id">
            
            <div class="form-row">
              <div class="form-group">
                <label for="vital-bp">Blood Pressure (mmHg) *</label>
                <input type="text" id="vital-bp" required placeholder="e.g. 120/80" class="form-control">
              </div>
              <div class="form-group">
                <label for="vital-hr">Heart Rate (BPM) *</label>
                <input type="number" id="vital-hr" required placeholder="e.g. 72" class="form-control">
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="vital-temp">Temperature (°C) *</label>
                <input type="number" id="vital-temp" step="0.1" required placeholder="e.g. 37.0" class="form-control">
              </div>
              <div class="form-group">
                <label for="vital-spo2">SpO2 (Oxygen %) *</label>
                <input type="number" id="vital-spo2" required placeholder="e.g. 98" class="form-control">
              </div>
            </div>

            <div class="form-group">
              <label for="vital-weight">Weight (kg)</label>
              <input type="number" id="vital-weight" placeholder="e.g. 70" class="form-control">
            </div>

            <div class="form-actions" style="margin-top: 1.5rem;">
              <button type="submit" class="btn btn-primary">Complete Triage</button>
              <button type="button" class="btn btn-outline btn-close-modal">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Bind Patient Form Submit
    const regForm = container.querySelector('#patient-reg-form');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#reg-name').value;
        const phone = container.querySelector('#reg-phone').value;
        const age = container.querySelector('#reg-age').value;
        const gender = container.querySelector('#reg-gender').value;
        const nin = container.querySelector('#reg-nin').value;
        const insurance = container.querySelector('#reg-insurance').value;
        const address = container.querySelector('#reg-address').value;

        const patient = db.addPatient({ name, phone, age, gender, nin, insurance, address, operator: 'receptionist_patience' });
        
        // Redraw card immediately
        const cardContainer = container.querySelector('#patient-id-card-container');
        if (cardContainer) {
          cardContainer.innerHTML = `
            <div class="patient-id-card glass-card" style="margin-top: 1.5rem; animation: modalSlideUp 0.3s;">
              <div class="card-logo-section">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: #ffffff; padding: 3px; display: inline-flex; align-items: center; justify-content: center; border: 1.5px solid var(--border-color); margin-right: 0.5rem;">
                  <img src="${localStorage.getItem('ehos_logo_url') || '/logo.png'}" alt="SmartCare Logo" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
                </div>
                <div>
                  <h4 style="margin: 0; color: #fff;">SmartCare EHOS</h4>
                  <span class="card-tag">ENTERPRISE HOSPITAL DIGITAL ID</span>
                </div>
              </div>
              
              <div class="card-body-section" style="display: flex; gap: 1rem; margin-top: 1rem;">
                <div class="card-photo-sim" style="width: 70px; height: 70px; border-radius: 6px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-color);">
                  <i class="lucide-user" style="font-size: 2.2rem; color: var(--text-muted);"></i>
                </div>
                <div class="card-details" style="font-size: 0.75rem; line-height: 1.3; color: #cbd5e1; flex-grow:1;">
                  <span class="p-id-label" style="font-size: 0.6rem; color: var(--brand-blue); font-weight: 700;">PATIENT RECREATION FILE</span>
                  <h3 style="margin: 0.1rem 0; font-size: 0.95rem; color:#fff;">${patient.name}</h3>
                  <p><strong>Patient ID:</strong> ${patient.id}</p>
                  <p><strong>NIN:</strong> ${patient.nin}</p>
                  <p><strong>Age/Gender:</strong> ${patient.age} / ${patient.gender}</p>
                </div>
                <div class="card-qr-sim" style="width: 60px; height: 60px;">
                  <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                    <rect x="0" y="0" width="100" height="100" fill="#ffffff" />
                    <rect x="5" y="5" width="25" height="25" fill="#0b1a29" />
                    <rect x="10" y="10" width="15" height="15" fill="#ffffff" />
                    <rect x="70" y="5" width="25" height="25" fill="#0b1a29" />
                    <rect x="75" y="10" width="15" height="15" fill="#ffffff" />
                    <rect x="5" y="70" width="25" height="25" fill="#0b1a29" />
                    <rect x="10" y="75" width="15" height="15" fill="#ffffff" />
                    <rect x="35" y="35" width="30" height="30" fill="#0b1a29" />
                  </svg>
                </div>
              </div>
            </div>
          `;
        }
        regForm.reset();
        renderReception(container);
      });
    }

    // Modal dialog hooks
    const triageModal = container.querySelector('#triage-modal');
    const triageForm = container.querySelector('#triage-form');

    container.querySelectorAll('.btn-triage').forEach(btn => {
      btn.addEventListener('click', () => {
        const patientId = btn.getAttribute('data-id');
        container.querySelector('#triage-patient-id').value = patientId;
        
        container.querySelector('#vital-bp').value = '120/80';
        container.querySelector('#vital-hr').value = '72';
        container.querySelector('#vital-temp').value = '37.0';
        container.querySelector('#vital-spo2').value = '98';
        container.querySelector('#vital-weight').value = '70';

        triageModal.classList.remove('hidden');
      });
    });

    container.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        triageModal.classList.add('hidden');
        triageForm.reset();
      });
    });

    if (triageForm) {
      triageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const patientId = container.querySelector('#triage-patient-id').value;
        const bp = container.querySelector('#vital-bp').value;
        const hr = container.querySelector('#vital-hr').value;
        const temp = container.querySelector('#vital-temp').value;
        const spo2 = container.querySelector('#vital-spo2').value;
        const weight = container.querySelector('#vital-weight').value;

        db.updatePatientVitals(patientId, { bp, hr, temp, spo2, weight }, 'receptionist_patience');
        triageModal.classList.add('hidden');
        triageForm.reset();
        renderReception(container);
      });
    }
  }

  // -------------------------------------------------------------
  // VIEW 2: OPD CONSULTATION & TREATMENT ROOMS BOARD
  // -------------------------------------------------------------
  else if (activeView.startsWith('opd')) {
    const doctorsWaiting = patients.filter(p => p.status === 'Waiting for Doctor');

    container.innerHTML = `
      <div class="reception-layout animate-fade-in" style="font-size: 0.85rem;">
        <div class="main-column" style="grid-column: span 2;">
          
          <div class="glass-card">
            <div class="card-header">
              <h3><i class="lucide-door-closed"></i> Outpatient Clinic (OPD) Treatment Rooms</h3>
              <span class="badge badge-indigo">${opdRooms.length} Active Rooms</span>
            </div>
            <p class="card-desc">Assign triaged patients to doctors in consultation rooms. Track patient-clinician appointments.</p>
            
            <div class="rooms-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-top: 1.5rem;">
              ${opdRooms.map(room => {
                const isOccupied = room.status === 'Occupied';
                return `
                  <div class="room-card glass-card" style="border-left: 4px solid ${isOccupied ? 'var(--status-danger)' : 'var(--status-normal)'}; padding: 1.2rem; transition: transform 0.2s;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem;">
                      <strong style="font-size: 1rem; color: #fff;"><i class="lucide-home"></i> ${room.name} (${room.id})</strong>
                      <span class="badge ${isOccupied ? 'badge-danger' : 'badge-success'}" style="text-transform: uppercase;">${room.status}</span>
                    </div>
                    <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 0.8rem;">
                      <div><strong>Assigned Doctor:</strong> ${room.doctor}</div>
                      ${isOccupied ? `
                        <div style="margin-top: 0.3rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 4px; padding: 0.4rem;">
                          <strong>Patient:</strong> ${room.patientName} (${room.patientId})
                        </div>
                      ` : `
                        <div style="margin-top: 0.3rem; color: var(--status-normal);">Ready for next consultation</div>
                      `}
                    </div>
                    <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
                      ${isOccupied ? `
                        <button class="btn btn-xs btn-outline btn-free-room" data-room-id="${room.id}" style="border-color: var(--status-danger); color: var(--status-danger);">
                          Discharge Patient
                        </button>
                      ` : `
                        <button class="btn btn-xs btn-primary btn-assign-room" data-room-id="${room.id}" ${doctorsWaiting.length === 0 ? 'disabled' : ''}>
                          Assign Patient
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Room Assignment Dialog -->
          <div id="room-assign-modal" class="modal-container hidden">
            <div class="modal-content glass-card" style="width: 380px; padding: 2rem;">
              <div class="modal-header">
                <h3>Route Patient to Room</h3>
                <button class="btn-close-modal"><i class="lucide-x"></i></button>
              </div>
              <form id="room-assign-form" style="margin-top: 1rem;">
                <input type="hidden" id="assign-room-id">
                <div class="form-group" style="margin-bottom: 1.2rem;">
                  <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Select Waiting Patient *</label>
                  <select id="assign-patient-select" required class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
                    ${doctorsWaiting.map(p => `<option value="${p.id}">${p.name} (${p.id} - Temp ${p.vitals?.temp}°C)</option>`).join('')}
                  </select>
                </div>
                <div class="form-actions">
                  <button type="submit" class="btn btn-primary">Assign Doctor Consultation</button>
                  <button type="button" class="btn btn-outline btn-close-modal">Cancel</button>
                </div>
              </form>
            </div>
          </div>

        </div>

        <!-- Sidebar OPD Patient Waiting Queue -->
        <div class="sidebar-column">
          <div class="triage-queue-card glass-card">
            <div class="card-header">
              <h3><i class="lucide-clock"></i> OPD Waitlist</h3>
              <span class="badge badge-warning">${doctorsWaiting.length} Waiting</span>
            </div>
            <p class="card-desc">Patients successfully triaged and waiting to be assigned to treatment rooms.</p>
            <div class="queue-list" style="margin-top: 1rem;">
              ${doctorsWaiting.length === 0 ? `
                <div class="empty-state">
                  <i class="lucide-smile"></i>
                  <p>Waitlist is clear!</p>
                </div>
              ` : doctorsWaiting.map(p => `
                <div class="queue-item status-${p.triageLevel.toLowerCase()}">
                  <div class="queue-info">
                    <strong>${p.name}</strong>
                    <span>ID: ${p.id} | Temp: ${p.vitals?.temp || 'N/A'}°C | BP: ${p.vitals?.bp || 'N/A'}</span>
                  </div>
                  <span class="triage-indicator triage-${p.triageLevel.toLowerCase()}">${p.triageLevel}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    // OPD Modal Bindings
    const assignModal = container.querySelector('#room-assign-modal');
    const assignForm = container.querySelector('#room-assign-form');

    container.querySelectorAll('.btn-assign-room').forEach(btn => {
      btn.addEventListener('click', () => {
        const roomId = btn.getAttribute('data-room-id');
        container.querySelector('#assign-room-id').value = roomId;
        assignModal.classList.remove('hidden');
      });
    });

    container.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        assignModal.classList.add('hidden');
      });
    });

    if (assignForm) {
      assignForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const roomId = container.querySelector('#assign-room-id').value;
        const patientId = container.querySelector('#assign-patient-select').value;
        const pObj = patients.find(p => p.id === patientId);

        if (pObj) {
          const roomIdx = opdRooms.findIndex(r => r.id === roomId);
          if (roomIdx !== -1) {
            opdRooms[roomIdx].status = 'Occupied';
            opdRooms[roomIdx].patientName = pObj.name;
            opdRooms[roomIdx].patientId = pObj.id;
            localStorage.setItem('ehos_opd_rooms', JSON.stringify(opdRooms));

            // Update patient status
            pObj.status = 'In Consultation';
            db.savePatients(patients);

            db.log('Receptionist', 'Assign OPD Room', `Routed patient ${pObj.name} to ${opdRooms[roomIdx].name}`);
          }
        }
        assignModal.classList.add('hidden');
        renderReception(container);
      });
    }

    container.querySelectorAll('.btn-free-room').forEach(btn => {
      btn.addEventListener('click', () => {
        const roomId = btn.getAttribute('data-room-id');
        const roomIdx = opdRooms.findIndex(r => r.id === roomId);
        if (roomIdx !== -1) {
          const patId = opdRooms[roomIdx].patientId;
          const pObj = patients.find(p => p.id === patId);
          if (pObj) {
            pObj.status = 'Consultation Completed';
            db.savePatients(patients);
          }

          opdRooms[roomIdx].status = 'Available';
          opdRooms[roomIdx].patientName = null;
          opdRooms[roomIdx].patientId = null;
          localStorage.setItem('ehos_opd_rooms', JSON.stringify(opdRooms));

          db.log('Receptionist', 'Clear OPD Room', `Discharged patient from room ${roomId}`);
          renderReception(container);
        }
      });
    });
  }

  // -------------------------------------------------------------
  // VIEW 3: IPD INPATIENT WARD BEDS OCCUPANCY MAP
  // -------------------------------------------------------------
  else if (activeView.startsWith('ipd')) {
    // Patients who can be admitted (anyone triaged yellow/red or completed consultation)
    const candidates = patients.filter(p => p.status === 'Consultation Completed' || p.status === 'Waiting for Doctor' || p.status === 'In Consultation');

    container.innerHTML = `
      <div class="reception-layout animate-fade-in" style="font-size: 0.85rem;">
        <div class="main-column" style="grid-column: span 2;">
          
          <div class="glass-card">
            <div class="card-header" style="justify-content: space-between;">
              <h3><i class="lucide-bed"></i> Inpatient (IPD) Ward Bed Occupancy Grid</h3>
              <div style="display: flex; gap: 0.8rem; font-size: 0.75rem;">
                <span style="display: flex; align-items: center; gap: 0.2rem;"><span class="indicator-green" style="display:inline-block; width:8px; height:8px;"></span> Available</span>
                <span style="display: flex; align-items: center; gap: 0.2rem;"><span class="indicator-red" style="display:inline-block; width:8px; height:8px;"></span> Occupied</span>
                <span style="display: flex; align-items: center; gap: 0.2rem;"><span style="display:inline-block; width:8px; height:8px; background:#FFB74D; border-radius:50%;"></span> Disinfection</span>
              </div>
            </div>
            <p class="card-desc">Track ward bed allocations, intensive care occupancy levels, and discharge procedures.</p>
            
            <!-- Bed Map visual grid layout -->
            <div style="margin-top: 1.5rem;">
              
              <!-- General Male Ward -->
              <h4 style="margin-bottom: 0.5rem; color: #fff; font-size: 0.9rem;"><i class="lucide-users"></i> General Male Ward</h4>
              <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.8rem; margin-bottom: 1.5rem;">
                ${ipdBeds.filter(b => b.ward === 'General Male Ward').map(bed => buildBedCardHtml(bed, candidates)).join('')}
              </div>

              <!-- General Female Ward -->
              <h4 style="margin-bottom: 0.5rem; color: #fff; font-size: 0.9rem;"><i class="lucide-users"></i> General Female Ward</h4>
              <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.8rem; margin-bottom: 1.5rem;">
                ${ipdBeds.filter(b => b.ward === 'General Female Ward').map(bed => buildBedCardHtml(bed, candidates)).join('')}
              </div>

              <!-- Intensive Care ICU -->
              <h4 style="margin-bottom: 0.5rem; color: #fff; font-size: 0.9rem;"><i class="lucide-alert-octagon"></i> ICU (Intensive Care Unit)</h4>
              <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.8rem;">
                ${ipdBeds.filter(b => b.ward.startsWith('ICU')).map(bed => buildBedCardHtml(bed, candidates)).join('')}
              </div>

            </div>
          </div>

          <!-- Bed Admission popup Modal -->
          <div id="bed-assign-modal" class="modal-container hidden">
            <div class="modal-content glass-card" style="width: 380px; padding: 2rem;">
              <div class="modal-header">
                <h3>Admit Inpatient Patient</h3>
                <button class="btn-close-modal"><i class="lucide-x"></i></button>
              </div>
              <form id="bed-assign-form" style="margin-top: 1rem;">
                <input type="hidden" id="assign-bed-id">
                <div class="form-group" style="margin-bottom: 1.2rem;">
                  <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Select Patient for Admission *</label>
                  <select id="admit-patient-select" required class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
                    ${candidates.map(p => `<option value="${p.id}">${p.name} (${p.id} - ${p.status})</option>`).join('')}
                  </select>
                </div>
                <div class="form-actions">
                  <button type="submit" class="btn btn-primary">Allocate Ward Bed</button>
                  <button type="button" class="btn btn-outline btn-close-modal">Cancel</button>
                </div>
              </form>
            </div>
          </div>

        </div>

        <!-- Sidebar IPD Details Summary Column -->
        <div class="sidebar-column">
          <div class="triage-queue-card glass-card">
            <div class="card-header">
              <h3><i class="lucide-clipboard-check"></i> IPD Summary</h3>
            </div>
            <div style="margin-top: 1rem; font-size: 0.8rem; line-height: 1.6;">
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:0.4rem;">
                <span>Total Beds Available</span>
                <strong>${ipdBeds.filter(b => b.status === 'Available').length} / ${ipdBeds.length}</strong>
              </div>
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-top:0.4rem; padding-bottom:0.4rem;">
                <span>Bed Occupancy Rate</span>
                <strong style="color:var(--brand-blue);">${Math.round((ipdBeds.filter(b => b.status === 'Occupied').length / ipdBeds.length) * 100)}%</strong>
              </div>
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-top:0.4rem; padding-bottom:0.4rem;">
                <span>Disinfection Pending</span>
                <strong style="color:#FFA726;">${ipdBeds.filter(b => b.status === 'Disinfection Pending').length} Beds</strong>
              </div>
              <div style="display:flex; justify-content:space-between; padding-top:0.4rem;">
                <span>Admissions Candidates</span>
                <strong>${candidates.length} Patients</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Bed Assign Actions binding
    const bedModal = container.querySelector('#bed-assign-modal');
    const bedForm = container.querySelector('#bed-assign-form');

    container.querySelectorAll('.btn-assign-bed').forEach(btn => {
      btn.addEventListener('click', () => {
        const bedId = btn.getAttribute('data-bed-id');
        container.querySelector('#assign-bed-id').value = bedId;
        bedModal.classList.remove('hidden');
      });
    });

    container.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        bedModal.classList.add('hidden');
      });
    });

    if (bedForm) {
      bedForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const bedId = container.querySelector('#assign-bed-id').value;
        const patientId = container.querySelector('#admit-patient-select').value;
        const pObj = patients.find(p => p.id === patientId);

        if (pObj) {
          const bedIdx = ipdBeds.findIndex(b => b.id === bedId);
          if (bedIdx !== -1) {
            ipdBeds[bedIdx].status = 'Occupied';
            ipdBeds[bedIdx].patientName = pObj.name;
            ipdBeds[bedIdx].patientId = pObj.id;
            localStorage.setItem('ehos_ipd_beds', JSON.stringify(ipdBeds));

            pObj.status = 'Inpatient Admitted';
            db.savePatients(patients);

            db.log('Receptionist', 'Admit Patient', `Admitted patient ${pObj.name} to ${ipdBeds[bedIdx].ward} bed ${bedId}`);
          }
        }
        bedModal.classList.add('hidden');
        renderReception(container);
      });
    }

    container.querySelectorAll('.btn-free-bed').forEach(btn => {
      btn.addEventListener('click', () => {
        const bedId = btn.getAttribute('data-bed-id');
        const bedIdx = ipdBeds.findIndex(b => b.id === bedId);
        if (bedIdx !== -1) {
          const patId = ipdBeds[bedIdx].patientId;
          const pObj = patients.find(p => p.id === patId);
          if (pObj) {
            pObj.status = 'Discharged';
            db.savePatients(patients);
          }

          ipdBeds[bedIdx].status = 'Disinfection Pending';
          ipdBeds[bedIdx].patientName = null;
          ipdBeds[bedIdx].patientId = null;
          localStorage.setItem('ehos_ipd_beds', JSON.stringify(ipdBeds));

          db.log('Receptionist', 'Discharge Patient', `Discharged patient from bed ${bedId}, marked for cleaning`);
          renderReception(container);
        }
      });
    });

    container.querySelectorAll('.btn-clean-bed').forEach(btn => {
      btn.addEventListener('click', () => {
        const bedId = btn.getAttribute('data-bed-id');
        const bedIdx = ipdBeds.findIndex(b => b.id === bedId);
        if (bedIdx !== -1) {
          ipdBeds[bedIdx].status = 'Available';
          localStorage.setItem('ehos_ipd_beds', JSON.stringify(ipdBeds));
          db.log('Receptionist', 'Complete Bed Cleaning', `Completed sanitation for bed ${bedId}, now available`);
          renderReception(container);
        }
      });
    });
  }
}

// Bed Card builder helper
function buildBedCardHtml(bed, candidates) {
  let bgColor = 'rgba(255,255,255,0.03)';
  let borderColor = 'var(--border-color)';
  let statusBadge = '';
  let actions = '';

  if (bed.status === 'Available') {
    bgColor = 'rgba(9, 130, 62, 0.05)';
    borderColor = 'rgba(9, 130, 62, 0.3)';
    statusBadge = `<span class="badge badge-success" style="font-size:0.65rem;">Available</span>`;
    actions = `<button class="btn btn-xs btn-primary btn-assign-bed" data-bed-id="${bed.id}" ${candidates.length === 0 ? 'disabled' : ''} style="width:100%; margin-top:0.4rem; padding:0.2rem 0.4rem; font-size:0.7rem;">Admit</button>`;
  } else if (bed.status === 'Occupied') {
    bgColor = 'rgba(239, 83, 80, 0.05)';
    borderColor = 'rgba(239, 83, 80, 0.3)';
    statusBadge = `<span class="badge badge-danger" style="font-size:0.65rem;">Occupied</span>`;
    actions = `<button class="btn btn-xs btn-outline btn-free-bed" data-bed-id="${bed.id}" style="width:100%; margin-top:0.4rem; padding:0.2rem 0.4rem; border-color:var(--status-danger); color:var(--status-danger); font-size:0.7rem;">Discharge</button>`;
  } else {
    // Disinfection Pending
    bgColor = 'rgba(255, 183, 77, 0.05)';
    borderColor = 'rgba(255, 183, 77, 0.3)';
    statusBadge = `<span class="badge" style="background:#FFA726; color:#fff; font-size:0.65rem;">Sanitation</span>`;
    actions = `<button class="btn btn-xs btn-outline btn-clean-bed" data-bed-id="${bed.id}" style="width:100%; margin-top:0.4rem; padding:0.2rem 0.4rem; border-color:#FFA726; color:#FFA726; font-size:0.7rem;">Cleaned</button>`;
  }

  return `
    <div class="bed-block glass-card" style="background: ${bgColor}; border: 1px solid ${borderColor}; padding: 0.8rem; border-radius: 6px; text-align: center;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.3rem;">
        <span style="font-weight:700; color:#fff; font-size:0.8rem;"><i class="lucide-bed" style="font-size:0.75rem;"></i> ${bed.id}</span>
        ${statusBadge}
      </div>
      <div style="font-size: 0.7rem; color: var(--text-muted); text-align: left; height:34px; overflow:hidden; line-height:1.3;">
        ${bed.status === 'Occupied' ? `
          <strong>Patient:</strong> ${bed.patientName}
        ` : bed.status === 'Available' ? 'Ready for intake' : 'Sanitation Required'}
      </div>
      ${actions}
    </div>
  `;
}
