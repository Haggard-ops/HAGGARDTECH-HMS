// EHOS Inventory & Asset Register
import { db } from '../mockData.js';

export function renderAssets(container) {
  const equipmentList = db.getEquipment();

  // Metrics calculation
  const totalAssets = equipmentList.length;
  const activeCount = equipmentList.filter(e => e.status === 'Operational').length;
  const dueCount = equipmentList.filter(e => e.status === 'Calibration Due').length;
  const offlineCount = equipmentList.filter(e => e.status === 'Offline' || e.status === 'Under Maintenance').length;

  container.innerHTML = `
    <div class="assets-layout animate-fade-in" style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; font-size: 0.85rem;">
      <div class="main-column">
        
        <!-- Asset Analytics Metrics Summary -->
        <div class="glass-card" style="margin-bottom: 1.5rem;">
          <div class="card-header">
            <h3><i class="lucide-package"></i> Medical Inventory & Asset Register</h3>
            <span class="badge badge-outline">Global Registry</span>
          </div>
          <p class="card-desc">Track life-saving equipment, check compliance statuses, and manage autocalibration parameters.</p>
          
          <div class="console-row-four-split mt-3" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.8rem;">
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--brand-blue); display: block;">${totalAssets}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Total Hardware</span>
            </div>
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--brand-green); display: block;">${activeCount}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Operational</span>
            </div>
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--status-warning); display: block;">${dueCount}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Calibration Due</span>
            </div>
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--status-danger); display: block;">${offlineCount}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Offline/Alert</span>
            </div>
          </div>
        </div>

        <!-- Asset Catalog List -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-table"></i> Hardware Inventory Directory</h3>
            <span class="badge badge-outline">${totalAssets} Catalogued Units</span>
          </div>
          <div class="table-container mt-3">
            <table class="data-table" style="width: 100%;">
              <thead>
                <tr>
                  <th>Asset ID</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Last Calibrated</th>
                  <th>Next Calibration</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${equipmentList.map(eq => {
                  const isDue = eq.status === 'Calibration Due';
                  const isOperational = eq.status === 'Operational';
                  let badgeClass = 'unpaid';
                  if (isOperational) badgeClass = 'paid';
                  else if (isDue) badgeClass = 'in-consultation';

                  return `
                    <tr>
                      <td><strong>${eq.id}</strong></td>
                      <td style="font-weight: 600;">${eq.name}</td>
                      <td>${eq.category}</td>
                      <td>${eq.lastCalibrated}</td>
                      <td>${eq.nextCalibration}</td>
                      <td><span class="badge-status ${badgeClass}">${eq.status}</span></td>
                      <td>
                        <button class="btn btn-xs btn-primary btn-calibrate-now" data-id="${eq.id}" data-name="${eq.name}">
                          <i class="lucide-wrench" style="font-size: 0.7rem;"></i> Calibrate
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

      <!-- Sidebar: Register new Hardware -->
      <div class="sidebar-column">
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-plus-circle"></i> Register Equipment</h3>
          </div>
          <p class="card-desc">Add new clinical diagnostic devices or telemetry nodes into the network topology.</p>
          
          <form id="asset-register-form" class="medical-form mt-2" style="font-size: 0.8rem;">
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Equipment Name *</label>
              <input type="text" id="eq-name" placeholder="e.g. Philips Cardiograph X3" required class="form-control">
            </div>

            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Asset Category *</label>
              <select id="eq-category" required class="form-control select-premium">
                <option value="Laboratory">Laboratory Diagnostics</option>
                <option value="Radiology">Radiology & Imaging</option>
                <option value="Cardiology">Cardiology / Vitals</option>
                <option value="Surgical">Surgical Instruments</option>
                <option value="General Store">General Supplies</option>
              </select>
            </div>

            <div class="form-group" style="margin-bottom: 0.8rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
              <div>
                <label>Last Calibrated</label>
                <input type="date" id="eq-last" class="form-control">
              </div>
              <div>
                <label>Next Due</label>
                <input type="date" id="eq-next" class="form-control">
              </div>
            </div>

            <button type="submit" class="btn btn-primary w-full mt-2"><i class="lucide-save"></i> Register Asset</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Autocalibration Simulator Overlay -->
    <div id="calibration-modal" class="modal-container hidden" style="position: fixed; inset: 0; background: rgba(3,10,21,0.85); display: flex; align-items: center; justify-content: center; z-index: 1000;">
      <div class="modal-content glass-card" style="width: 480px; padding: 2rem; border: 1.5px solid var(--border-color);">
        <div style="text-align: center;">
          <div style="font-size: 3rem; color: var(--brand-green); margin-bottom: 1rem;"><i class="lucide-activity animate-pulseSlow"></i></div>
          <h3 id="cal-modal-title">Initializing Autocalibration Check</h3>
          <p id="cal-modal-desc" class="text-xs text-muted" style="margin: 0.5rem 0 1.5rem 0;"></p>
          
          <div class="progress-bar-container" style="background: rgba(255,255,255,0.06); border-radius: 10px; height: 10px; overflow: hidden; width: 100%; margin-bottom: 1.5rem; border: 1px solid rgba(255,255,255,0.1);">
            <div id="cal-progress-bar" style="background: linear-gradient(90deg, var(--brand-blue), var(--brand-green)); width: 0%; height: 100%; transition: width 0.1s linear;"></div>
          </div>

          <div id="cal-telemetry-box" style="background: #030a15; border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; font-family: monospace; font-size: 0.65rem; color: #10b981; padding: 0.8rem; text-align: left; height: 120px; overflow-y: auto; line-height: 1.4; margin-bottom: 1.5rem;">
            [INIT] Pre-calibrating telemetry check...
          </div>

          <button id="btn-close-cal" class="btn btn-outline w-full hidden">Close Console</button>
        </div>
      </div>
    </div>
  `;

  // Attach handlers
  // 1. Submit Registration Form
  const regForm = container.querySelector('#asset-register-form');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = container.querySelector('#eq-name').value;
      const category = container.querySelector('#eq-category').value;
      const last = container.querySelector('#eq-last').value || new Date().toISOString().substring(0, 10);
      const next = container.querySelector('#eq-next').value || new Date(Date.now() + 90*24*60*60*1000).toISOString().substring(0, 10);

      const list = db.getEquipment();
      const newId = `EQP-${5500 + list.length + 1}`;
      list.push({ id: newId, name, category, status: 'Operational', lastCalibrated: last, nextCalibration: next });
      db.set('equipment', list);
      db.log('Pharmacist (Patience)', 'Register Asset', `Registered equipment ${name} (${newId})`);

      alert(`Equipment registered successfully with ID: ${newId}`);
      regForm.reset();
      renderAssets(container);
    });
  }

  // 2. Perform Autocalibration Simulation
  const calModal = container.querySelector('#calibration-modal');
  const calProgressBar = container.querySelector('#cal-progress-bar');
  const calTelemetry = container.querySelector('#cal-telemetry-box');
  const calTitle = container.querySelector('#cal-modal-title');
  const calDesc = container.querySelector('#cal-modal-desc');
  const calClose = container.querySelector('#btn-close-cal');

  container.querySelectorAll('.btn-calibrate-now').forEach(btn => {
    btn.addEventListener('click', () => {
      const eqId = btn.getAttribute('data-id');
      const eqName = btn.getAttribute('data-name');

      calModal.classList.remove('hidden');
      calTitle.innerText = `Calibrating ${eqName}`;
      calDesc.innerText = `Executing autocalibration checks for hardware signature ${eqId}`;
      calProgressBar.style.width = '0%';
      calTelemetry.innerHTML = `[INIT] Requesting calibration lock for ${eqId}...<br>`;
      calClose.classList.add('hidden');

      let progress = 0;
      const telemetrySteps = [
        '[STAGE 1] Ingesting transducer frequency signals...',
        '[STAGE 1] Optical laser alignment check: OK',
        '[STAGE 2] Checking microfluidic pressure chambers...',
        '[STAGE 2] Voltage stress test limits bounds check: 12.04V [OK]',
        '[STAGE 3] Reagent fluid velocity audit check...',
        '[STAGE 3] Sensor threshold validation check: 98.42% accuracy',
        '[COMPLETE] Resetting telemetry cycle. Writing auto-calibration records...',
        '[SUCCESS] Equipment Status updated to OPERATIONAL.'
      ];

      const interval = setInterval(() => {
        progress += 4;
        calProgressBar.style.width = `${progress}%`;

        // Push telemetry outputs dynamically
        if (progress === 12) calTelemetry.innerHTML += `${telemetrySteps[0]}<br>${telemetrySteps[1]}<br>`;
        if (progress === 36) calTelemetry.innerHTML += `${telemetrySteps[2]}<br>${telemetrySteps[3]}<br>`;
        if (progress === 64) calTelemetry.innerHTML += `${telemetrySteps[4]}<br>${telemetrySteps[5]}<br>`;
        if (progress === 88) calTelemetry.innerHTML += `${telemetrySteps[6]}<br>`;
        
        // Auto scroll telemetry console
        calTelemetry.scrollTop = calTelemetry.scrollHeight;

        if (progress >= 100) {
          clearInterval(interval);
          calTelemetry.innerHTML += `${telemetrySteps[7]}<br>`;
          calTelemetry.scrollTop = calTelemetry.scrollHeight;
          calTitle.innerText = 'Autocalibration Completed';
          calProgressBar.style.backgroundColor = 'var(--brand-green)';
          calClose.classList.remove('hidden');

          // Save states
          db.scheduleCalibration(eqId, 'Pharmacist (Patience)');
        }
      }, 100);
    });
  });

  calClose.addEventListener('click', () => {
    calModal.classList.add('hidden');
    renderAssets(container);
  });
}
