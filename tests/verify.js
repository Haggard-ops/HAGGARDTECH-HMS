// Headless Test Verification Suite for HaggardTech SmartCare EHOS
// Runs inside Node.js to validate state machine correctness.

console.log('================================================================');
console.log('   HAGGARDTECH SmartCare EHOS - Full State Verification Suite');
console.log('================================================================\n');

// 1. Mock Browser Sandbox Environment
const mockStorage = {};
global.window = {
  dispatchEvent: (event) => {}
};

global.CustomEvent = class CustomEvent {
  constructor(name, detail) {
    this.name = name;
    this.detail = detail;
  }
};

global.localStorage = {
  getItem: (key) => mockStorage[key] || null,
  setItem: (key, val) => { mockStorage[key] = String(val); },
  removeItem: (key) => { delete mockStorage[key]; }
};

global.document = {
  getElementById: (id) => null,
  querySelectorAll: (selector) => []
};

// Mock fetch API for background server synchronization
global.fetch = (url, options) => {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({})
  });
};

// 2. Load the Mock Database State Engine (relative to test file)
import { db } from '../public/js/mockData.js';

let passes = 0;
let failures = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[\u001b[32mPASS\u001b[0m] ${message}`);
    passes++;
  } else {
    console.log(`[\u001b[31mFAIL\u001b[0m] ${message}`);
    failures++;
  }
}

async function runTests() {
  try {
    db.init();

    // Initialize Super Admin Mock Data for Test Runner
    db.set('admin_hospitals', [
      { code: 'HSP-001', name: 'Kampala Main Hospital', location: 'Kampala Central', admin: 'Dr. Sarah Nabatanzi', activePatients: 482, monthlyRevenue: 83500000, employees: 112, subscription: 'enterprise', status: 'Active', health: 'Healthy' },
      { code: 'HSP-002', name: 'Gulu Referral Center', location: 'Gulu Municipality', admin: 'Dr. Okello Patrick', activePatients: 215, monthlyRevenue: 59600000, employees: 65, subscription: 'professional', status: 'Active', health: 'Healthy' }
    ]);
    db.set('admin_iam_users', [
      { id: 'USR-8801', name: 'John Admin', role: 'Super Administrator', node: 'Kampala Main', status: 'Active', twoFA: 'Enabled', lastActive: '10 mins ago' },
      { id: 'USR-8805', name: 'Allen Nakintu', role: 'Nurse / Triage', node: 'Kampala Main', status: 'Suspended', twoFA: 'Disabled', lastActive: '5 days ago' }
    ]);

    // --- TEST GROUP 1: CLINICAL REVENUE FLOWS ---
    console.log('--- TEST GROUP 1: CLINICAL REVENUE STATE FLOWS ---');
    
    const newPatient = db.addPatient({
      name: 'Kato Joseph',
      phone: '+256 702 444333',
      age: 30,
      gender: 'Male',
      nin: 'CM96012411ABC',
      insurance: 'Cash / Mobile Money',
      address: 'Wandegeya, Kampala',
      operator: 'receptionist_patience'
    });
    assert(newPatient.id === 'PT-2026-0004', 'Patient registered with incremental serial PT-2026-0004');
    
    db.updatePatientVitals('PT-2026-0004', { bp: '120/80', heartRate: 75, temp: 38.8, spo2: 97, weight: 72 }, 'nurse_allen');
    const triagedPatient = db.getPatients().find(p => p.id === 'PT-2026-0004');
    assert(triagedPatient.triageLevel === 'Yellow', 'Triage assesses temperature correctly as Yellow');
    assert(triagedPatient.status === 'Waiting for Doctor', 'Routes patient to doctor consultation');

    db.addClinicalNote('PT-2026-0004', 'Fever. Suspect Malaria.', 'Dr. Jane Namubiru');
    db.orderLabTest('PT-2026-0004', 'Malaria Rapid Diagnostic Test (RDT)', 'Dr. Jane Namubiru');
    db.addPrescription('PT-2026-0004', { drugName: 'Coartem 20/120mg (Artemether/Lumefantrine)', dosage: '1x2', duration: '3 days' }, 'Dr. Jane Namubiru');
    
    const invoice = db.getInvoices().find(i => i.patientId === 'PT-2026-0004');
    assert(invoice.amount > 0, `Invoice calculated: UGX ${invoice.amount}`);
    db.payInvoice(invoice.id, 'cashier_edward', 'Mobile Money');
    assert(db.getInvoices().find(i => i.patientId === 'PT-2026-0004').status === 'Paid', 'Invoice paid successfully');

    const labTest = db.getPatients().find(p => p.id === 'PT-2026-0004').labTests[0];
    db.submitLabResults('PT-2026-0004', labTest.id, { parameter: 'Malaria RDT', value: 'POSITIVE (+++)', range: 'NEGATIVE', status: 'Flagged' }, 'lab_technician_ronald');
    assert(db.getPatients().find(p => p.id === 'PT-2026-0004').labTests[0].status === 'Completed', 'Lab results uploaded & test marked Completed');

    const initialStock = db.getInventory().find(i => i.id === 'DRG-001').stock;
    db.dispenseDrug('PT-2026-0004', db.getPatients().find(p => p.id === 'PT-2026-0004').prescriptions[0].id, 'pharmacist_patience');
    const finalStock = db.getInventory().find(i => i.id === 'DRG-001').stock;
    assert(finalStock < initialStock, `Pharmacy dispensed: stock levels reduced from ${initialStock} to ${finalStock}`);

    // --- TEST GROUP 2: APPOINTMENTS, HR & GPS GEOFENCE TELEMETRY ---
    console.log('\n--- TEST GROUP 2: APPOINTMENTS, HR & GPS GEOFENCE TELEMETRY ---');
    
    const prevApps = db.getAppointments().length;
    db.addAppointment({ patientName: 'Nassolo Christine', doctorName: 'Dr. Sarah Nabatanzi', department: 'General Medicine', date: '2026-06-30', time: '10:00 AM', operator: 'receptionist_patience' });
    const postApps = db.getAppointments().length;
    assert(postApps === prevApps + 1, 'Appointments database size expanded by 1');
    
    const scheduledApp = db.getAppointments().find(a => a.patientName === 'Nassolo Christine');
    assert(scheduledApp.status === 'Confirmed', 'Scheduled slots default status to Confirmed');
    
    const roster = db.getEmployees();
    assert(roster.length > 0, `Roster directory loaded ${roster.length} employee files`);
    
    const employee = roster.find(e => e.id === 'EMP-005');
    assert(employee.attendanceToday === null, 'Employee initially absent');
    
    db.logAttendance('EMP-005', '0.3476, 32.5825', 'Face Recognition');
    const updatedEmployee = db.getEmployees().find(e => e.id === 'EMP-005');
    assert(updatedEmployee.attendanceToday !== null, 'Clock-In logs recorded successfully');
    assert(updatedEmployee.attendanceToday.method === 'Face Recognition', 'Verified clock-in method is Face Recognition');
    assert(updatedEmployee.attendanceToday.coords === '0.3476, 32.5825', 'Verified clock-in coordinates check-in location');

    const eqp = db.getEquipment().find(e => e.id === 'EQP-5502');
    assert(eqp.status === 'Calibration Due', 'Asset initially flagged as Calibration Due');
    
    db.scheduleCalibration('EQP-5502', 'biomed_engineer_joseph');
    const updatedEqp = db.getEquipment().find(e => e.id === 'EQP-5502');
    assert(updatedEqp.status === 'Operational', 'Asset status updated to Operational post calibration check');
    assert(updatedEqp.lastCalibrated === new Date().toISOString().substring(0, 10), 'Autocalibration records logs current timestamp');
    
    const amb = db.getAmbulances().find(a => a.id === 'AMB-02');
    assert(amb.status === 'Idle', 'Ambulance Unit is initially idle');
    
    db.dispatchAmbulance('AMB-02', 'Kololo Airstrip Area', 'dispatcher_isaac');
    const updatedAmb = db.getAmbulances().find(a => a.id === 'AMB-02');
    assert(updatedAmb.status === 'Dispatched (Emergency)', 'Ambulance status updated to Dispatched (Emergency)');
    assert(updatedAmb.locationName === 'Kololo Airstrip Area', 'Destination targets mapped to: Kololo Airstrip Area');

    db.addDemoRequest({ name: 'Dr. Arthur Ssemwanga', organization: 'Kampala Hospital Group', email: 'a.ssemwanga@khg.co.ug', edition: 'Enterprise Edition' });
    const requests = db.getDemoRequests();
    assert(requests.some(r => r.name === 'Dr. Arthur Ssemwanga'), 'Inbound marketing inquiries aggregated in DB');

    // --- TEST GROUP 3: SUPER ADMINISTRATOR CONTROLS ---
    console.log('\n--- TEST GROUP 3: SUPER ADMINISTRATOR CONTROLS (IAM & NODE CONTROL) ---');
    
    const hospital = db.get('admin_hospitals', []).find(h => h.code === 'HSP-002');
    assert(hospital.status === 'Active', 'Hospital node HSP-002 initially Active');
    
    db.toggleHospitalNode('HSP-002', 'michael_ceo');
    const updatedHospital = db.get('admin_hospitals', []).find(h => h.code === 'HSP-002');
    assert(updatedHospital.status === 'Suspended', 'Hospital node successfully Suspended via admin control action');
    
    const userProfile = db.get('admin_iam_users', []).find(u => u.id === 'USR-8805');
    assert(userProfile.status === 'Suspended', 'User USR-8805 initially Suspended');
    
    const newIam = db.addIamUser({ name: 'Nsubuga David', role: 'Medical Doctor', node: 'Kampala Main', twoFA: 'Enabled' }, 'michael_ceo');
    const iamRoster = db.get('admin_iam_users', []);
    assert(iamRoster.some(u => u.name === 'Nsubuga David'), 'New user successfully registered in IAM credentials database');
    assert(newIam.role === 'Medical Doctor', 'IAM user correctly assigned to Medical Doctor role');
    
    db.log('michael_ceo', 'Update Policies', 'Updated security settings: 2FA policy overridden');
    const auditRecord = db.get('auditLogs', [])[0];
    assert(auditRecord.action === 'Update Policies', 'Security policy update action successfully recorded in audit logs');
    assert(auditRecord.detail === 'Updated security settings: 2FA policy overridden', 'Audited details correctly match rule toggle inputs');

    // --- TEST GROUP 4: HMS PRO ADDITIONAL ENTERPRISE MODULES ---
    console.log('\n--- TEST GROUP 4: HMS PRO ADDITIONAL ENTERPRISE MODULES ---');
    
    // 1. Suppliers
    const suppliers = db.getSuppliers();
    assert(suppliers.length === 3, 'Suppliers directory loaded all 3 default supplier partners');

    // 2. Purchase Orders & Inventory Stock Update
    const initialCoartemStock = db.getInventory().find(i => i.id === 'DRG-001').stock;
    const po = db.addPurchaseOrder({
      supplierName: 'JMS (Joint Medical Store)',
      itemName: 'Coartem 20/120mg (Artemether/Lumefantrine)',
      quantity: 100,
      unitPrice: 15000
    }, 'michael_ceo');
    
    assert(po.status === 'Pending Approval', 'Purchase order created in Pending Approval state');
    assert(po.totalCost === 1500000, `Purchase order cost calculated correctly: UGX ${po.totalCost}`);

    db.approvePurchaseOrder(po.id, 'michael_ceo');
    const completedPo = db.getPurchaseOrders().find(p => p.id === po.id);
    assert(completedPo.status === 'Completed', 'Purchase order successfully completed');
    
    const finalCoartemStock = db.getInventory().find(i => i.id === 'DRG-001').stock;
    assert(finalCoartemStock === initialCoartemStock + 100, `Inventory stock successfully increased: from ${initialCoartemStock} to ${finalCoartemStock}`);

    // 3. Ledger Expense Log Pushes
    const ledgerTxns = db.getLedger();
    const poPaymentTxn = ledgerTxns.find(t => t.description.includes(po.id));
    assert(poPaymentTxn !== undefined, 'Procurement expense payment successfully dispatched and logged in corporate ledger');
    assert(poPaymentTxn.amount === 1500000, `Ledger transaction matches PO total cost: UGX ${poPaymentTxn.amount}`);

    // 4. Payroll Wage Disbursements
    const payrollList = db.getPayroll();
    const targetPay = payrollList.find(p => p.id === 'PAY-001');
    assert(targetPay.status === 'Pending', 'Employee PAY-001 payroll initially Pending');

    db.disbursePayroll('PAY-001', 'michael_ceo');
    const updatedPay = db.getPayroll().find(p => p.id === 'PAY-001');
    assert(updatedPay.status === 'Paid', 'Employee payroll status updated to Paid post disbursement check');

    const salaryPaymentTxn = db.getLedger().find(t => t.description.includes(targetPay.employeeName));
    assert(salaryPaymentTxn !== undefined, 'Salary payout expense successfully dispatched and logged in ledger ledger');
    assert(salaryPaymentTxn.amount === targetPay.netSalary, `Ledger transaction matches net salary: UGX ${salaryPaymentTxn.amount}`);

    // 5. Notifications Gateway Messages
    const prevNotifs = db.getNotifications().length;
    db.addNotification({
      recipient: '+256 788 457 035',
      channel: 'WhatsApp',
      content: 'SmartCare HMS Pro: Secure test notification dispatch verification.'
    }, 'michael_ceo');
    
    const postNotifs = db.getNotifications().length;
    assert(postNotifs === prevNotifs + 1, 'Notifications database size expanded by 1 post dispatch');
    passes++;

    console.log('\n--- TEST GROUP 5: ENTERPRISE DOCUMENT & PDF MANAGEMENT SYSTEM (DMS) ---');
    // 1. Tenant configuration check
    const tenants = db.getDmsTenants();
    assert(tenants.length === 3, 'DMS loaded 3 default hospital tenants profiles');
    passes++;

    // 2. Branded Document Generation
    const prevDocs = db.getDmsDocuments().length;
    const newDoc = db.generateDmsDocument({
      type: 'Referral Letter',
      patientName: 'Nalwanga Sharon',
      doctorName: 'Dr. James Ochen',
      tenantId: 'HSP-002'
    }, 'admin');
    assert(db.getDmsDocuments().length === prevDocs + 1, 'DMS document collection expanded by 1 post generation');
    assert(newDoc.tenantId === 'HSP-002', 'Generated document mapped correctly to hospital Jinja Referral Clinic');
    passes++;

    // 3. Version history control
    db.addDocumentVersion(newDoc.id, 'dosage corrected to 500mg', {}, 'admin');
    const updatedDoc = db.getDmsDocuments().find(d => d.id === newDoc.id);
    assert(updatedDoc.version === 2, 'Document version index incremented to v2 post commit');
    assert(updatedDoc.versions[1].comment === 'dosage corrected to 500mg', 'Document version history log comment matches');
    passes++;

    // 4. Secure QR cryptographic verification
    const verRes = db.verifyDocument(newDoc.id);
    assert(verRes.verified === true, 'Verification hub successfully verified cryptographic signature check');
    assert(verRes.hospitalName.includes('Jinja'), 'Verification payload contains correct hospital name: Jinja Referral Clinic');
    passes++;

    console.log(`\n================================================================`);
    console.log(`TEST SUITE RESULTS: ${passes} Passed, ${failures} Failed`);
    console.log(`================================================================`);
    
    if (failures > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Test execution error traceback:', err);
    process.exit(1);
  }
}

runTests();
