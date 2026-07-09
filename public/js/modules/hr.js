// EHOS HR, Employees, and Payroll Module
import { db } from '../mockData.js?v=3';

export function renderHR(container) {
  const employees = db.getEmployees();
  const payroll = db.getPayroll();
  const activeView = localStorage.getItem('ehos_active_view') || 'hr-directory';
  const currentRole = localStorage.getItem('ehos_active_role') || 'admin';

  // Sub-Navigation tabs header for HR Module
  const hrSubNav = `
    <div class="dashboard-sub-nav" style="margin-bottom: 1.5rem; display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
      <button class="btn btn-sm ${activeView === 'hr-directory' ? 'btn-primary' : 'btn-outline'}" data-hr-view="hr-directory">
        <i class="lucide-users"></i> Staff Directory
      </button>
      <button class="btn btn-sm ${activeView === 'hr-payroll' ? 'btn-primary' : 'btn-outline'}" data-hr-view="hr-payroll">
        <i class="lucide-wallet"></i> Payroll register
      </button>
      <button class="btn btn-sm ${activeView === 'hr-leave' ? 'btn-primary' : 'btn-outline'}" data-hr-view="hr-leave">
        <i class="lucide-calendar-days"></i> Shifts & Leaves
      </button>
    </div>
  `;

  // -------------------------------------------------------------
  // VIEW 1: STAFF DIRECTORY
  // -------------------------------------------------------------
  if (activeView === 'hr-directory' || activeView === 'hr-recruitment') {
    container.innerHTML = `
      <div class="hr-module animate-fade-in" style="font-size: 0.85rem;">
        ${hrSubNav}

        <div class="glass-card">
          <div class="card-header" style="justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.8rem;">
            <div>
              <h3><i class="lucide-contact"></i> Employee Directory Register</h3>
              <p class="card-desc" style="margin: 0.2rem 0 0;">Hospital clinicians, lab specialists, pharmacists, and administrative rosters.</p>
            </div>
            ${currentRole === 'admin' ? `
              <button class="btn btn-sm btn-primary" id="btn-register-staff">
                <i class="lucide-user-plus"></i> Register Employee
              </button>
            ` : ''}
          </div>

          <div class="table-container" style="margin-top: 1.5rem;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Staff ID</th>
                  <th>Employee Name</th>
                  <th>Role Scope</th>
                  <th>Duty Status</th>
                  <th>Shift Assignment</th>
                  <th>Base Salary</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${employees.map(emp => {
                  const status = emp.status || 'On Duty';
                  const shift = emp.shift || 'Day Shift';
                  const salary = emp.baseSalary || 2000000;
                  
                  let statusBadge = `<span class="badge badge-success" style="background:rgba(9,130,62,0.15); color:var(--status-normal);">${status}</span>`;
                  if (status === 'On Leave') {
                    statusBadge = `<span class="badge" style="background:rgba(255,167,38,0.15); color:#FFA726;">On Leave</span>`;
                  } else if (status === 'Suspended') {
                    statusBadge = `<span class="badge badge-danger" style="background:rgba(239,83,80,0.15); color:#EF5350;">Suspended</span>`;
                  }

                  let actionHtml = '';
                  if (currentRole === 'admin') {
                    actionHtml = `
                      <button class="btn btn-xs btn-outline btn-edit-staff" data-id="${emp.id}">
                        <i class="lucide-edit-2"></i> Edit
                      </button>
                    `;
                  } else {
                    actionHtml = `<span style="color:var(--text-muted); font-size:0.75rem;">No action</span>`;
                  }

                  return `
                    <tr>
                      <td><strong>${emp.id}</strong></td>
                      <td>
                        <strong>${emp.name}</strong>
                        <div class="vendor-subtext">${emp.email || 'N/A'} | ${emp.contact || 'N/A'}</div>
                      </td>
                      <td>${emp.role}</td>
                      <td>${statusBadge}</td>
                      <td><span class="badge-shelf"><i class="lucide-clock"></i> ${shift}</span></td>
                      <td><strong>UGX ${salary.toLocaleString()}</strong></td>
                      <td>${actionHtml}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Add Employee Modal dialog -->
      <div id="staff-reg-modal" class="modal-container hidden">
        <div class="modal-content glass-card" style="width: 400px; padding: 2rem;">
          <div class="modal-header">
            <h3><i class="lucide-user-plus"></i> Register Employee</h3>
            <button class="btn-close-modal"><i class="lucide-x"></i></button>
          </div>
          <form id="staff-reg-form" style="margin-top: 1rem; font-size: 0.85rem;">
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Full Employee Name *</label>
              <input type="text" id="staff-name" required class="form-control" placeholder="e.g. Nalwanga Sharon">
            </div>
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Role Scope *</label>
              <select id="staff-role" required class="form-control">
                <option value="Doctor">Medical Doctor</option>
                <option value="Nurse">Clinic Nurse</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Lab Tech">Lab Specialist</option>
                <option value="Admin">Administrator</option>
              </select>
            </div>
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Phone Number *</label>
              <input type="tel" id="staff-phone" required class="form-control" placeholder="e.g. +256 788 123456">
            </div>
            <div class="form-group" style="margin-bottom: 0.8rem;">
              <label>Email Address</label>
              <input type="email" id="staff-email" class="form-control" placeholder="e.g. sharon@smartcare.com">
            </div>
            <div class="form-group" style="margin-bottom: 1.2rem;">
              <label>Base Salary (UGX Monthly) *</label>
              <input type="number" id="staff-salary" required min="500000" step="50000" value="2500000" class="form-control">
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">Create Staff Record</button>
              <button type="button" class="btn btn-outline btn-close-modal">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Bind registration events
    const regModal = container.querySelector('#staff-reg-modal');
    const regForm = container.querySelector('#staff-reg-form');
    const regBtn = container.querySelector('#btn-register-staff');

    if (regBtn && regModal) {
      regBtn.addEventListener('click', () => {
        regModal.classList.remove('hidden');
      });
    }

    container.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        regModal.classList.add('hidden');
        regForm.reset();
      });
    });

    if (regForm) {
      regForm.submitListener = (e) => {
        e.preventDefault();
        const name = container.querySelector('#staff-name').value;
        const role = container.querySelector('#staff-role').value;
        const phone = container.querySelector('#staff-phone').value;
        const email = container.querySelector('#staff-email').value || 'N/A';
        const salary = parseInt(container.querySelector('#staff-salary').value);

        const newId = `EMP-00${employees.length + 1}`;
        const newEmp = {
          id: newId,
          name,
          role,
          department: role === 'Doctor' ? 'General Medicine' : (role === 'Lab Tech' ? 'Pathology LIS' : 'General Care'),
          contact: phone,
          email,
          baseSalary: salary,
          status: 'On Duty',
          shift: 'Day Shift'
        };

        employees.push(newEmp);
        db.set('employees', employees);

        // Add payroll entry
        const payrollList = db.getPayroll();
        payrollList.push({
          id: `PAY-00${payrollList.length + 1}`,
          employeeName: name,
          baseSalary: salary,
          allowances: Math.floor(salary * 0.1),
          taxRate: 10,
          netSalary: Math.floor(salary * 0.9 + (salary * 0.1)),
          status: 'Pending',
          month: 'June 2026'
        });
        db.set('pro_payroll', payrollList);

        db.log('Admin', 'Register Staff', `Registered employee ${name} (${newId})`);
        
        regModal.classList.add('hidden');
        regForm.reset();
        renderHR(container);
      };
      regForm.addEventListener('submit', regForm.submitListener);
    }

    // Bind Edit Staff Trigger
    container.querySelectorAll('.btn-edit-staff').forEach(btn => {
      btn.addEventListener('click', () => {
        const staffId = btn.getAttribute('data-id');
        const emp = employees.find(e => e.id === staffId);
        if (!emp) return;

        window.dispatchEvent(new CustomEvent('ehos_edit_record', {
          detail: {
            entity: 'Employee Record',
            id: emp.id,
            fields: [
              { name: 'name', label: 'Employee Name', type: 'text', value: emp.name },
              { name: 'role', label: 'Role Scope', type: 'text', value: emp.role },
              { name: 'department', label: 'Department', type: 'text', value: emp.department || 'General Medicine' },
              { name: 'contact', label: 'Phone Number', type: 'text', value: emp.contact || '' },
              { name: 'shift', label: 'Shift Duty', type: 'select', options: ['Day Shift', 'Night Shift', 'On Call'], value: emp.shift || 'Day Shift' },
              { name: 'status', label: 'Duty Status', type: 'select', options: ['On Duty', 'On Leave', 'Suspended'], value: emp.status || 'On Duty' },
              { name: 'baseSalary', label: 'Base Salary (UGX)', type: 'number', value: emp.baseSalary || 2000000 }
            ],
            onSave: (updatedValues) => {
              const allEmps = db.getEmployees();
              const idx = allEmps.findIndex(e => e.id === emp.id);
              if (idx !== -1) {
                allEmps[idx] = {
                  ...allEmps[idx],
                  ...updatedValues,
                  baseSalary: parseInt(updatedValues.baseSalary)
                };
                db.set('employees', allEmps);
                db.log('Admin', 'Edit Staff', `Modified parameters for employee ${emp.id} - ${updatedValues.name}`);
              }
            }
          }
        }));
      });
    });
  }

  // -------------------------------------------------------------
  // VIEW 2: PAYROLL REGISTER
  // -------------------------------------------------------------
  else if (activeView === 'hr-payroll') {
    const pendingPayroll = payroll.filter(p => p.status === 'Pending');

    container.innerHTML = `
      <div class="hr-module animate-fade-in" style="font-size: 0.85rem;">
        ${hrSubNav}

        <div class="glass-card">
          <div class="card-header" style="justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.8rem;">
            <div>
              <h3><i class="lucide-wallet"></i> Corporate Payroll Register</h3>
              <p class="card-desc" style="margin: 0.2rem 0 0;">Manage employee salary disbursements. Disbursing automatically debits the ledger.</p>
            </div>
            ${pendingPayroll.length > 0 && currentRole === 'admin' ? `
              <button class="btn btn-sm btn-primary" id="btn-process-bulk-payroll" style="background: linear-gradient(135deg, var(--brand-blue) 0%, var(--brand-green) 100%); border:none;">
                <i class="lucide-dollar-sign"></i> Disburse June Payroll (${pendingPayroll.length} Pending)
              </button>
            ` : ''}
          </div>

          <div class="table-container" style="margin-top: 1.5rem;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Payroll ID</th>
                  <th>Employee Name</th>
                  <th>Base Salary</th>
                  <th>Allowances</th>
                  <th>Tax Deductions</th>
                  <th>Net Payout</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${payroll.map(p => {
                  const tax = p.taxRate ? Math.floor(p.baseSalary * (p.taxRate / 100)) : 200000;
                  const isPending = p.status === 'Pending';
                  
                  return `
                    <tr>
                      <td><strong>${p.id}</strong></td>
                      <td style="font-weight: 700;">${p.employeeName}</td>
                      <td>UGX ${p.baseSalary.toLocaleString()}</td>
                      <td>UGX ${(p.allowances || 0).toLocaleString()}</td>
                      <td style="color:#EF5350;">- UGX ${tax.toLocaleString()}</td>
                      <td style="color:var(--brand-green); font-weight:700;">UGX ${p.netSalary.toLocaleString()}</td>
                      <td>
                        <span class="badge ${isPending ? 'badge-warning' : 'badge-success'}" style="background:${isPending ? 'rgba(255,167,38,0.15)' : 'rgba(9,130,62,0.15)'}; color:${isPending ? '#FFA726' : 'var(--status-normal)'};">
                          ${p.status}
                        </span>
                      </td>
                      <td>
                        ${isPending && currentRole === 'admin' ? `
                          <button class="btn btn-xs btn-primary btn-disburse-single" data-id="${p.id}">
                            Disburse
                          </button>
                        ` : `<span style="color:var(--text-muted); font-size:0.75rem;">Processed</span>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Bind Disburse single salary
    container.querySelectorAll('.btn-disburse-single').forEach(btn => {
      btn.addEventListener('click', () => {
        const payId = btn.getAttribute('data-id');
        const payItem = payroll.find(p => p.id === payId);
        if (payItem) {
          if (confirm(`Authorize salary disbursement of UGX ${payItem.netSalary.toLocaleString()} to ${payItem.employeeName}?`)) {
            db.disbursePayroll(payId, 'admin_accountant');
            alert(`Disbursement successful! salary dispatched to ${payItem.employeeName}.`);
            renderHR(container);
          }
        }
      });
    });

    // Bind Bulk Process Payroll
    const bulkBtn = container.querySelector('#btn-process-bulk-payroll');
    if (bulkBtn) {
      bulkBtn.addEventListener('click', () => {
        if (confirm(`Confirm bulk salary disbursement for all ${pendingPayroll.length} pending employee files? This will automatically debit the accounting ledger.`)) {
          let totalCost = 0;
          pendingPayroll.forEach(p => {
            db.disbursePayroll(p.id, 'admin_accountant');
            totalCost += p.netSalary;
          });
          alert(`Bulk payroll processing complete!\nUGX ${totalCost.toLocaleString()} total net payout disbursed and ledger records cleared.`);
          renderHR(container);
        }
      });
    }
  }

  // -------------------------------------------------------------
  // VIEW 3: LEAVE & SHIFTS MANAGEMENT
  // -------------------------------------------------------------
  else if (activeView === 'hr-leave') {
    // Simulated active leave applications
    let leaveApplications = [
      { id: 'LR-001', name: 'Ronald Kasule', type: 'Sick Leave', reason: 'Medical Check-up', start: '2026-07-02', end: '2026-07-05', status: 'Pending' },
      { id: 'LR-002', name: 'Nurse Allen Nakintu', type: 'Annual Leave', reason: 'Family Vacation', start: '2026-07-10', end: '2026-07-24', status: 'Pending' }
    ];

    if (!localStorage.getItem('ehos_leave_applications')) {
      localStorage.setItem('ehos_leave_applications', JSON.stringify(leaveApplications));
    }
    const leaves = JSON.parse(localStorage.getItem('ehos_leave_applications'));

    container.innerHTML = `
      <div class="hr-module animate-fade-in" style="font-size: 0.85rem;">
        ${hrSubNav}

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
          
          <!-- Column 1: Shift duties -->
          <div class="glass-card">
            <div class="card-header">
              <h3><i class="lucide-clock"></i> Clinical Shift Roster</h3>
            </div>
            <p class="card-desc">Current active duty schedules mapped to institutional nodes.</p>
            
            <div style="margin-top: 1.2rem; display: flex; flex-direction: column; gap: 0.8rem;">
              ${employees.map(emp => `
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
                  <div>
                    <strong style="color:#fff; display:block;">${emp.name}</strong>
                    <span style="font-size:0.7rem; color:var(--text-muted);">${emp.role} | ${emp.department || 'General Clinic'}</span>
                  </div>
                  <span class="badge badge-outline" style="color:var(--brand-blue); border-color:var(--brand-blue);"><i class="lucide-alarm-clock" style="font-size:0.7rem; vertical-align:middle;"></i> ${emp.shift || 'Day Shift'}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Column 2: Leave Request approvals -->
          <div class="glass-card">
            <div class="card-header">
              <h3><i class="lucide-calendar-days"></i> Leave Request Authorization</h3>
              <span class="badge badge-danger">${leaves.filter(l => l.status === 'Pending').length} Action Required</span>
            </div>
            <p class="card-desc">Approve or reject employee leave applications.</p>
            
            <div style="margin-top: 1.2rem; display: flex; flex-direction: column; gap: 1rem;">
              ${leaves.length === 0 ? `
                <div class="empty-state">
                  <i class="lucide-check-circle text-success"></i>
                  <p>All leave applications processed.</p>
                </div>
              ` : leaves.map(l => `
                <div class="leave-card" style="border: 1px solid var(--border-color); padding: 1rem; border-radius: 6px; background: rgba(255,255,255,0.01);">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
                    <strong style="color:#fff; font-size:0.85rem;">${l.name}</strong>
                    <span class="badge" style="background:rgba(255,167,38,0.1); color:#FFA726;">${l.type}</span>
                  </div>
                  <div style="font-size:0.75rem; color:var(--text-muted); line-height:1.4; margin-bottom:0.8rem;">
                    <div><strong>Reason:</strong> ${l.reason}</div>
                    <div><strong>Dates:</strong> ${l.start} to ${l.end}</div>
                    <div><strong>Status:</strong> <span style="font-weight:700; color:#FFA726;">${l.status}</span></div>
                  </div>
                  ${l.status === 'Pending' && currentRole === 'admin' ? `
                    <div style="display:flex; gap:0.4rem; justify-content:flex-end;">
                      <button class="btn btn-xs btn-outline btn-reject-leave" data-id="${l.id}" style="border-color:#EF5350; color:#EF5350;">Reject</button>
                      <button class="btn btn-xs btn-primary btn-approve-leave" data-id="${l.id}">Approve</button>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>

        </div>
      </div>
    `;

    // Bind leave actions
    container.querySelectorAll('.btn-approve-leave').forEach(btn => {
      btn.addEventListener('click', () => {
        const leaveId = btn.getAttribute('data-id');
        const lIndex = leaves.findIndex(l => l.id === leaveId);
        if (lIndex !== -1) {
          leaves[lIndex].status = 'Approved';
          localStorage.setItem('ehos_leave_applications', JSON.stringify(leaves));

          // Set employee status to On Leave
          const empObj = employees.find(e => e.name === leaves[lIndex].name);
          if (empObj) {
            empObj.status = 'On Leave';
            db.set('employees', employees);
          }

          db.log('Admin', 'Approve Leave', `Approved leave request for ${leaves[lIndex].name}`);
          alert(`Leave request approved successfully! Staff status updated to "On Leave".`);
          renderHR(container);
        }
      });
    });

    container.querySelectorAll('.btn-reject-leave').forEach(btn => {
      btn.addEventListener('click', () => {
        const leaveId = btn.getAttribute('data-id');
        const lIndex = leaves.findIndex(l => l.id === leaveId);
        if (lIndex !== -1) {
          leaves[lIndex].status = 'Rejected';
          localStorage.setItem('ehos_leave_applications', JSON.stringify(leaves));
          db.log('Admin', 'Reject Leave', `Rejected leave request for ${leaves[lIndex].name}`);
          alert(`Leave request rejected.`);
          renderHR(container);
        }
      });
    });
  }

  // Attach Sub-navigation Click events to switch tabs
  container.querySelectorAll('.dashboard-sub-nav button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = btn.getAttribute('data-hr-view');
      localStorage.setItem('ehos_active_view', target);
      
      // Dispatch state change to re-trigger layout loads
      window.dispatchEvent(new CustomEvent('ehos_state_change'));
    });
  });
}
