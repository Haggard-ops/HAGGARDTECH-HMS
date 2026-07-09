// EHOS Ambulance Fleet Dispatch & Tracker
import { db } from '../mockData.js';

export function renderAmbulance(container) {
  const ambulances = db.getAmbulances();

  // Metrics
  const totalAmbulance = ambulances.length;
  const busyCount = ambulances.filter(a => a.status === 'Busy' || a.status === 'Dispatched (Emergency)').length;
  const idleCount = ambulances.filter(a => a.status === 'Idle').length;

  container.innerHTML = `
    <div class="ambulance-layout animate-fade-in" style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; font-size: 0.85rem;">
      <div class="main-column">
        
        <!-- Live Tracking Grid map -->
        <div class="glass-card" style="margin-bottom: 1.5rem;">
          <div class="card-header">
            <h3><i class="lucide-navigation"></i> Real-time Fleet GPS Tracker</h3>
            <span class="badge badge-ai"><i class="lucide-satellite"></i> Active GPS Mappings</span>
          </div>
          <p class="card-desc">Simulated coordinate tracking system for active emergency fleet units inside Kampala Central.</p>
          
          <div class="gps-map-container mt-3" style="background: #06111d; border: 1.5px solid var(--border-color); border-radius: var(--radius-md); height: 320px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <svg viewBox="0 0 300 150" style="width: 100%; height: 100%;">
              <rect width="300" height="150" fill="#0b1329" rx="10" />
              <!-- Roads and Grids -->
              <path d="M 0 75 Q 150 40 300 75" stroke="#1e293b" stroke-width="4" fill="none" />
              <path d="M 150 0 L 150 150" stroke="#1e293b" stroke-width="3" fill="none" />
              <path d="M 50 30 Q 150 90 250 30" stroke="#1f2937" stroke-width="2" fill="none" />
              
              <!-- Kampala HQ Center -->
              <circle cx="150" cy="75" r="10" fill="#00A86B" opacity="0.3" class="hospital-pulse" />
              <circle cx="150" cy="75" r="5" fill="#00A86B" />
              <text x="162" y="78" fill="#FFFFFF" font-size="7" font-weight="700">HQ Kampala Main</text>

              <!-- Dynamic Markers for Ambulances -->
              ${ambulances.map(amb => {
                const isDispatched = amb.status === 'Dispatched (Emergency)';
                const isBusy = amb.status === 'Busy';
                const pulseClass = (isDispatched || isBusy) ? 'ping-pulse' : '';
                const color = isDispatched ? '#EF5350' : (isBusy ? '#f59e0b' : '#3b82f6');
                
                // Scale coordinates roughly to fit map SVG layout
                let cx = 150;
                let cy = 75;
                if (amb.id === 'AMB-01') {
                  cx = 180;
                  cy = 95;
                } else if (amb.id === 'AMB-02') {
                  cx = isDispatched ? 90 : 110;
                  cy = isDispatched ? 45 : 65;
                }

                return `
                  <circle cx="${cx}" cy="${cy}" r="7" fill="${color}" opacity="0.4" class="${pulseClass}" />
                  <circle cx="${cx}" cy="${cy}" r="3" fill="${color}" />
                  <text x="${cx - 10}" y="${cy - 7}" fill="#FFFFFF" font-size="6" font-weight="700">${amb.id} (${amb.status})</text>
                `;
              }).join('')}
            </svg>
          </div>
        </div>

        <!-- Fleet Grid Directory -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-list"></i> Ambulance Dispatch Registry</h3>
            <span class="badge badge-outline">${totalAmbulance} Active Units</span>
          </div>
          <div class="table-container mt-3">
            <table class="data-table" style="width: 100%;">
              <thead>
                <tr>
                  <th>Vehicle ID</th>
                  <th>Assigned Driver</th>
                  <th>Location Landmark</th>
                  <th>Coordinates</th>
                  <th>ETA Status</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${ambulances.map(amb => {
                  const isIdle = amb.status === 'Idle';
                  const isDispatched = amb.status === 'Dispatched (Emergency)';
                  let statusClass = 'unpaid';
                  if (isIdle) statusClass = 'paid';
                  else if (isDispatched) statusClass = 'in-consultation';

                  return `
                    <tr>
                      <td><strong>${amb.id}</strong></td>
                      <td style="font-weight: 600;">${amb.driver}</td>
                      <td>${amb.locationName}</td>
                      <td class="font-mono" style="font-size: 0.75rem;">${amb.lat.toFixed(4)}, ${amb.lng.toFixed(4)}</td>
                      <td style="font-weight: 700;">${isDispatched ? '12 mins' : (amb.status === 'Busy' ? 'N/A' : 'Stationary')}</td>
                      <td><span class="badge-status ${statusClass}">${amb.status}</span></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <!-- Dispatch Command Console Panel -->
      <div class="sidebar-column">
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-send"></i> Emergency Dispatch</h3>
          </div>
          <p class="card-desc">Assign standby emergency vehicle units to active distress call coordinates.</p>
          
          <form id="ambulance-dispatch-form" class="medical-form mt-2" style="font-size: 0.8rem;">
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Select Idle Ambulance *</label>
              <select id="dispatch-amb-select" required class="form-control select-premium">
                ${ambulances.filter(a => a.status === 'Idle').map(a => `
                  <option value="${a.id}">${a.id} - Driver: ${a.driver}</option>
                `).join('')}
                ${ambulances.filter(a => a.status === 'Idle').length === 0 ? '<option value="" disabled>No vehicles ready at station</option>' : ''}
              </select>
            </div>

            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label for="dispatch-destination">Emergency Destination *</label>
              <input type="text" id="dispatch-destination" placeholder="e.g. Kololo Airstrip Area" required class="form-control">
            </div>

            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label for="dispatch-operator">Dispatcher Signature *</label>
              <input type="text" id="dispatch-operator" value="Nurse Allen" required class="form-control">
            </div>

            <button type="submit" class="btn btn-primary w-full mt-2" ${ambulances.filter(a => a.status === 'Idle').length === 0 ? 'disabled' : ''}>
              <i class="lucide-navigation"></i> Dispatch Emergency Unit
            </button>
          </form>
        </div>
      </div>
    </div>
  `;

  // Attach handlers
  const form = container.querySelector('#ambulance-dispatch-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ambId = container.querySelector('#dispatch-amb-select').value;
      const destination = container.querySelector('#dispatch-destination').value;
      const op = container.querySelector('#dispatch-operator').value;

      if (!ambId) {
        alert('Fulfillment Error: Please select an available vehicle.');
        return;
      }

      db.dispatchAmbulance(ambId, destination, op);
      alert(`Ambulance Emergency Dispatch Active!\nUnit ${ambId} has departed for destination: ${destination}.`);
      form.reset();
      renderAmbulance(container);
    });
  }
}
