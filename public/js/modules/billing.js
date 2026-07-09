// EHOS Billing, Invoicing & Uganda Mobile Money Gateway Simulator
import { db } from '../mockData.js';

export function renderBilling(container) {
  const invoices = db.getInvoices();
  const unpaidInvoices = invoices.filter(i => i.status === 'Unpaid');

  // Selected invoice
  let activeInvoiceId = localStorage.getItem('ehos_active_invoice') || unpaidInvoices[0]?.id || '';
  let invoice = invoices.find(i => i.id === activeInvoiceId) || unpaidInvoices[0];

  container.innerHTML = `
    <div class="billing-layout animate-fade-in">
      <div class="main-column">
        
        <!-- Payment Gateway Portal -->
        <div class="gateway-card glass-card">
          <div class="card-header">
            <h3><i class="lucide-wallet"></i> Integrated Revenue & Payment Gateway</h3>
            <span class="badge badge-indigo">Checkout Terminal</span>
          </div>
          <p class="card-desc">Process patient hospital claims. Pre-integrated with Interswitch, MTN MoMo, and Airtel Money API.</p>

          ${!invoice ? `
            <div class="empty-state">
              <i class="lucide-check-circle text-success"></i>
              <p>No unpaid claims or invoices found.</p>
            </div>
          ` : `
            <div class="invoice-checkout-details">
              <!-- Invoice Meta Info -->
              <div class="invoice-meta-header">
                <div>
                  <h4>Invoice: <strong>${invoice.id}</strong></h4>
                  <span>Patient Name: <strong>${invoice.patientName}</strong> (${invoice.patientId})</span>
                </div>
                <div>
                  <span class="badge badge-status ${invoice.status.toLowerCase()}">${invoice.status}</span>
                </div>
              </div>

              <!-- Price Breakdown -->
              <div class="invoice-items-breakdown mt-3">
                <h5>Fee Assessment</h5>
                <div class="breakdown-table">
                  <div class="breakdown-row">
                    <span>Clinical Consultation Base Fee</span>
                    <strong>UGX 25,000</strong>
                  </div>
                  <div class="breakdown-row">
                    <span>Triage & Patient Vitals logging</span>
                    <strong>UGX 5,000</strong>
                  </div>
                  
                  <!-- Dynamic Itemizations depending on patient tests -->
                  ${invoice.patientId === 'PT-2026-0001' ? `
                    <div class="breakdown-row">
                      <span>Lab: Complete Blood Count (CBC) Panel</span>
                      <strong>UGX 45,000</strong>
                    </div>
                    <div class="breakdown-row">
                      <span>Pharmacy: Prenatal Multivitamins Refill Pack</span>
                      <strong>UGX 18,000</strong>
                    </div>
                  ` : ''}

                  ${invoice.patientId === 'PT-2026-0002' ? `
                    <div class="breakdown-row">
                      <span>Lab: Malaria Rapid Diagnostic Test (RDT)</span>
                      <strong>UGX 15,000</strong>
                    </div>
                  ` : ''}

                  <div class="breakdown-row total-row">
                    <span>Grand Total Claim Amount</span>
                    <span class="total-amount">UGX ${invoice.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <!-- Insurance Check -->
              <div class="insurance-preauth-card mt-3">
                <div class="preauth-header">
                  <h5><i class="lucide-shield-check"></i> Health Insurance Pre-Authorization</h5>
                  <span class="badge-preauth status-approved">VERIFIED</span>
                </div>
                <p class="text-xs text-muted">Coverage plan: <strong>${invoice.insurance}</strong></p>
                <div class="preauth-detail mt-2">
                  <i class="lucide-info"></i>
                  <span>${invoice.insurance.includes('Cash') ? 'Self-pay billing policy. Mobile money or Cash receipt required.' : 'Claim pre-approved. Patient copay is UGX 0. Submit to insurance broker portal.'}</span>
                </div>
              </div>

              <!-- Payment Form -->
              <div class="payment-method-selector mt-4">
                <h5>Choose Payment Mechanism:</h5>
                <div class="payment-tabs">
                  <label class="pay-tab">
                    <input type="radio" name="pay-method" value="momo" checked>
                    <span class="pay-tab-content">
                      <i class="lucide-smartphone"></i>
                      <strong>Mobile Money</strong>
                      <span>MTN / Airtel</span>
                    </span>
                  </label>
                  <label class="pay-tab">
                    <input type="radio" name="pay-method" value="cash">
                    <span class="pay-tab-content">
                      <i class="lucide-banknote"></i>
                      <strong>Physical Cash</strong>
                      <span>OTC Drawer</span>
                    </span>
                  </label>
                  <label class="pay-tab">
                    <input type="radio" name="pay-method" value="card">
                    <span class="pay-tab-content">
                      <i class="lucide-credit-card"></i>
                      <strong>Visa/Mastercard</strong>
                      <span>Point of Sale</span>
                    </span>
                  </label>
                </div>

                <!-- Dynamic Form Inputs -->
                <div class="payment-inputs-panel mt-3">
                  <div id="momo-inputs" class="pay-input-group">
                    <div class="form-row">
                      <div class="form-group">
                        <label>Mobile Money Operator</label>
                        <select id="momo-operator" class="form-control select-premium">
                          <option value="mtn">MTN MoMo Uganda</option>
                          <option value="airtel">Airtel Money Uganda</option>
                        </select>
                      </div>
                      <div class="form-group">
                        <label for="momo-number">Subscriber Wallet Number *</label>
                        <input type="tel" id="momo-number" placeholder="e.g. +256 772 555888" value="+256 772 123456" class="form-control">
                      </div>
                    </div>
                    <button class="btn btn-primary btn-momo-trigger w-full mt-2"><i class="lucide-send"></i> Push USSD Payment Request</button>
                  </div>

                  <div id="cash-inputs" class="pay-input-group hidden">
                    <div class="form-group">
                      <label for="cash-received">Cash Amount Received (UGX) *</label>
                      <input type="number" id="cash-received" value="${invoice.amount}" class="form-control">
                    </div>
                    <button class="btn btn-primary btn-cash-trigger w-full mt-2"><i class="lucide-check"></i> Confirm Cash Payment & Close Invoice</button>
                  </div>

                  <div id="card-inputs" class="pay-input-group hidden">
                    <p class="text-xs text-muted mb-2">Ensure POS credit card reader is connected via USB/Bluetooth.</p>
                    <button class="btn btn-primary btn-card-trigger w-full"><i class="lucide-credit-card"></i> Ingest Card POS Transaction</button>
                  </div>
                </div>
              </div>

            </div>
          `}
        </div>

        <!-- System Invoices Ledger -->
        <div class="logs-card glass-card" style="margin-top: 2rem;">
          <div class="card-header">
            <h3><i class="lucide-receipt"></i> General Billing Ledger</h3>
            <span class="badge badge-outline">${invoices.length} Invoices</span>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Coverage Type</th>
                  <th>Total Due</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${invoices.map(inv => `
                  <tr class="${inv.id === invoice?.id ? 'active-row' : ''}">
                    <td><strong>${inv.id}</strong></td>
                    <td>${inv.patientId}</td>
                    <td>${inv.patientName}</td>
                    <td><span class="badge-operator">${inv.insurance.split(' (')[0]}</span></td>
                    <td>UGX ${inv.amount.toLocaleString()}</td>
                    <td>
                      <span class="badge badge-status ${inv.status.toLowerCase()}">
                        ${inv.status}
                      </span>
                    </td>
                    <td>${inv.date}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <!-- Sidebar Queue Column -->
      <div class="sidebar-column">
        <div class="triage-queue-card glass-card">
          <div class="card-header">
            <h3><i class="lucide-clock"></i> Unpaid Invoice Queue</h3>
            <span class="badge badge-danger">${unpaidInvoices.length} Unpaid</span>
          </div>
          <div class="queue-list">
            ${unpaidInvoices.length === 0 ? `
              <div class="empty-state">
                <i class="lucide-smile"></i>
                <p>All invoices cleared!</p>
              </div>
            ` : unpaidInvoices.map(inv => `
              <div class="queue-item ${inv.id === invoice?.id ? 'active' : ''}" data-id="${inv.id}">
                <div class="queue-info">
                  <strong>${inv.patientName}</strong>
                  <span>UGX ${inv.amount.toLocaleString()} | ID: ${inv.id}</span>
                </div>
                <span class="triage-indicator triage-red">Unpaid</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- USSD Mobile Money Overlay Simulator -->
    <div id="ussd-modal" class="modal-container hidden">
      <div class="modal-content ussd-modal-frame">
        <div class="ussd-phone-screen">
          <div class="ussd-phone-header">
            <span>MTN MoMo Security Gateway</span>
          </div>
          <div class="ussd-phone-body">
            <div class="ussd-alert-icon"><i class="lucide-smartphone"></i></div>
            <h4>Authorize Transaction</h4>
            <p>Enter MTN MoMo PIN to authorize payment of <strong>UGX ${invoice?.amount.toLocaleString()}</strong> to <strong>HaggardTech SmartCare EHOS</strong>.</p>
            <div class="ussd-pin-sim font-mono">****</div>
            <p class="text-xs text-muted">A push prompt has been sent to subscriber mobile handset.</p>
          </div>
          <div class="ussd-phone-footer">
            <button class="btn btn-sm btn-success btn-momo-approve">Simulate PIN Entry Approved</button>
            <button class="btn btn-sm btn-outline btn-close-modal">Reject/Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach event handlers
  if (!invoice) return;

  // Switching selected invoice in queue
  container.querySelectorAll('.billing-layout .queue-item').forEach(item => {
    item.addEventListener('click', () => {
      const invId = item.getAttribute('data-id');
      localStorage.setItem('ehos_active_invoice', invId);
      renderBilling(container);
    });
  });

  // Switch billing mechanism tabs
  const payRadios = container.querySelectorAll('input[name="pay-method"]');
  payRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const val = e.target.value;
      container.querySelector('#momo-inputs').classList.toggle('hidden', val !== 'momo');
      container.querySelector('#cash-inputs').classList.toggle('hidden', val !== 'cash');
      container.querySelector('#card-inputs').classList.toggle('hidden', val !== 'card');
    });
  });

  // USSD modal elements
  const ussdModal = container.querySelector('#ussd-modal');
  const btnCloseUssd = ussdModal.querySelector('.btn-close-modal');
  const btnApproveUssd = ussdModal.querySelector('.btn-momo-approve');

  // Triggering Mobile Money
  container.querySelector('.btn-momo-trigger').addEventListener('click', () => {
    const num = container.querySelector('#momo-number').value;
    const op = container.querySelector('#momo-operator').value;
    if (!num) {
      alert('Please enter a valid mobile phone wallet number.');
      return;
    }
    ussdModal.classList.remove('hidden');
  });

  btnCloseUssd.addEventListener('click', (e) => {
    e.preventDefault();
    ussdModal.classList.add('hidden');
  });

  btnApproveUssd.addEventListener('click', () => {
    ussdModal.classList.add('hidden');
    db.payInvoice(invoice.id, 'cashier_edward', 'Mobile Money (MTN/Airtel)');
    alert(`Payment Approved! Invoice ${invoice.id} status updated to Paid. Revenue ledger synchronized.`);
    
    // Clear selections and redraw
    localStorage.removeItem('ehos_active_invoice');
    renderBilling(container);
  });

  // Triggering cash checkout
  container.querySelector('.btn-cash-trigger').addEventListener('click', () => {
    db.payInvoice(invoice.id, 'cashier_edward', 'Physical Cash');
    alert(`Payment Approved! Cash Transaction logged in audit trail. Invoice status updated to Paid.`);
    localStorage.removeItem('ehos_active_invoice');
    renderBilling(container);
  });

  // Triggering card checkout
  container.querySelector('.btn-card-trigger').addEventListener('click', () => {
    db.payInvoice(invoice.id, 'cashier_edward', 'POS Credit Card');
    alert(`POS Connection Active: Successfully processed credit card transaction. Invoice status updated to Paid.`);
    localStorage.removeItem('ehos_active_invoice');
    renderBilling(container);
  });
}
