// EHOS Laboratory Information System (LIS) & Medical Device Integration
import { db } from '../mockData.js';

export function renderLaboratory(container) {
  const patients = db.getPatients();

  // Patients with pending lab tests
  const labQueue = patients.filter(p => p.labTests.some(test => test.status === 'Pending'));
  
  // Selected Patient in Lab Queue
  let activePatientId = localStorage.getItem('ehos_active_lab_patient') || labQueue[0]?.id || '';
  let patient = patients.find(p => p.id === activePatientId) || labQueue[0];

  // Currently selected test to run results for
  let selectedTestId = localStorage.getItem('ehos_active_lab_test') || patient?.labTests.find(t => t.status === 'Pending')?.id || '';
  let test = patient?.labTests.find(t => t.id === selectedTestId);

  // If the previously selected test is completed, find another pending one
  if (test && test.status !== 'Pending') {
    test = patient.labTests.find(t => t.status === 'Pending');
    selectedTestId = test ? test.id : '';
  }

  container.innerHTML = `
    <div class="laboratory-layout animate-fade-in">
      <div class="main-column">
        
        <!-- Analyzer Simulation Hub -->
        <div class="analyzer-hub-card glass-card">
          <div class="card-header">
            <h3><i class="lucide-test-tube-2"></i> Biomedical Analyzer Integration Hub</h3>
            <span class="badge badge-ai"><i class="lucide-cpu"></i> Analyzer Online (Mindray BC-5300)</span>
          </div>
          <p class="card-desc">Simulate automated clinical results ingestion from lab devices via HL7 data protocols.</p>

          ${!patient ? `
            <div class="empty-state">
              <i class="lucide-check-circle text-success"></i>
              <p>No diagnostic test orders pending in the queue.</p>
            </div>
          ` : `
            <div class="patient-lab-details">
              <div class="lab-detail-meta">
                <div>
                  <h4>Patient: <strong>${patient.name}</strong> (${patient.id})</h4>
                  <span>Gender: ${patient.gender} | Age: ${patient.age} yrs</span>
                </div>
                <div>
                  <span class="badge badge-indigo">Vitals: Temp ${patient.vitals?.temp || '--'}°C</span>
                </div>
              </div>

              <!-- Available Pending Tests for Patient -->
              <div class="lab-selector-tabs mt-3">
                <label>Select Test Order to Analyze:</label>
                <div class="tab-pill-row">
                  ${patient.labTests.map(t => `
                    <button class="btn-tab-pill ${t.id === selectedTestId ? 'active' : ''} ${t.status.toLowerCase()}" data-testid="${t.id}">
                      ${t.testName} 
                      <span class="pill-status">${t.status}</span>
                    </button>
                  `).join('')}
                </div>
              </div>

              ${!test ? `
                <div class="empty-state mt-3">
                  <i class="lucide-check-circle text-success"></i>
                  <p>All diagnostic orders completed for this patient!</p>
                </div>
              ` : `
                <!-- Active Test Result Entry Form / Simulator -->
                <div class="test-entry-pane mt-4">
                  <div class="pane-header">
                    <h4>Active Order Analysis: <strong>${test.testName}</strong></h4>
                    <span class="text-muted">ID: ${test.id} | Ordered By: ${test.orderedBy}</span>
                  </div>

                  <!-- Integration Upload Simulator -->
                  <div class="analyzer-import-box mt-3">
                    <div class="import-header">
                      <h5><i class="lucide-hard-drive-upload"></i> Biomedical Device Ingest</h5>
                      <span class="badge badge-outline">HL7 File Parser</span>
                    </div>
                    <p class="text-xs text-muted mb-2">Simulate clinical data transfer: Upload an analyzer output CSV file to auto-populate results, or click Auto-Generate.</p>
                    
                    <div class="import-actions">
                      <div class="file-upload-wrapper">
                        <label for="analyzer-file-input" class="btn btn-xs btn-outline">
                          <i class="lucide-file-text"></i> Upload Analyzer File (.csv)
                        </label>
                        <input type="file" id="analyzer-file-input" class="hidden" accept=".csv,.txt">
                        <span id="file-upload-status" class="text-xs text-muted">No file uploaded</span>
                      </div>
                      <button class="btn btn-xs btn-primary btn-auto-gen-results"><i class="lucide-cog"></i> Auto-Generate Results</button>
                    </div>
                  </div>

                  <!-- Test Results Inputs -->
                  <form id="lab-results-form" class="medical-form mt-4">
                    <input type="hidden" id="active-test-type" value="${test.testName}">
                    
                    <div id="dynamic-test-inputs">
                      <!-- Rendered by JS depending on CBC or Malaria -->
                    </div>

                    <div class="form-actions mt-3">
                      <button type="submit" class="btn btn-primary"><i class="lucide-check-square"></i> Approve & Sign Lab Report</button>
                      <button type="button" class="btn btn-outline btn-reset-test">Reset</button>
                    </div>
                  </form>
                </div>
              `}
            </div>
          `}
        </div>

        <!-- Completed Lab Diagnostics Catalog -->
        <div class="logs-card glass-card" style="margin-top: 2rem;">
          <div class="card-header">
            <h3><i class="lucide-archive"></i> Lab Diagnostics Archive</h3>
            <span class="badge badge-outline">Historical Results</span>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Test Name</th>
                  <th>Completed Date</th>
                  <th>Analyzer Findings</th>
                  <th>Technician Signature</th>
                </tr>
              </thead>
              <tbody>
                ${patients.filter(p => p.labTests.some(t => t.status === 'Completed')).map(p => {
                  return p.labTests.filter(t => t.status === 'Completed').map(t => `
                    <tr>
                      <td><strong>${p.id}</strong></td>
                      <td>${p.name}</td>
                      <td>${t.testName}</td>
                      <td class="log-time">${t.completedDate}</td>
                      <td>
                        <span class="badge badge-status ${t.results?.status === 'Flagged' ? 'critical' : 'normal'}">
                          ${t.results?.parameter}: ${t.results?.value} (Ref: ${t.results?.range})
                        </span>
                      </td>
                      <td><span class="badge-operator"><i class="lucide-user-check"></i> ${t.operator}</span></td>
                    </tr>
                  `).join('');
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <!-- Sidebar Queue Panel -->
      <div class="sidebar-column">
        <div class="triage-queue-card glass-card">
          <div class="card-header">
            <h3><i class="lucide-clock"></i> Diagnostics Queue</h3>
            <span class="badge badge-indigo">${labQueue.length} Pending</span>
          </div>
          <p class="card-desc">Patients awaiting diagnostic sample collection or test validations.</p>
          <div class="queue-list">
            ${labQueue.length === 0 ? `
              <div class="empty-state">
                <i class="lucide-smile"></i>
                <p>Diagnostics queue is empty!</p>
              </div>
            ` : labQueue.map(p => `
              <div class="queue-item ${p.id === patient?.id ? 'active' : ''}" data-id="${p.id}">
                <div class="queue-info">
                  <strong>${p.name}</strong>
                  <span>ID: ${p.id} | Tests Ordered: ${p.labTests.filter(t => t.status === 'Pending').length}</span>
                </div>
                <span class="triage-indicator triage-${p.triageLevel.toLowerCase()}">${p.triageLevel}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  // Dynamic test parameter inputs drawing
  const drawDynamicInputs = () => {
    const inputsContainer = container.querySelector('#dynamic-test-inputs');
    if (!inputsContainer || !test) return;

    if (test.testName.includes('CBC') || test.testName.includes('Complete Blood Count')) {
      inputsContainer.innerHTML = `
        <div class="form-row">
          <div class="form-group">
            <label for="cbc-wbc">White Blood Cell count (WBC) - x10^9/L</label>
            <input type="number" step="0.1" id="cbc-wbc" required placeholder="Normal: 4.0 - 11.0" class="form-control">
          </div>
          <div class="form-group">
            <label for="cbc-rbc">Red Blood Cell count (RBC) - x10^12/L</label>
            <input type="number" step="0.1" id="cbc-rbc" required placeholder="Normal: 4.5 - 5.9" class="form-control">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="cbc-hgb">Hemoglobin (Hb) - g/dL</label>
            <input type="number" step="0.1" id="cbc-hgb" required placeholder="Normal: 13.5 - 17.5" class="form-control">
          </div>
          <div class="form-group">
            <label for="cbc-plt">Platelets - x10^9/L</label>
            <input type="number" id="cbc-plt" required placeholder="Normal: 150 - 450" class="form-control">
          </div>
        </div>
      `;
    } else if (test.testName.includes('Malaria') || test.testName.includes('RDT')) {
      inputsContainer.innerHTML = `
        <div class="form-group">
          <label for="malaria-val">Malaria Rapid Diagnostic Result (RDT)</label>
          <select id="malaria-val" required class="form-control select-premium">
            <option value="" disabled selected>Select Result Status</option>
            <option value="NEGATIVE">NEGATIVE (No Plasmodium detected)</option>
            <option value="POSITIVE (+)">POSITIVE (+) - Low Density parasitemia</option>
            <option value="POSITIVE (++)">POSITIVE (++) - Moderate Density parasitemia</option>
            <option value="POSITIVE (+++)">POSITIVE (+++) - High Density parasitemia</option>
          </select>
        </div>
      `;
    } else if (test.testName.includes('Lipid') || test.testName.includes('Profile')) {
      inputsContainer.innerHTML = `
        <div class="form-row">
          <div class="form-group">
            <label for="lip-chol">Total Cholesterol - mg/dL</label>
            <input type="number" id="lip-chol" required placeholder="Normal: < 200" class="form-control">
          </div>
          <div class="form-group">
            <label for="lip-tg">Triglycerides - mg/dL</label>
            <input type="number" id="lip-tg" required placeholder="Normal: < 150" class="form-control">
          </div>
        </div>
      `;
    } else {
      // Default general text result input
      inputsContainer.innerHTML = `
        <div class="form-group">
          <label for="general-val">Diagnostic Observations / Findings</label>
          <input type="text" id="general-val" required placeholder="Enter clinical laboratory remarks..." class="form-control">
        </div>
      `;
    }
  };

  drawDynamicInputs();

  // Attach event handlers
  if (!patient) return;

  // Switching patient in queue
  container.querySelectorAll('.laboratory-layout .queue-item').forEach(item => {
    item.addEventListener('click', () => {
      const pid = item.getAttribute('data-id');
      localStorage.setItem('ehos_active_lab_patient', pid);
      // Auto pick first test of new patient
      const p = patients.find(pat => pat.id === pid);
      const firstPending = p?.labTests.find(t => t.status === 'Pending');
      localStorage.setItem('ehos_active_lab_test', firstPending ? firstPending.id : '');
      renderLaboratory(container);
    });
  });

  // Switch between tests for current patient
  container.querySelectorAll('.btn-tab-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-testid');
      localStorage.setItem('ehos_active_lab_test', tid);
      renderLaboratory(container);
    });
  });

  // Auto-generate results simulator
  const btnAuto = container.querySelector('.btn-auto-gen-results');
  if (btnAuto) {
    btnAuto.addEventListener('click', () => {
      if (!test) return;
      if (test.testName.includes('CBC')) {
        container.querySelector('#cbc-wbc').value = '6.4';
        container.querySelector('#cbc-rbc').value = '4.9';
        container.querySelector('#cbc-hgb').value = '11.2'; // Low hemoglobin
        container.querySelector('#cbc-plt').value = '245';
      } else if (test.testName.includes('Malaria')) {
        container.querySelector('#malaria-val').value = 'POSITIVE (+++)';
      } else if (test.testName.includes('Lipid')) {
        container.querySelector('#lip-chol').value = '215'; // Elevated
        container.querySelector('#lip-tg').value = '145';
      } else {
        const valInput = container.querySelector('#general-val');
        if (valInput) valInput.value = 'Normal physiological counts observed.';
      }
      alert('Mock bio-telemetry generated! Form fields auto-populated. Click Approve to finalize.');
    });
  }

  // Analyzer File Uploader Simulator
  const fileInput = container.querySelector('#analyzer-file-input');
  const uploadStatus = container.querySelector('#file-upload-status');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        uploadStatus.innerText = `${file.name} (Ready to Ingest)`;
        
        // Simulating device file parsing after a tiny timeout
        setTimeout(() => {
          if (test.testName.includes('CBC')) {
            container.querySelector('#cbc-wbc').value = '5.8';
            container.querySelector('#cbc-rbc').value = '4.6';
            container.querySelector('#cbc-hgb').value = '14.2';
            container.querySelector('#cbc-plt').value = '190';
          } else if (test.testName.includes('Malaria')) {
            container.querySelector('#malaria-val').value = 'NEGATIVE';
          } else {
            const valInput = container.querySelector('#general-val');
            if (valInput) valInput.value = 'Ingested device telemetry: values within range.';
          }
          alert(`HL7 File Parser: Successfully ingested and parsed records from biomedical device data: ${file.name}.`);
          uploadStatus.innerText = `${file.name} (Ingestion Complete)`;
        }, 1000);
      }
    });
  }

  // Lab Results Form Submission
  const resultsForm = container.querySelector('#lab-results-form');
  if (resultsForm) {
    resultsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let resultsObj = null;
      if (test.testName.includes('CBC')) {
        const wbc = container.querySelector('#cbc-wbc').value;
        const rbc = container.querySelector('#cbc-rbc').value;
        const hgb = container.querySelector('#cbc-hgb').value;
        const plt = container.querySelector('#cbc-plt').value;
        const hbVal = parseFloat(hgb);
        
        resultsObj = {
          parameter: 'Hemoglobin (Hb)',
          value: `${hgb} g/dL (WBC:${wbc}, RBC:${rbc}, Plt:${plt})`,
          range: '13.5 - 17.5 g/dL',
          status: hbVal < 12 ? 'Flagged' : 'Normal'
        };
      } else if (test.testName.includes('Malaria')) {
        const val = container.querySelector('#malaria-val').value;
        resultsObj = {
          parameter: 'Plasmodium falciparum antigen',
          value: val,
          range: 'NEGATIVE',
          status: val.includes('POSITIVE') ? 'Flagged' : 'Normal'
        };
      } else if (test.testName.includes('Lipid')) {
        const chol = container.querySelector('#lip-chol').value;
        const tg = container.querySelector('#lip-tg').value;
        const cholVal = parseInt(chol);

        resultsObj = {
          parameter: 'Total Cholesterol',
          value: `${chol} mg/dL (TG: ${tg})`,
          range: '< 200 mg/dL',
          status: cholVal > 200 ? 'Flagged' : 'Normal'
        };
      } else {
        const val = container.querySelector('#general-val').value;
        resultsObj = {
          parameter: 'Observations',
          value: val,
          range: 'Standard Reference range',
          status: 'Normal'
        };
      }

      db.submitLabResults(patient.id, test.id, resultsObj, 'lab_technician_ronald');
      alert('Lab diagnostic report approved and electronically signed! Results pushed to EMR database.');
      
      // Auto select next test or refresh
      localStorage.removeItem('ehos_active_lab_test');
      renderLaboratory(container);
    });
  }
}
