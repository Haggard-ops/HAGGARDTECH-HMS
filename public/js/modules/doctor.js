// EHOS Electronic Medical Records (EMR) & Clinical Portal
import { db } from '../mockData.js';

export function renderDoctor(container) {
  const patients = db.getPatients();
  const inventory = db.getInventory();

  // Patients waiting for doctor
  const waitingPatients = patients.filter(p => p.status === 'Waiting for Doctor' || p.status === 'In Consultation');
  
  // Selected Patient (default to first waiting or first overall)
  let activePatientId = localStorage.getItem('ehos_active_doctor_patient') || waitingPatients[0]?.id || '';
  let patient = patients.find(p => p.id === activePatientId) || waitingPatients[0] || patients[0];

  // AI Diagnostic assistant warnings
  let aiAlerts = [];
  if (patient && patient.vitals) {
    const temp = parseFloat(patient.vitals.temp);
    const spo2 = parseInt(patient.vitals.spo2);
    const bpSystolic = parseInt(patient.vitals.bp.split('/')[0]);

    if (temp >= 38.5) aiAlerts.push(`High fever detected (${temp}°C). malaria test recommended.`);
    if (spo2 < 95) aiAlerts.push(`Mild hypoxia risk SpO2 (${spo2}%). Monitor respiration.`);
    if (bpSystolic > 140) aiAlerts.push(`Elevated systolic blood pressure (${patient.vitals.bp} mmHg).`);
  }

  container.innerHTML = `
    <div class="doctor-layout animate-fade-in">
      
      <!-- Patient Queue Panel -->
      <div class="doctor-queue-card glass-card">
        <div class="card-header">
          <h3><i class="lucide-users"></i> Clinic Queue</h3>
          <span class="badge badge-indigo">${waitingPatients.length} Waiting</span>
        </div>
        <div class="queue-list">
          ${waitingPatients.length === 0 ? `
            <div class="empty-state">
              <i class="lucide-check-circle text-success"></i>
              <p>No patients in queue.</p>
            </div>
          ` : waitingPatients.map(p => `
            <div class="queue-item ${p.id === patient?.id ? 'active' : ''}" data-id="${p.id}">
              <div class="queue-info">
                <strong>${p.name}</strong>
                <span>ID: ${p.id} | ${p.age} yrs | ${p.gender}</span>
              </div>
              <span class="triage-pill triage-${p.triageLevel.toLowerCase()}">${p.triageLevel}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Main EMR / Consultation Portal -->
      <div class="doctor-emr-panel">
        ${!patient ? `
          <div class="glass-card emr-empty-card">
            <i class="lucide-stethoscope"></i>
            <h2>Select a Patient from the Queue</h2>
            <p>Select a patient to review their Electronic Medical Records (EMR), log vitals, order lab tests, and write digital prescriptions.</p>
          </div>
        ` : `
          <!-- EMR Header -->
          <div class="emr-patient-header glass-card animate-slide-up">
            <div class="patient-profile-block" style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
              <div style="display: flex; align-items: center; gap: 1rem;">
                <div class="profile-avatar">${patient.name.split(' ').map(n => n[0]).join('')}</div>
                <div>
                  <h2>${patient.name}</h2>
                  <div class="profile-sub-badges">
                    <span><strong>ID:</strong> ${patient.id}</span>
                    <span>•</span>
                    <span><strong>NIN:</strong> ${patient.nin}</span>
                    <span>•</span>
                    <span><strong>Insurance:</strong> ${patient.insurance}</span>
                  </div>
                </div>
              </div>
              <div>
                <button class="btn btn-xs btn-outline btn-share-patient" data-pid="${patient.id}" style="display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.3rem 0.6rem; font-size: 0.75rem; border-radius: 6px; border-color: rgba(255,255,255,0.15);">
                  <i class="lucide-share-2" style="font-size: 0.8rem; color: var(--brand-blue);"></i> Share File / Refer
                </button>
              </div>
            </div>
            
            <div class="vitals-strip">
              <div class="vital-item ${parseFloat(patient.vitals?.temp) >= 38 ? 'abnormal' : ''}">
                <span class="v-label">TEMP</span>
                <span class="v-val">${patient.vitals?.temp || '--'} °C</span>
              </div>
              <div class="vital-item ${parseInt(patient.vitals?.heartRate) > 90 ? 'abnormal' : ''}">
                <span class="v-label">HEART RATE</span>
                <span class="v-val">${patient.vitals?.heartRate || '--'} BPM</span>
              </div>
              <div class="vital-item ${parseInt(patient.vitals?.bp?.split('/')[0]) >= 140 ? 'abnormal' : ''}">
                <span class="v-label">BLOOD PRESSURE</span>
                <span class="v-val">${patient.vitals?.bp || '--'}</span>
              </div>
              <div class="vital-item ${parseInt(patient.vitals?.spo2) < 95 ? 'abnormal' : ''}">
                <span class="v-label">SPO2</span>
                <span class="v-val">${patient.vitals?.spo2 || '--'}%</span>
              </div>
              <div class="vital-item">
                <span class="v-label">WEIGHT</span>
                <span class="v-val">${patient.vitals?.weight || '--'} kg</span>
              </div>
            </div>
          </div>

          <!-- AI Assistant Alerts -->
          ${aiAlerts.length > 0 ? `
            <div class="ai-clinical-alerts glass-card animate-slide-up">
              <div class="alert-icon"><i class="lucide-brain"></i></div>
              <div class="alert-messages">
                <strong>AI Clinical Decision Support warnings:</strong>
                <ul>
                  ${aiAlerts.map(msg => `<li>${msg}</li>`).join('')}
                </ul>
              </div>
            </div>
          ` : ''}

          <!-- EMR Body Tabs -->
          <div class="emr-content-grid animate-slide-up">
            
            <!-- Left: Consultation Notes Form -->
            <div class="consultation-notes-card glass-card">
              <h3><i class="lucide-edit-3"></i> Clinical Consultation</h3>
              <p class="card-desc">Enter consultation findings, diagnosis notes, and physical exam details.</p>
              
              <div class="form-group" style="position: relative;">
                <div class="dictation-header">
                  <label for="consult-notes">Clinical Notes</label>
                  <button class="btn btn-xs btn-outline btn-dictate" id="btn-dictation">
                    <i class="lucide-mic"></i> Voice Dictation
                  </button>
                </div>
                <textarea id="consult-notes" rows="6" placeholder="Type clinical findings here or click 'Voice Dictation' to simulate..." class="form-control text-notes"></textarea>
                
                <!-- Dictation Wave Animation overlay -->
                <div id="dictation-wave" class="dictation-wave-overlay hidden">
                  <div class="wave-anim">
                    <div class="bar"></div>
                    <div class="bar"></div>
                    <div class="bar"></div>
                    <div class="bar"></div>
                    <div class="bar"></div>
                  </div>
                  <span>Transcribing speech in real-time...</span>
                </div>
              </div>

              <!-- Lab Orders -->
              <div class="orders-group">
                <h4><i class="lucide-test-tube"></i> Order Laboratory Tests</h4>
                <div class="lab-checkbox-grid">
                  <label class="checkbox-premium">
                    <input type="checkbox" name="lab-order" value="Complete Blood Count (CBC)">
                    <span>CBC (Hematology)</span>
                  </label>
                  <label class="checkbox-premium">
                    <input type="checkbox" name="lab-order" value="Malaria Rapid Diagnostic Test (RDT)">
                    <span>Malaria RDT</span>
                  </label>
                  <label class="checkbox-premium">
                    <input type="checkbox" name="lab-order" value="Urinalysis (Dipstick & Micro)">
                    <span>Urinalysis</span>
                  </label>
                  <label class="checkbox-premium">
                    <input type="checkbox" name="lab-order" value="Lipid Profile Test">
                    <span>Lipid Profile</span>
                  </label>
                </div>
              </div>

              <!-- Prescription Drawer -->
              <div class="orders-group">
                <h4><i class="lucide-pill"></i> Digital Prescription Dispenser</h4>
                <div class="form-row">
                  <div class="form-group">
                    <label>Prescribe Drug</label>
                    <select id="rx-drug" class="form-control select-premium">
                      <option value="" disabled selected>Select from Inventory</option>
                      ${inventory.map(item => `<option value="${item.name}">${item.name} (Stock: ${item.stock})</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Dosage</label>
                    <input type="text" id="rx-dosage" placeholder="e.g. 1x3 tabs, 8hrly" class="form-control">
                  </div>
                  <div class="form-group">
                    <label>Duration</label>
                    <input type="text" id="rx-duration" placeholder="e.g. 3 days" class="form-control">
                  </div>
                </div>
                <button type="button" class="btn btn-xs btn-outline btn-add-rx" id="btn-add-rx-list">
                  <i class="lucide-plus"></i> Queue Prescription
                </button>
                
                <!-- Added Prescription Queue -->
                <div class="added-rx-queue mt-2" id="temp-rx-list"></div>
              </div>

              <div class="form-actions" style="margin-top: 1.5rem;">
                <button class="btn btn-primary" id="btn-submit-consult"><i class="lucide-check-circle"></i> Save Consultation & EMR Updates</button>
              </div>
            </div>

            <!-- Right: Patient EMR History & Lab Reports Timeline -->
            <div class="emr-timeline-card glass-card">
              <h3><i class="lucide-history"></i> Electronic Health Timeline</h3>
              <p class="card-desc">Chronological health history, previous clinical notes, and laboratory findings.</p>
              
              <div class="timeline">
                <!-- Current Pending Tasks -->
                ${patient.labTests.length > 0 || patient.prescriptions.length > 0 ? `
                  <div class="timeline-group">
                    <div class="timeline-marker pending"></div>
                    <div class="timeline-content">
                      <h4 class="text-indigo">Active Orders (Current Visit)</h4>
                      
                      ${patient.labTests.map(test => `
                        <div class="timeline-mini-item">
                          <span class="mini-tag blue">Lab Order</span>
                          <strong>${test.testName}</strong>
                          <span class="mini-status ${test.status.toLowerCase()}">${test.status}</span>
                          ${test.results ? `
                            <div class="mini-results-pane">
                              <p><strong>Result:</strong> ${test.results.value} (${test.results.parameter})</p>
                              <span class="text-xs">Completed: ${test.completedDate} by ${test.operator}</span>
                            </div>
                          ` : ''}
                        </div>
                      `).join('')}

                      ${patient.prescriptions.map(rx => `
                        <div class="timeline-mini-item">
                          <span class="mini-tag green">Prescription</span>
                          <strong>${rx.drugName}</strong> - ${rx.dosage} (${rx.duration})
                          <span class="mini-status ${rx.status.toLowerCase()}">${rx.status}</span>
                        </div>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}

                <!-- Historical consultations -->
                ${patient.history.length === 0 ? `
                  <div class="empty-state">
                    <i class="lucide-folder-open"></i>
                    <p>No historical medical records found for this patient.</p>
                  </div>
                ` : patient.history.map(item => `
                  <div class="timeline-group">
                    <div class="timeline-marker"></div>
                    <div class="timeline-content">
                      <div class="timeline-header-row">
                        <h4>${item.diagnosis}</h4>
                        <span class="timeline-date">${item.date}</span>
                      </div>
                      <span class="doctor-signature">Recorded by: <strong>${item.doctor}</strong> | ${item.type}</span>
                      <p class="timeline-notes">${item.notes}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>
        `}
      </div>

    </div>
  `;

  // Attach event handlers
  if (!patient) return;

  // Queue click switching
  container.querySelectorAll('.doctor-queue-card .queue-item').forEach(item => {
    item.addEventListener('click', () => {
      const pid = item.getAttribute('data-id');
      localStorage.setItem('ehos_active_doctor_patient', pid);
      renderDoctor(container);
    });
  });

  // Simulated Voice Dictation
  const btnDictate = container.querySelector('#btn-dictation');
  const dictationWave = container.querySelector('#dictation-wave');
  const consultNotes = container.querySelector('#consult-notes');

  btnDictate.addEventListener('click', () => {
    btnDictate.disabled = true;
    dictationWave.classList.remove('hidden');

    // Simulate dictation speech processing
    setTimeout(() => {
      const dictatedText = `Patient presents with complaints of persistent high-grade fever, headache, and joint pain for 3 days. Triage indicates elevated temperature of ${patient.vitals?.temp || '39.4'}°C and mild tachycardia. Suspect acute malaria. Recommended Malaria RDT and Complete Blood Count (CBC). Prescribing Coartem antimalarial treatment.`;
      
      consultNotes.value = (consultNotes.value ? consultNotes.value + '\n\n' : '') + dictatedText;
      
      dictationWave.classList.add('hidden');
      btnDictate.disabled = false;
      db.log('doctor_jane', 'Voice Dictation', `Dictation transcribed for patient ${patient.name}`);
    }, 3000);
  });

  // Temporary list to hold prescriptions added during consultation
  const tempRxList = [];
  const btnAddRx = container.querySelector('#btn-add-rx-list');
  const tempRxContainer = container.querySelector('#temp-rx-list');

  const renderTempRx = () => {
    tempRxContainer.innerHTML = tempRxList.map((rx, idx) => `
      <div class="temp-rx-item">
        <span><strong>${rx.drugName}</strong> - ${rx.dosage} (${rx.duration})</span>
        <button class="btn btn-xs btn-link text-danger btn-remove-temp-rx" data-idx="${idx}"><i class="lucide-trash"></i></button>
      </div>
    `).join('');

    // Attach removes
    tempRxContainer.querySelectorAll('.btn-remove-temp-rx').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-idx'));
        tempRxList.splice(idx, 1);
        renderTempRx();
      });
    });
  };

  btnAddRx.addEventListener('click', () => {
    const drugName = container.querySelector('#rx-drug').value;
    const dosage = container.querySelector('#rx-dosage').value;
    const duration = container.querySelector('#rx-duration').value;

    if (!drugName || !dosage || !duration) {
      alert('Please fill out all prescription fields.');
      return;
    }

    tempRxList.push({ drugName, dosage, duration });
    renderTempRx();

    // Clear inputs
    container.querySelector('#rx-drug').value = '';
    container.querySelector('#rx-dosage').value = '';
    container.querySelector('#rx-duration').value = '';
  });

  // Submit Consultation
  const btnSubmit = container.querySelector('#btn-submit-consult');
  btnSubmit.addEventListener('click', () => {
    const notesText = consultNotes.value;
    if (!notesText && tempRxList.length === 0) {
      alert('Please enter clinical notes or prescribe drugs.');
      return;
    }

    const doctorName = 'Dr. Jane Namubiru';

    // 1. Save note if exists
    if (notesText) {
      db.addClinicalNote(patient.id, notesText, doctorName);
    }

    // 2. Save prescriptions
    tempRxList.forEach(rx => {
      db.addPrescription(patient.id, rx, doctorName);
    });

    // 3. Save lab test orders
    const checkboxes = container.querySelectorAll('input[name="lab-order"]:checked');
    checkboxes.forEach(cb => {
      db.orderLabTest(patient.id, cb.value, doctorName);
    });

    // 4. Update status and log audit
    patient.status = 'Consulted / Directives Issued';
    db.savePatients(patients); // Save patient status updates

    alert(`Consultation submitted! Clinical history updated, and directives sent to Pharmacy & Lab modules.`);
    
    // Clear and redraw
    localStorage.removeItem('ehos_active_doctor_patient');
    renderDoctor(container);
  });
}
