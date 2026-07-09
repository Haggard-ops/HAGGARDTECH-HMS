// EHOS Pharmacy Dispenser & Stock Inventory
import { db } from '../mockData.js?v=3';

export function renderPharmacy(container) {
  const patients = db.getPatients();
  const inventory = db.getInventory();
  const currentRole = localStorage.getItem('ehos_active_role') || 'admin';

  // Selected patient filter in Pharmacy Queue
  const pharmacyQueue = patients.filter(p => p.prescriptions.some(rx => rx.status === 'Pending'));
  let activePatientId = localStorage.getItem('ehos_active_pharmacy_patient') || pharmacyQueue[0]?.id || '';
  let patient = patients.find(p => p.id === activePatientId) || pharmacyQueue[0];

  // Active inventory filter state
  let activeFilter = localStorage.getItem('ehos_pharmacy_filter') || 'all';

  // Expiry Calculations relative to 2026-06-30
  const currentDate = new Date('2026-06-30');
  const nearExpiryThreshold = new Date('2026-09-30'); // 90 days out

  let expiredCount = 0;
  let nearExpiryCount = 0;
  let lowStockCount = 0;

  inventory.forEach(item => {
    const expiry = new Date(item.expiryDate);
    if (expiry < currentDate) {
      expiredCount++;
    } else if (expiry <= nearExpiryThreshold) {
      nearExpiryCount++;
    }

    if (item.stock <= item.minStock) {
      lowStockCount++;
    }
  });

  // Filter inventory items based on selection
  const filteredInventory = inventory.filter(item => {
    const expiry = new Date(item.expiryDate);
    if (activeFilter === 'expired') {
      return expiry < currentDate;
    }
    if (activeFilter === 'near-expiry') {
      return expiry >= currentDate && expiry <= nearExpiryThreshold;
    }
    if (activeFilter === 'low-stock') {
      return item.stock <= item.minStock;
    }
    return true;
  });

  container.innerHTML = `
    <div class="pharmacy-layout animate-fade-in" style="font-size: 0.85rem;">
      <div class="main-column">
        
        <!-- Expiry & Stock Dashboard Analytics Row -->
        <div class="metrics-row" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
          
          <!-- Expired Items -->
          <div class="balance-card-sub filter-card" data-filter="expired" style="background: rgba(239, 83, 80, 0.05); border: 2px solid ${activeFilter === 'expired' ? '#EF5350' : 'rgba(239, 83, 80, 0.15)'}; transform: ${activeFilter === 'expired' ? 'translateY(-2px)' : 'none'}; border-radius: var(--radius-sm); padding: 1rem; cursor: pointer; transition: all 0.2s;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.7rem; color: #EF5350; font-weight: 700; text-transform: uppercase;"><i class="lucide-alert-octagon"></i> Expired Items</span>
              <i class="lucide-alert-triangle" style="color: #EF5350; font-size: 1.1rem;"></i>
            </div>
            <strong style="font-size: 1.5rem; color: #EF5350; display: block; margin-top: 0.4rem;">${expiredCount} Drugs</strong>
            <span style="font-size: 0.65rem; color: var(--text-muted);">Require immediate disposal</span>
          </div>

          <!-- Near Expiry Items -->
          <div class="balance-card-sub filter-card" data-filter="near-expiry" style="background: rgba(255, 167, 38, 0.05); border: 2px solid ${activeFilter === 'near-expiry' ? '#FFA726' : 'rgba(255, 167, 38, 0.15)'}; transform: ${activeFilter === 'near-expiry' ? 'translateY(-2px)' : 'none'}; border-radius: var(--radius-sm); padding: 1rem; cursor: pointer; transition: all 0.2s;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.7rem; color: #FFA726; font-weight: 700; text-transform: uppercase;"><i class="lucide-hourglass"></i> Expiring Soon</span>
              <i class="lucide-calendar-clock" style="color: #FFA726; font-size: 1.1rem;"></i>
            </div>
            <strong style="font-size: 1.5rem; color: #FFA726; display: block; margin-top: 0.4rem;">${nearExpiryCount} Drugs</strong>
            <span style="font-size: 0.65rem; color: var(--text-muted);">Expiring within 90 days</span>
          </div>

          <!-- Low Stock Items -->
          <div class="balance-card-sub filter-card" data-filter="low-stock" style="background: rgba(255, 112, 67, 0.05); border: 2px solid ${activeFilter === 'low-stock' ? '#FF7043' : 'rgba(255, 112, 67, 0.15)'}; transform: ${activeFilter === 'low-stock' ? 'translateY(-2px)' : 'none'}; border-radius: var(--radius-sm); padding: 1rem; cursor: pointer; transition: all 0.2s;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.7rem; color: #FF7043; font-weight: 700; text-transform: uppercase;"><i class="lucide-trending-down"></i> Low Stock levels</span>
              <i class="lucide-package-open" style="color: #FF7043; font-size: 1.1rem;"></i>
            </div>
            <strong style="font-size: 1.5rem; color: #FF7043; display: block; margin-top: 0.4rem;">${lowStockCount} Drugs</strong>
            <span style="font-size: 0.65rem; color: var(--text-muted);">Below minimum stock threshold</span>
          </div>

          <!-- Safe / Good Stock Items -->
          <div class="balance-card-sub filter-card" data-filter="all" style="background: rgba(9, 130, 62, 0.05); border: 2px solid ${activeFilter === 'all' ? 'var(--status-normal)' : 'rgba(9, 130, 62, 0.15)'}; transform: ${activeFilter === 'all' ? 'translateY(-2px)' : 'none'}; border-radius: var(--radius-sm); padding: 1rem; cursor: pointer; transition: all 0.2s;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.7rem; color: var(--status-normal); font-weight: 700; text-transform: uppercase;"><i class="lucide-check-circle"></i> Active Catalog</span>
              <i class="lucide-package-check" style="color: var(--status-normal); font-size: 1.1rem;"></i>
            </div>
            <strong style="font-size: 1.5rem; color: var(--status-normal); display: block; margin-top: 0.4rem;">${inventory.length} Drugs</strong>
            <span style="font-size: 0.65rem; color: var(--text-muted);">All catalogued items in pharmacy</span>
          </div>

        </div>

        <!-- Dispensing Dashboard -->
        <div class="dispenser-card glass-card">
          <div class="card-header">
            <h3><i class="lucide-pill"></i> Digital Prescription Dispenser</h3>
            <span class="badge badge-indigo">${pharmacyQueue.length} Patients Waiting</span>
          </div>
          <p class="card-desc">Fulfill digital prescriptions. Inventory stock will be automatically deducted upon dispensing.</p>
          
          ${!patient ? `
            <div class="empty-state">
              <i class="lucide-check-circle text-success"></i>
              <p>No prescriptions waiting in queue.</p>
            </div>
          ` : `
            <div class="patient-dispense-details">
              <div class="details-header">
                <div>
                  <h4>Patient: <strong>${patient.name}</strong> (${patient.id})</h4>
                  <span>Insurance: ${patient.insurance}</span>
                </div>
                <span class="badge badge-outline">Intake Vitals: BP ${patient.vitals?.bp || 'N/A'}, Temp ${patient.vitals?.temp || 'N/A'}°C</span>
              </div>

              <div class="prescriptions-list mt-3">
                ${patient.prescriptions.map(rx => {
                  // Find matching inventory drug to show shelf location and stock
                  const item = inventory.find(inv => rx.drugName.toLowerCase().includes(inv.name.split(' (')[0].toLowerCase()));
                  const stockStatus = item ? (item.stock > 0 ? `Stock: ${item.stock} | Shelf: ${item.shelfLocation}` : 'OUT OF STOCK') : 'Custom Compounded';
                  
                  return `
                    <div class="prescription-line-item ${rx.status.toLowerCase()}">
                      <div class="rx-info">
                        <span class="rx-drug-name"><i class="lucide-check-square"></i> ${rx.drugName}</span>
                        <span class="rx-dosage-detail">Dosage: <strong>${rx.dosage}</strong> | Duration: ${rx.duration}</span>
                        <span class="rx-stock-detail ${item && item.stock === 0 ? 'text-danger' : 'text-muted'}">${stockStatus}</span>
                      </div>
                      <div class="rx-dispense-action">
                        ${rx.status === 'Pending' ? `
                          <button class="btn btn-sm btn-primary btn-dispense-rx" data-pid="${patient.id}" data-rxid="${rx.id}">
                            <i class="lucide-check-circle"></i> Dispense Drug
                          </button>
                        ` : `
                          <span class="dispensed-status-pill"><i class="lucide-check"></i> ${rx.status}</span>
                        `}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `}
        </div>

        <!-- Drug Inventory Catalog -->
        <div class="logs-card glass-card" style="margin-top: 2rem;">
          <div class="card-header" style="justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;">
            <div>
              <h3><i class="lucide-package"></i> Pharmacy Drug Inventory</h3>
              <p class="card-desc" style="margin: 0.2rem 0 0;">Real-time inventory levels, shelf mappings, and batch expiration dates.</p>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">
              Showing <strong>${filteredInventory.length}</strong> items (Filter: <span style="text-transform: uppercase; font-weight: 700; color: var(--brand-blue);">${activeFilter}</span>)
            </div>
          </div>
          
          <div class="table-container" style="margin-top: 1rem;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Drug Code</th>
                  <th>Drug Description</th>
                  <th>Category</th>
                  <th>Stock Level</th>
                  <th>Shelf Location</th>
                  <th>Expiry Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${filteredInventory.length === 0 ? `
                  <tr>
                    <td colspan="7" class="text-center" style="padding: 2rem; color: var(--text-muted);">
                      <i class="lucide-info" style="font-size: 1.5rem; display: block; margin: 0 auto 0.5rem;"></i>
                      No inventory items match the active filter criteria.
                    </td>
                  </tr>
                ` : filteredInventory.map(item => {
                  const isLow = item.stock <= item.minStock;
                  const expiry = new Date(item.expiryDate);
                  
                  let expiryLabel = '';
                  let expiryRowClass = '';

                  if (expiry < currentDate) {
                    const diffTime = Math.abs(currentDate - expiry);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    expiryLabel = `<span class="badge badge-danger" style="background: rgba(239, 83, 80, 0.15); color: #EF5350;">EXPIRED (${diffDays}d ago)</span>`;
                    expiryRowClass = 'row-danger';
                  } else if (expiry <= nearExpiryThreshold) {
                    const diffTime = Math.abs(expiry - currentDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    expiryLabel = `<span class="badge badge-warning" style="background: rgba(255, 167, 38, 0.15); color: #FFA726;">Expiring soon (${diffDays}d left)</span>`;
                    expiryRowClass = 'row-warning';
                  } else {
                    expiryLabel = `<span class="badge badge-success" style="background: rgba(9, 130, 62, 0.15); color: var(--status-normal);">${item.expiryDate}</span>`;
                  }

                  let actionButtons = `
                    <button class="btn btn-xs btn-outline btn-restock-trigger" data-id="${item.id}" data-name="${item.name}" style="margin-right: 0.2rem;">
                      Restock
                    </button>
                  `;

                  if (currentRole === 'admin') {
                    actionButtons += `
                      <button class="btn btn-xs btn-primary btn-edit-drug-trigger" data-id="${item.id}" style="padding: 0.2rem 0.5rem;">
                        <i class="lucide-edit-2" style="font-size: 0.65rem;"></i> Edit
                      </button>
                    `;
                  }

                  return `
                    <tr class="${isLow && expiryRowClass === '' ? 'row-warning' : expiryRowClass}">
                      <td><strong>${item.id}</strong></td>
                      <td>
                        <strong>${item.name}</strong>
                        <div class="vendor-subtext">${item.vendor || 'Unknown Supplier'}</div>
                      </td>
                      <td>${item.category}</td>
                      <td>
                        <span class="stock-badge ${isLow ? 'low' : ''}">
                          ${item.stock} units
                        </span>
                        ${isLow ? `<span class="tag-alert-inline" style="background: #E65100; color: #fff;">Low stock!</span>` : ''}
                      </td>
                      <td><span class="badge-shelf"><i class="lucide-map-pin"></i> ${item.shelfLocation || 'Unassigned'}</span></td>
                      <td>
                        ${expiryLabel}
                      </td>
                      <td>
                        <div style="display: flex;">
                          ${actionButtons}
                        </div>
                      </td>
                    </tr>
                  `;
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
            <h3><i class="lucide-clock"></i> Pharmacy Queue</h3>
            <span class="badge badge-indigo">${pharmacyQueue.length} Active</span>
          </div>
          <p class="card-desc">Patients waiting at the pharmacy counter for digital prescription pick-up.</p>
          <div class="queue-list">
            ${pharmacyQueue.length === 0 ? `
              <div class="empty-state">
                <i class="lucide-smile"></i>
                <p>Pharmacy queue is empty!</p>
              </div>
            ` : pharmacyQueue.map(p => `
              <div class="queue-item ${p.id === patient?.id ? 'active' : ''}" data-id="${p.id}">
                <div class="queue-info">
                  <strong>${p.name}</strong>
                  <span>ID: ${p.id} | Items: ${p.prescriptions.filter(r => r.status === 'Pending').length}</span>
                </div>
                <span class="triage-indicator triage-${p.triageLevel.toLowerCase()}">${p.triageLevel}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Restock Modal Dialog -->
    <div id="restock-modal" class="modal-container hidden">
      <div class="modal-content glass-card">
        <div class="modal-header">
          <h3>Restock Pharmaceutical Inventory</h3>
          <button class="btn-close-modal"><i class="lucide-x"></i></button>
        </div>
        <form id="restock-form">
          <input type="hidden" id="restock-drug-id">
          
          <div class="form-group">
            <label>Drug Description</label>
            <input type="text" id="restock-drug-name" readonly class="form-control bg-disabled">
          </div>

          <div class="form-group">
            <label for="restock-qty">Restock Quantity (Units) *</label>
            <input type="number" id="restock-qty" required min="1" placeholder="e.g. 100" class="form-control">
          </div>

          <div class="form-actions" style="margin-top: 1.5rem;">
            <button type="submit" class="btn btn-primary">Process Inventory Addition</button>
            <button type="button" class="btn btn-outline btn-close-modal">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Attach event handlers
  // Switching patient in queue
  container.querySelectorAll('.pharmacy-layout .queue-item').forEach(item => {
    item.addEventListener('click', () => {
      const pid = item.getAttribute('data-id');
      localStorage.setItem('ehos_active_pharmacy_patient', pid);
      renderPharmacy(container);
    });
  });

  // Filter Card Clicks
  container.querySelectorAll('.filter-card').forEach(card => {
    card.addEventListener('click', () => {
      const newFilter = card.getAttribute('data-filter');
      localStorage.setItem('ehos_pharmacy_filter', newFilter);
      renderPharmacy(container);
    });
  });

  // Dispensing logic
  container.querySelectorAll('.btn-dispense-rx').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const pid = btn.getAttribute('data-pid');
      const rxid = btn.getAttribute('data-rxid');
      
      const res = db.dispenseDrug(pid, rxid, 'pharmacist_patience');
      if (res === true) {
        alert('Prescription successfully dispensed! Stock inventory levels updated.');
        const updatedQueue = db.getPatients().filter(p => p.prescriptions.some(rx => rx.status === 'Pending'));
        if (updatedQueue.length > 0 && !updatedQueue.some(p => p.id === activePatientId)) {
          localStorage.setItem('ehos_active_pharmacy_patient', updatedQueue[0].id);
        }
        renderPharmacy(container);
      } else if (res.error) {
        alert(`Fulfillment Error: ${res.error}. Please check stock levels and place restocking order.`);
      }
    });
  });

  // Restocking modal triggers
  const restockModal = container.querySelector('#restock-modal');
  const restockForm = container.querySelector('#restock-form');

  container.querySelectorAll('.btn-restock-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const drugId = btn.getAttribute('data-id');
      const drugName = btn.getAttribute('data-name');
      
      container.querySelector('#restock-drug-id').value = drugId;
      container.querySelector('#restock-drug-name').value = drugName;
      container.querySelector('#restock-qty').value = '100';

      restockModal.classList.remove('hidden');
    });
  });

  container.querySelectorAll('.btn-close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      restockModal.classList.add('hidden');
      restockForm.reset();
    });
  });

  restockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const drugId = container.querySelector('#restock-drug-id').value;
    const qty = parseInt(container.querySelector('#restock-qty').value);

    db.restockDrug(drugId, qty, 'pharmacist_patience');
    
    restockModal.classList.add('hidden');
    restockForm.reset();
    renderPharmacy(container);
  });

  // Admin Inline Edit Drug trigger
  container.querySelectorAll('.btn-edit-drug-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const drugId = btn.getAttribute('data-id');
      const item = inventory.find(i => i.id === drugId);
      if (!item) return;

      window.dispatchEvent(new CustomEvent('ehos_edit_record', {
        detail: {
          entity: 'Drug Inventory',
          id: item.id,
          fields: [
            { name: 'name', label: 'Drug Description', type: 'text', value: item.name },
            { name: 'category', label: 'Drug Category', type: 'text', value: item.category },
            { name: 'stock', label: 'Current Stock Level (Units)', type: 'number', value: item.stock },
            { name: 'minStock', label: 'Minimum Stock Alert (Units)', type: 'number', value: item.minStock },
            { name: 'shelfLocation', label: 'Shelf Location Code', type: 'text', value: item.shelfLocation || '' },
            { name: 'expiryDate', label: 'Batch Expiry Date (YYYY-MM-DD)', type: 'date', value: item.expiryDate || '' },
            { name: 'vendor', label: 'Supplier / Vendor Partner', type: 'text', value: item.vendor || '' }
          ],
          onSave: (updatedValues) => {
            const allInventory = db.getInventory();
            const idx = allInventory.findIndex(i => i.id === item.id);
            if (idx !== -1) {
              allInventory[idx] = {
                ...allInventory[idx],
                ...updatedValues,
                stock: parseInt(updatedValues.stock),
                minStock: parseInt(updatedValues.minStock)
              };
              db.saveInventory(allInventory);

              // Express backend sync
              fetch(`/api/inventory/${item.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(allInventory[idx])
              }).catch(err => console.error('Failed to sync updated drug:', err));

              db.log('Admin', 'Edit Drug Item', `Modified parameters for ${item.id} - ${updatedValues.name}`);
            }
          }
        }
      }));
    });
  });
}
