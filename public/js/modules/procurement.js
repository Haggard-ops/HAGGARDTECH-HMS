// EHOS Clinical Procurement & Supplier PO Operations
import { db } from '../mockData.js';

export function renderProcurement(container) {
  const suppliers = db.getSuppliers();
  const orders = db.getPurchaseOrders();
  const inventory = db.getInventory();

  // Metrics
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'Pending Approval').length;
  const totalSpend = orders.reduce((sum, o) => sum + (o.status === 'Completed' ? o.totalCost : 0), 0);

  container.innerHTML = `
    <div class="procurement-layout animate-fade-in" style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; font-size: 0.85rem;">
      <div class="main-column">
        
        <!-- Metrics Header Overview -->
        <div class="glass-card" style="margin-bottom: 1.5rem;">
          <div class="card-header">
            <h3><i class="lucide-shopping-cart"></i> Procurement & Supply Chain Ledger</h3>
            <span class="badge badge-outline">Corporate Procurement</span>
          </div>
          <p class="card-desc">Request replacements for low stock medications. Payout ledger updates and inventory increments execute automatically.</p>
          
          <div class="console-row-three-split mt-3" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.8rem;">
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--brand-blue); display: block;">${totalOrders}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Total POs Placed</span>
            </div>
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--status-warning); display: block;">${pendingOrders}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Awaiting Manager Audit</span>
            </div>
            <div class="att-metric-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem; text-align: center;">
              <span class="att-metric-val" style="font-size: 1.5rem; font-weight: 700; color: var(--brand-green); display: block;">UGX ${totalSpend.toLocaleString()}</span>
              <span class="att-metric-lbl" style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Disbursed Capital Outlay</span>
            </div>
          </div>
        </div>

        <!-- Purchase Orders History -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-table"></i> Purchase Order (PO) Archive</h3>
            <span class="badge badge-outline">${orders.length} Records</span>
          </div>
          <div class="table-container mt-3">
            <table class="data-table" style="width: 100%;">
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
                      <td style="font-weight: 600;">${o.supplierName}</td>
                      <td>${o.itemName}</td>
                      <td>${o.quantity} units</td>
                      <td style="font-weight: 700;">UGX ${o.totalCost.toLocaleString()}</td>
                      <td><span class="badge-status ${isCompleted ? 'paid' : 'in-consultation'}">${o.status}</span></td>
                      <td>
                        ${isCompleted ? '<span style="color:var(--text-muted); font-size:0.7rem;">Completed</span>' : `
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

      <!-- Sidebar: Suppliers directory and PO dispatcher form -->
      <div class="sidebar-column" style="display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Dispatch PO -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-shopping-bag"></i> Request Replacements</h3>
          </div>
          <form id="procurement-dispatch-form" class="medical-form mt-2" style="font-size: 0.8rem;">
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Select Drug Supplier</label>
              <select id="po-supplier" required class="form-control select-premium">
                ${suppliers.map(s => `<option value="${s.name}">${s.name} (${s.rating}★)</option>`).join('')}
              </select>
            </div>

            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Select Medication Stock Item</label>
              <select id="po-item" required class="form-control select-premium">
                ${inventory.map(i => `<option value="${i.name}">${i.name} (Current: ${i.stock} units)</option>`).join('')}
              </select>
            </div>

            <div class="form-group" style="margin-bottom: 0.8rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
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

        <!-- Suppliers directory list -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-building"></i> Partner Suppliers</h3>
          </div>
          <div class="suppliers-list mt-2" style="display: flex; flex-direction: column; gap: 0.8rem;">
            ${suppliers.map(s => `
              <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.6rem; display: flex; align-items: center; justify-content: space-between;">
                <div>
                  <h4 style="margin:0; font-size:0.8rem; font-weight:600;">${s.name}</h4>
                  <span style="font-size:0.7rem; color:var(--text-muted);">${s.location}</span>
                </div>
                <div style="text-align:right;">
                  <span style="font-size:0.8rem; font-weight:700; color:var(--brand-green);">${s.rating} ★</span>
                  <div style="font-size:0.65rem; color:var(--text-muted);">${s.historyCount} orders</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    </div>
  `;

  // Attach handlers
  // 1. Approve purchase order button click
  container.querySelectorAll('.btn-approve-po').forEach(btn => {
    btn.addEventListener('click', () => {
      const poId = btn.getAttribute('data-po-id');
      db.approvePurchaseOrder(poId, 'Super Admin (John)');
      alert(`Procurement Purchase Order ${poId} approved!\nMedication stocks successfully increased. Payment disbursed and logged to accounts ledger.`);
      renderProcurement(container);
    });
  });

  // 2. Submit new PO form
  const form = container.querySelector('#procurement-dispatch-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const supplierName = container.querySelector('#po-supplier').value;
      const itemName = container.querySelector('#po-item').value;
      const quantity = parseInt(container.querySelector('#po-qty').value);
      const unitPrice = parseInt(container.querySelector('#po-price').value);

      db.addPurchaseOrder({ supplierName, itemName, quantity, unitPrice }, 'Super Admin (John)');
      alert(`Purchase Order request dispatched successfully!\nAwaiting managerial audit approval before payout dispatch.`);
      form.reset();
      renderProcurement(container);
    });
  }
}
