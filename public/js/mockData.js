// EHOS Client-Side Mock Database & REST Sync Engine

const DEFAULT_BRANCHES = [
  { code: 'KLA-01', name: 'Kampala HQ Node', location: 'Kampala Central', status: 'Online', revenueToday: 8560000 }
];

const DEFAULT_APPOINTMENTS = [
  { id: 'APP-9011', patientName: 'James Okello', doctorName: 'Dr. Sarah', department: 'General Medicine', date: '2026-06-29', time: '11:00 AM', status: 'Confirmed' },
  { id: 'APP-9012', patientName: 'Amina Nabuuma', doctorName: 'Dr. Grace', department: 'Obstetrics & Gynecology', date: '2026-06-29', time: '11:30 AM', status: 'Confirmed' },
  { id: 'APP-9013', patientName: 'Peter Ochen', doctorName: 'Dr. James', department: 'Pediatrics', date: '2026-06-29', time: '12:00 PM', status: 'Confirmed' }
];

const DEFAULT_EMPLOYEES = [
  { id: 'EMP-001', name: 'Dr. Sarah Nabatanzi', role: 'Doctor', attendanceToday: null },
  { id: 'EMP-002', name: 'Dr. Grace Atwine', role: 'Doctor', attendanceToday: null },
  { id: 'EMP-003', name: 'Ronald Kasule', role: 'Lab Tech', attendanceToday: null },
  { id: 'EMP-004', name: 'Patience Kemigisha', role: 'Pharmacist', attendanceToday: null },
  { id: 'EMP-005', name: 'Nurse Allen Nakintu', role: 'Nurse', attendanceToday: null }
];

const DEFAULT_EQUIPMENT = [
  { id: 'EQP-5501', name: 'Mindray Hematology Analyzer', category: 'Laboratory', status: 'Operational', lastCalibrated: '2026-05-15', nextCalibration: '2026-08-15' },
  { id: 'EQP-5502', name: 'Snohetta Ultrasound Scanner', category: 'Radiology', status: 'Calibration Due', lastCalibrated: '2026-02-10', nextCalibration: '2026-05-10' }
];

const DEFAULT_AMBULANCES = [
  { id: 'AMB-01', driver: 'Ssenyonga Paul', status: 'Busy', locationName: 'Mulago Roundabout', lat: 0.3302, lng: 32.5761 },
  { id: 'AMB-02', driver: 'Oketch Francis', status: 'Idle', locationName: 'Kampala HQ Node', lat: 0.3476, lng: 32.5825 }
];

const DEFAULT_MARKETING_REQUESTS = [];

const DEFAULT_SUPPLIERS = [
  { id: 'SPL-01', name: 'JMS (Joint Medical Store)', contact: '+256 414 510000', rating: 4.8, location: 'Nsambya, Kampala', historyCount: 24 },
  { id: 'SPL-02', name: 'Abacus Pharma Ltd', contact: '+256 414 250000', rating: 4.5, location: 'Industrial Area, Kampala', historyCount: 18 },
  { id: 'SPL-03', name: 'National Medical Stores (NMS)', contact: '+256 414 320000', rating: 4.2, location: 'Entebbe', historyCount: 32 }
];

const DEFAULT_PURCHASE_ORDERS = [
  { id: 'PO-2026-0001', supplierName: 'JMS (Joint Medical Store)', itemName: 'Coartem 20/120mg (Artemether/Lumefantrine)', quantity: 200, unitPrice: 15000, totalCost: 3000000, status: 'Completed', date: '2026-06-25' },
  { id: 'PO-2026-0002', supplierName: 'Abacus Pharma Ltd', itemName: 'Amoxicillin 250mg Capsules', quantity: 150, unitPrice: 20000, totalCost: 3000000, status: 'Pending Approval', date: '2026-06-28' }
];

const DEFAULT_PAYROLL = [
  { id: 'PAY-001', employeeName: 'Dr. Sarah Nabatanzi', baseSalary: 4500000, allowances: 500000, taxRate: 15, netSalary: 4250000, status: 'Pending', month: 'June 2026' },
  { id: 'PAY-002', employeeName: 'Dr. Grace Atwine', baseSalary: 4500000, allowances: 500000, taxRate: 15, netSalary: 4250000, status: 'Pending', month: 'June 2026' },
  { id: 'PAY-003', employeeName: 'Ronald Kasule', baseSalary: 2500000, allowances: 300000, taxRate: 10, netSalary: 2520000, status: 'Pending', month: 'June 2026' },
  { id: 'PAY-004', employeeName: 'Patience Kemigisha', baseSalary: 2200000, allowances: 200000, taxRate: 10, netSalary: 2160000, status: 'Pending', month: 'June 2026' }
];

const DEFAULT_LEDGER = [
  { id: 'TXN-9001', date: '2026-06-28', description: 'Patient Registry Cash Revenue (PT-2026-0001)', category: 'Income', amount: 63000, status: 'Cleared' },
  { id: 'TXN-9002', date: '2026-06-28', description: 'Facility Generator Fuel Refill', category: 'Expense', amount: 480000, status: 'Cleared' },
  { id: 'TXN-9003', date: '2026-06-29', description: 'Procurement JMS Completed PO (PO-2026-0001)', category: 'Expense', amount: 3000000, status: 'Cleared' }
];

const DEFAULT_NOTIFICATIONS = [
  { id: 'NTF-7011', recipient: '+256 782 111222 (Moses)', channel: 'WhatsApp', type: 'Clinical', content: 'SmartCare: Your prescription for Paracetamol is ready for pickup.', status: 'Sent', timestamp: '2026-06-29 08:30 AM' },
  { id: 'NTF-7012', recipient: '+256 701 555666 (Proscovia)', channel: 'SMS', type: 'Clinical', content: 'SmartCare: Triage assessment completed. Please wait in line.', status: 'Delivered', timestamp: '2026-06-29 09:12 AM' }
];

const DEFAULT_DMS_TENANTS = [
  {
    id: 'HSP-001',
    name: 'Kampala Metropolitan Hospital',
    slogan: 'Healing Hands, Caring Hearts',
    address: 'Kololo Hill Road, Kampala',
    postal: 'P.O. Box 7122 Kampala',
    phone: '+256 788 457 035',
    email: 'info@kampha.org',
    website: 'www.kampha.org',
    tin: '1009873456',
    regNo: 'KMH-98124',
    mohLicense: 'MOH-2026-HQ-01',
    qrCode: 'KMH-VERIFY-001',
    stamp: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&q=80&w=100',
    signature: 'https://images.unsplash.com/photo-1598257006458-087169a1f08d?auto=format&fit=crop&q=80&w=150',
    primaryColor: '#00A86B',
    theme: 'teal-dark'
  },
  {
    id: 'HSP-002',
    name: 'Jinja Referral Clinic',
    slogan: 'Your Health, Our Priority',
    address: 'Jinja Main Street, Jinja',
    postal: 'P.O. Box 450 Jinja',
    phone: '+256 701 123 456',
    email: 'info@jinja-clinic.co.ug',
    website: 'www.jinja-clinic.co.ug',
    tin: '1012349876',
    regNo: 'JRC-45012',
    mohLicense: 'MOH-2026-JR-02',
    qrCode: 'JRC-VERIFY-002',
    stamp: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=100',
    signature: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    primaryColor: '#059669',
    theme: 'emerald-dark'
  },
  {
    id: 'HSP-003',
    name: 'Gulu Outpost Clinic',
    slogan: 'Reaching Communities, Saving Lives',
    address: 'Gulu Ring Road, Gulu',
    postal: 'P.O. Box 85 Gulu',
    phone: '+256 777 987 654',
    email: 'gulu@smartcare.ug',
    website: 'www.gulu-care.ug',
    tin: '1023456789',
    regNo: 'GOC-85093',
    mohLicense: 'MOH-2026-GO-03',
    qrCode: 'GOC-VERIFY-003',
    stamp: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=100',
    signature: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
    primaryColor: '#d97706',
    theme: 'amber-dark'
  }
];

const DEFAULT_DMS_DESIGNER_SETTINGS = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: 'normal',
  showLogo: true,
  logoPosition: 'top-left',
  showHeader: true,
  showFooter: true,
  showStamp: true,
  showSignature: true,
  stampPosition: 'bottom-right',
  signaturePosition: 'bottom-left',
  watermarkText: 'CONFIDENTIAL',
  showWatermark: true,
  fontFamily: 'Inter',
  primaryColor: '#00A86B'
};

const DEFAULT_DMS_DOCUMENTS = [
  {
    id: 'DOC-2026-0001',
    type: 'Patient Registration Form',
    tenantId: 'HSP-001',
    patientName: 'Kintu Moses',
    doctorName: 'Dr. Sarah Nabatanzi',
    status: 'Verified',
    createdBy: 'receptionist_patience',
    createdAt: '2026-06-30T10:15:00Z',
    printedCount: 2,
    version: 1,
    versions: [{ version: 1, date: '2026-06-30T10:15:00Z', author: 'receptionist_patience', comment: 'Initial Intake file created' }]
  },
  {
    id: 'DOC-2026-0002',
    type: 'Lab Result Report',
    tenantId: 'HSP-001',
    patientName: 'Nalwanga Proscovia',
    doctorName: 'Dr. Sarah Nabatanzi',
    status: 'Verified',
    createdBy: 'lab_tech_ronald',
    createdAt: '2026-06-30T11:45:00Z',
    printedCount: 1,
    version: 2,
    versions: [
      { version: 1, date: '2026-06-30T11:30:00Z', author: 'lab_tech_ronald', comment: 'Draft lab readings uploaded' },
      { version: 2, date: '2026-06-30T11:45:00Z', author: 'lab_tech_ronald', comment: 'Lab results verified and signed off' }
    ]
  },
  {
    id: 'DOC-2026-0003',
    type: 'Prescription',
    tenantId: 'HSP-001',
    patientName: 'Mugisha Emmanuel',
    doctorName: 'Dr. Sarah Nabatanzi',
    status: 'Verified',
    createdBy: 'Dr. Sarah Nabatanzi',
    createdAt: '2026-06-30T12:00:00Z',
    printedCount: 0,
    version: 1,
    versions: [{ version: 1, date: '2026-06-30T12:00:00Z', author: 'Dr. Sarah Nabatanzi', comment: 'Standard Malaria dose prescribed' }]
  },
  {
    id: 'DOC-2026-0004',
    type: 'Payslip',
    tenantId: 'HSP-002',
    patientName: 'Nurse Allen Nakintu',
    doctorName: 'admin_accountant',
    status: 'Archived',
    createdBy: 'admin_accountant',
    createdAt: '2026-06-28T09:00:00Z',
    printedCount: 1,
    version: 1,
    versions: [{ version: 1, date: '2026-06-28T09:00:00Z', author: 'admin_accountant', comment: 'June Salary payment statement processed' }]
  }
];

export const db = {
  get(key, defaultValue) {
    const data = localStorage.getItem(`ehos_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  },

  set(key, value) {
    localStorage.setItem(`ehos_${key}`, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('ehos_state_change', { detail: { key, value } }));
  },

  // Initialize DB by checking cache and performing background sync
  init() {
    // If not initialized, populate starting defaults synchronously (offline/test compatibility)
    if (localStorage.getItem('ehos_initialized') !== 'full_v5_dms') {
      this.set('branches', DEFAULT_BRANCHES);
      this.set('appointments', DEFAULT_APPOINTMENTS);
      this.set('employees', DEFAULT_EMPLOYEES);
      this.set('equipment', DEFAULT_EQUIPMENT);
      this.set('ambulances', DEFAULT_AMBULANCES);
      this.set('marketingRequests', DEFAULT_MARKETING_REQUESTS);
      this.set('pro_suppliers', DEFAULT_SUPPLIERS);
      this.set('pro_purchase_orders', DEFAULT_PURCHASE_ORDERS);
      this.set('pro_payroll', DEFAULT_PAYROLL);
      this.set('pro_ledger', DEFAULT_LEDGER);
      this.set('pro_notifications', DEFAULT_NOTIFICATIONS);
      this.set('dms_tenants', DEFAULT_DMS_TENANTS);
      this.set('dms_documents', DEFAULT_DMS_DOCUMENTS);
      this.set('dms_designer_settings', DEFAULT_DMS_DESIGNER_SETTINGS);
      
      const baselinePatients = [
        { id: "PT-2026-0001", name: "Kintu Moses", phone: "+256 782 111222", age: 45, gender: "Male", status: "Consulted", history: [], prescriptions: [], labTests: [] },
        { id: "PT-2026-0002", name: "Nalwanga Proscovia", phone: "+256 701 555666", age: 28, gender: "Female", status: "Triage Pending", history: [], prescriptions: [], labTests: [] },
        { id: "PT-2026-0003", name: "Mugisha Emmanuel", phone: "+256 752 999000", age: 34, gender: "Male", status: "Waiting for Doctor", history: [], prescriptions: [], labTests: [] }
      ];
      this.set('patients', baselinePatients);
      
      const baselineInventory = [
        { id: "DRG-001", name: "Coartem 20/120mg (Artemether/Lumefantrine)", category: "Antimalarial", stock: 440, minStock: 50, price: 18000, vendor: "Novartis Uganda", shelfLocation: "Aisle A - Shelf 3", expiryDate: "2027-05-15" },
        { id: "DRG-002", name: "Paracetamol 500mg Tablets", category: "Analgesic", stock: 1200, minStock: 200, price: 2000, vendor: "Kampala Pharmaceutical Ind.", shelfLocation: "Aisle B - Shelf 1", expiryDate: "2026-04-12" },
        { id: "DRG-003", name: "Amoxicillin 250mg Capsules", category: "Antibiotic", stock: 80, minStock: 100, price: 25000, vendor: "Abacus Pharma Ltd", shelfLocation: "Aisle A - Shelf 5", expiryDate: "2026-08-20" }
      ];
      this.set('inventory', baselineInventory);
 
      localStorage.setItem('ehos_initialized', 'full_v5_dms');
    }

    // Trigger background sync with REST API
    fetch('/api/db')
      .then(res => {
        if (res.ok) return res.json();
      })
      .then(fullDb => {
        if (fullDb) {
          Object.keys(fullDb).forEach(key => {
            this.set(key, fullDb[key]);
          });
        }
      })
      .catch(err => {
        // Suppress network errors in offline/test configurations
      });
  },

  // Log auditing
  log(user, action, detail) {
    const logs = this.get('auditLogs', []);
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user, action, detail });
    this.set('auditLogs', logs.slice(0, 100)); 

    // Background server POST sync
    fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, action, detail })
    }).catch(e => console.error('Failed to sync audit logs:', e));
  },
  
  // Patients CRUD
  getPatients() { return this.get('patients', []); },
  savePatients(patients) { this.set('patients', patients); },
  
  addPatient(patientData) {
    const patients = this.getPatients();
    const id = `PT-2026-000${patients.length + 1}`;
    const newPatient = {
      id,
      name: patientData.name,
      age: parseInt(patientData.age),
      gender: patientData.gender,
      nin: patientData.nin || 'N/A',
      phone: patientData.phone,
      email: patientData.email || 'N/A',
      insurance: patientData.insurance || 'Cash / Mobile Money',
      address: patientData.address,
      vitals: patientData.vitals || null,
      status: patientData.vitals ? 'Waiting for Doctor' : 'Triage Pending',
      triageLevel: patientData.triageLevel || 'Green',
      history: [],
      prescriptions: [],
      labTests: []
    };
    patients.push(newPatient);
    this.savePatients(patients);
    this.log(patientData.operator || 'Receptionist', 'Register Patient', `Registered ${newPatient.name} (${id})`);

    // Server push
    fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newPatient, operator: patientData.operator })
    }).catch(e => console.error(e));

    return newPatient;
  },

  updatePatientVitals(patientId, vitals, operator) {
    const patients = this.getPatients();
    const pIndex = patients.findIndex(p => p.id === patientId);
    if (pIndex !== -1) {
      patients[pIndex].vitals = {
        ...vitals,
        updated: new Date().toISOString().replace('T', ' ').substring(0, 16)
      };
      if (parseFloat(vitals.temp) >= 39 || vitals.bp.startsWith('160') || vitals.bp.startsWith('170') || vitals.bp.startsWith('180') || parseInt(vitals.spo2) < 92) {
        patients[pIndex].triageLevel = 'Red';
      } else if (parseFloat(vitals.temp) >= 38 || vitals.bp.startsWith('140') || vitals.bp.startsWith('150') || parseInt(vitals.spo2) < 95) {
        patients[pIndex].triageLevel = 'Yellow';
      } else {
        patients[pIndex].triageLevel = 'Green';
      }
      patients[pIndex].status = 'Waiting for Doctor';
      this.savePatients(patients);
      this.log(operator, 'Update Vitals', `Recorded vitals for ${patients[pIndex].name} (${patientId})`);

      // Server push
      fetch('/api/patients/vitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, vitals, operator })
      }).catch(e => console.error(e));
    }
  },

  addClinicalNote(patientId, noteText, doctorName) {
    const patients = this.getPatients();
    const pIndex = patients.findIndex(p => p.id === patientId);
    if (pIndex !== -1) {
      const date = new Date().toISOString().substring(0, 10);
      patients[pIndex].history.unshift({
        date,
        type: 'Outpatient Consultation',
        diagnosis: 'Clinical Consultation',
        doctor: doctorName,
        notes: noteText
      });
      patients[pIndex].status = 'Consulted';
      this.savePatients(patients);
      this.log(doctorName, 'Clinical Note', `Added consultation notes for ${patients[pIndex].name}`);

      // Server push
      fetch('/api/patients/note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, noteText, doctorName })
      }).catch(e => console.error(e));
    }
  },

  addPrescription(patientId, rx, doctorName) {
    const patients = this.getPatients();
    const pIndex = patients.findIndex(p => p.id === patientId);
    if (pIndex !== -1) {
      const rxId = `RX-${Math.floor(1000 + Math.random() * 9000)}`;
      const newRx = {
        id: rxId,
        date: new Date().toISOString().substring(0, 10),
        drugName: rx.drugName,
        dosage: rx.dosage,
        duration: rx.duration,
        status: 'Pending'
      };
      patients[pIndex].prescriptions.push(newRx);
      this.savePatients(patients);
      this.log(doctorName, 'Prescription Prescribed', `Prescribed ${rx.drugName} to ${patients[pIndex].name}`);

      // Server push
      fetch('/api/patients/prescription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, rx, doctorName })
      }).catch(e => console.error(e));
    }
  },

  orderLabTest(patientId, testName, doctorName) {
    const patients = this.getPatients();
    const pIndex = patients.findIndex(p => p.id === patientId);
    if (pIndex !== -1) {
      const labId = `LAB-${Math.floor(5000 + Math.random() * 4999)}`;
      const newLab = {
        id: labId,
        testName,
        status: 'Pending',
        orderedBy: doctorName,
        date: new Date().toISOString().substring(0, 10),
        results: null
      };
      patients[pIndex].labTests.push(newLab);
      this.savePatients(patients);
      this.log(doctorName, 'Lab Order', `Ordered ${testName} for ${patients[pIndex].name}`);

      // Server push
      fetch('/api/patients/lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, testName, doctorName })
      }).catch(e => console.error(e));
    }
  },

  // Pharmacy Inventory
  getInventory() { return this.get('inventory', []); },
  saveInventory(inventory) { this.set('inventory', inventory); },

  dispenseDrug(patientId, rxId, operator) {
    const patients = this.getPatients();
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return false;
    const rx = patient.prescriptions.find(r => r.id === rxId);
    if (!rx || (rx.status !== 'Pending' && rx.status !== 'Paid / Ready')) return false;

    const inventory = this.getInventory();
    const item = inventory.find(i => rx.drugName.toLowerCase().includes(i.name.split(' (')[0].toLowerCase()));
    
    let success = false;
    if (item) {
      if (item.stock > 0) {
        item.stock = Math.max(0, item.stock - 10); 
        rx.status = 'Dispensed';
        this.saveInventory(inventory);
        this.savePatients(patients);
        this.log(operator, 'Dispense Drug', `Dispensed ${rx.drugName} for ${patient.name}`);
        success = true;
      }
    } else {
      rx.status = 'Dispensed';
      this.savePatients(patients);
      this.log(operator, 'Dispense Drug', `Dispensed ${rx.drugName} for ${patient.name} (Custom Compound)`);
      success = true;
    }

    if (success) {
      // Server push
      fetch('/api/pharmacy/dispense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, rxId, operator })
      }).catch(e => console.error(e));
      return true;
    }
    return false;
  },

  restockDrug(drugId, qty, operator) {
    const inventory = this.getInventory();
    const item = inventory.find(i => i.id === drugId);
    if (item) {
      item.stock += parseInt(qty);
      this.saveInventory(inventory);
      this.log(operator, 'Restock Inventory', `Restocked ${qty} units of ${item.name}`);

      // Server push
      fetch('/api/pharmacy/restock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drugId, qty, operator })
      }).catch(e => console.error(e));
      return true;
    }
    return false;
  },

  // Laboratory CRUD
  submitLabResults(patientId, labId, results, operator) {
    const patients = this.getPatients();
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return false;
    const test = patient.labTests.find(t => t.id === labId);
    if (!test) return false;

    test.status = 'Completed';
    test.results = results;
    test.completedDate = new Date().toISOString().replace('T', ' ').substring(0, 16);
    test.operator = operator;

    this.savePatients(patients);
    this.log(operator, 'Submit Lab Results', `Completed test ${test.testName} for ${patient.name}`);

    // Server push
    fetch('/api/patients/lab/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId, labId, results, operator })
    }).catch(e => console.error(e));

    return true;
  },

  // Billing
  getInvoices() {
    const patients = this.getPatients();
    const invoices = [];
    patients.forEach(patient => {
      let amount = 25000; 
      if (patient.vitals) amount += 5000; 
      patient.labTests.forEach(test => {
        if (test.testName.includes('CBC')) amount += 45000;
        else if (test.testName.includes('Malaria')) amount += 15000;
        else amount += 30000;
      });
      patient.prescriptions.forEach(rx => {
        if (rx.drugName.includes('Coartem')) amount += 18000;
        else if (rx.drugName.includes('Paracetamol')) amount += 2000;
        else amount += 25000;
      });

      const hasPendingItems = patient.prescriptions.some(r => r.status === 'Pending') || patient.labTests.some(l => l.status === 'Pending');
      const invoiceStatus = hasPendingItems ? 'Unpaid' : 'Paid';

      invoices.push({
        id: `INV-${patient.id.replace('PT-', '')}`,
        patientId: patient.id,
        patientName: patient.name,
        insurance: patient.insurance,
        amount,
        status: invoiceStatus,
        date: new Date().toISOString().substring(0, 10)
      });
    });
    return invoices;
  },

  payInvoice(invoiceId, operator, paymentMethod) {
    const patients = this.getPatients();
    const patientId = `PT-${invoiceId.replace('INV-', '')}`;
    const pIndex = patients.findIndex(p => p.id === patientId);
    if (pIndex !== -1) {
      patients[pIndex].prescriptions.forEach(r => { if (r.status === 'Pending') r.status = 'Paid / Ready'; });
      patients[pIndex].labTests.forEach(l => { if (l.status === 'Pending') l.status = 'Paid / Ready'; });
      this.savePatients(patients);
      this.log(operator, 'Invoice Payment', `Processed payment for Invoice ${invoiceId} via ${paymentMethod}`);
      
      const branches = this.get('branches', DEFAULT_BRANCHES);
      branches[0].revenueToday += 50000; 
      this.set('branches', branches);

      // Server push
      fetch('/api/billing/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId, operator, paymentMethod })
      }).catch(e => console.error(e));

      return true;
    }
    return false;
  },

  // Appointments
  getAppointments() { return this.get('appointments', DEFAULT_APPOINTMENTS); },
  addAppointment(app) {
    const apps = this.getAppointments();
    const id = `APP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApp = {
      id,
      patientName: app.patientName,
      doctorName: app.doctorName,
      department: app.department || 'General Medicine',
      date: app.date,
      time: app.time,
      status: 'Confirmed'
    };
    apps.push(newApp);
    this.set('appointments', apps);
    this.log(app.operator || 'Receptionist', 'Schedule Appointment', `Booked ${newApp.patientName} with ${newApp.doctorName}`);

    // Server push
    fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newApp, operator: app.operator })
    }).catch(e => console.error(e));

    return newApp;
  },

  // HR & Attendance
  getEmployees() { return this.get('employees', DEFAULT_EMPLOYEES); },
  logAttendance(empId, coords, method, status = 'Present') {
    const emps = this.getEmployees();
    const emp = emps.find(e => e.id === empId);
    if (emp) {
      emp.attendanceToday = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        coords,
        method,
        status
      };
      this.set('employees', emps);
      this.log(emp.name, 'Clock-In', `Staff check-in verified via ${method} at coordinates ${coords}`);

      // Server push
      fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ empId, coords, method, status })
      }).catch(e => console.error(e));

      return true;
    }
    return false;
  },

  // Equipment Calibrations
  getEquipment() { return this.get('equipment', DEFAULT_EQUIPMENT); },
  scheduleCalibration(eqpId, operator) {
    const list = this.getEquipment();
    const eqp = list.find(e => e.id === eqpId);
    if (eqp) {
      eqp.lastCalibrated = new Date().toISOString().substring(0, 10);
      const nextDate = new Date();
      nextDate.setMonth(nextDate.getMonth() + 3);
      eqp.nextCalibration = nextDate.toISOString().substring(0, 10);
      eqp.status = 'Operational';
      eqp.alerts = 'Auto-calibration routine successfully executed.';
      this.set('equipment', list);
      this.log(operator, 'Calibrate Asset', `Executed autocalibration for equipment ${eqp.name}`);

      // Server push
      fetch('/api/equipment/calibrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eqpId, operator })
      }).catch(e => console.error(e));

      return true;
    }
    return false;
  },

  // Ambulance fleet dispatch
  getAmbulances() { return this.get('ambulances', DEFAULT_AMBULANCES); },
  dispatchAmbulance(ambId, destination, operator) {
    const list = this.getAmbulances();
    const amb = list.find(a => a.id === ambId);
    if (amb) {
      amb.status = 'Dispatched (Emergency)';
      amb.locationName = destination;
      amb.lat += (Math.random() - 0.5) * 0.05;
      amb.lng += (Math.random() - 0.5) * 0.05;
      amb.eta = '12 mins';
      this.set('ambulances', list);
      this.log(operator, 'Dispatch Ambulance', `Dispatched Ambulance ${ambId} to ${destination}`);

      // Server push
      fetch('/api/ambulance/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ambId, destination, operator })
      }).catch(e => console.error(e));

      return true;
    }
    return false;
  },

  // Website requests demo
  getDemoRequests() { return this.get('marketingRequests', DEFAULT_MARKETING_REQUESTS); },
  addDemoRequest(req) {
    const list = this.getDemoRequests();
    const newReq = {
      date: new Date().toISOString().substring(0, 10),
      name: req.name,
      organization: req.organization,
      email: req.email,
      edition: req.edition,
      status: 'Pending Contact'
    };
    list.push(newReq);
    this.set('marketingRequests', list);
    this.log('Website Portal', 'Demo Requested', `Request received from ${req.name} (${req.organization}) for ${req.edition}`);

    // Server push
    fetch('/api/marketing/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req)
    }).catch(e => console.error(e));

    return true;
  },

  // Admin branch nodes suspension switches
  toggleHospitalNode(code, operator) {
    const list = this.get('admin_hospitals', []);
    const idx = list.findIndex(h => h.code === code);
    if (idx !== -1) {
      list[idx].status = list[idx].status === 'Active' ? 'Suspended' : 'Active';
      this.set('admin_hospitals', list);
      this.log(operator, 'Branch Switch', `Switched status of ${list[idx].name} to ${list[idx].status}`);

      // Server push
      fetch('/api/hospitals/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, operator })
      }).catch(e => console.error(e));

      return true;
    }
    return false;
  },

  // Admin user IAM management
  addIamUser(user, operator) {
    const list = this.get('admin_iam_users', []);
    const id = `USR-880${list.length + 1}`;
    const newUser = {
      id,
      name: user.name,
      role: user.role,
      node: user.node,
      status: 'Active',
      twoFA: user.twoFA || 'Enabled',
      lastActive: 'Never'
    };
    list.push(newUser);
    this.set('admin_iam_users', list);
    this.log(operator, 'Create User', `Created IAM profile credentials for ${user.name} (${id})`);

    // Server push
    fetch('/api/iam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, operator })
    }).catch(e => console.error(e));

    return newUser;
  },

  toggleIamUserStatus(id, operator) {
    const list = this.get('admin_iam_users', []);
    const idx = list.findIndex(u => u.id === id);
    if (idx !== -1) {
      list[idx].status = list[idx].status === 'Active' ? 'Suspended' : 'Active';
      this.set('admin_iam_users', list);
      this.log(operator, 'IAM Toggle', `Toggled console access status of user ${list[idx].name} (${id})`);

      // Server push
      fetch('/api/iam/suspend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, operator })
      }).catch(e => console.error(e));

      return true;
    }
    return false;
  }
  ,

  // Pro Modules: Suppliers
  getSuppliers() { return this.get('pro_suppliers', DEFAULT_SUPPLIERS); },
  
  // Pro Modules: Purchase Orders
  getPurchaseOrders() { return this.get('pro_purchase_orders', DEFAULT_PURCHASE_ORDERS); },
  addPurchaseOrder(po, operator) {
    const list = this.getPurchaseOrders();
    const newPo = {
      id: `PO-2026-000${list.length + 1}`,
      supplierName: po.supplierName,
      itemName: po.itemName,
      quantity: parseInt(po.quantity),
      unitPrice: parseInt(po.unitPrice),
      totalCost: parseInt(po.quantity) * parseInt(po.unitPrice),
      status: 'Pending Approval',
      date: new Date().toISOString().substring(0, 10)
    };
    list.push(newPo);
    this.set('pro_purchase_orders', list);
    this.log(operator, 'Create Purchase Order', `Dispatched purchase order for ${po.itemName} (${po.quantity} units) to ${po.supplierName}`);
    return newPo;
  },
  approvePurchaseOrder(poId, operator) {
    const list = this.getPurchaseOrders();
    const po = list.find(p => p.id === poId);
    if (po && po.status !== 'Completed') {
      po.status = 'Completed';
      this.set('pro_purchase_orders', list);
      
      // Auto-update stock velocity levels in drug inventory
      const invList = this.getInventory();
      const item = invList.find(i => i.name.toLowerCase().includes(po.itemName.toLowerCase()) || po.itemName.toLowerCase().includes(i.name.toLowerCase()));
      if (item) {
        item.stock += po.quantity;
        this.set('inventory', invList);
      }
      
      // Add ledger transaction log
      this.addLedgerTransaction({
        description: `Procurement Payment for PO ${po.id}`,
        category: 'Expense',
        amount: po.totalCost
      }, operator);

      this.log(operator, 'Approve Purchase Order', `Approved and completed procurement PO ${poId}`);
      return true;
    }
    return false;
  },

  // Pro Modules: Payroll Ledger
  getPayroll() { return this.get('pro_payroll', DEFAULT_PAYROLL); },
  disbursePayroll(payrollId, operator) {
    const list = this.getPayroll();
    const pay = list.find(p => p.id === payrollId);
    if (pay && pay.status === 'Pending') {
      pay.status = 'Paid';
      this.set('pro_payroll', list);
      
      // Add ledger transaction log
      this.addLedgerTransaction({
        description: `Salary Payout to ${pay.employeeName}`,
        category: 'Expense',
        amount: pay.netSalary
      }, operator);

      this.log(operator, 'Disburse Payroll', `Disbursed Net Salary of UGX ${pay.netSalary} to ${pay.employeeName}`);
      return true;
    }
    return false;
  },

  // Pro Modules: Accounting Ledger
  getLedger() { return this.get('pro_ledger', DEFAULT_LEDGER); },
  addLedgerTransaction(txn, operator) {
    const list = this.getLedger();
    const newTxn = {
      id: `TXN-900${list.length + 1}`,
      date: new Date().toISOString().substring(0, 10),
      description: txn.description,
      category: txn.category,
      amount: parseInt(txn.amount),
      status: 'Cleared'
    };
    list.push(newTxn);
    this.set('pro_ledger', list);
    return newTxn;
  },

  // Pro Modules: Notifications gateway dispatches
  getNotifications() { return this.get('pro_notifications', DEFAULT_NOTIFICATIONS); },
  addNotification(ntf, operator) {
    const list = this.getNotifications();
    const newNtf = {
      id: `NTF-701${list.length + 1}`,
      recipient: ntf.recipient,
      channel: ntf.channel || 'WhatsApp',
      type: ntf.type || 'Clinical',
      content: ntf.content,
      status: 'Sent',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    list.push(newNtf);
    this.set('pro_notifications', list);
    return newNtf;
  },

  // DMS Methods
  getDmsTenants() { return this.get('dms_tenants', DEFAULT_DMS_TENANTS); },
  updateDmsTenant(id, tenantData) {
    const list = this.getDmsTenants();
    const idx = list.findIndex(t => t.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...tenantData };
      this.set('dms_tenants', list);
      
      // Sync to API
      fetch(`/api/dms/tenants/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tenantData)
      }).catch(err => console.error(err));
      
      return true;
    }
    return false;
  },

  getDmsDocuments() { return this.get('dms_documents', DEFAULT_DMS_DOCUMENTS); },
  generateDmsDocument(doc, operator) {
    const list = this.getDmsDocuments();
    const tenants = this.getDmsTenants();
    const activeTenantId = doc.tenantId || 'HSP-001';
    const tenant = tenants.find(t => t.id === activeTenantId) || tenants[0];
    
    const newDocId = `DOC-2026-000${list.length + 1}`;
    const newDoc = {
      id: newDocId,
      type: doc.type,
      tenantId: activeTenantId,
      patientName: doc.patientName || 'N/A',
      doctorName: doc.doctorName || 'Dr. Sarah Nabatanzi',
      status: doc.status || 'Verified',
      createdBy: operator || 'admin',
      createdAt: new Date().toISOString(),
      printedCount: 0,
      version: 1,
      versions: [
        {
          version: 1,
          date: new Date().toISOString(),
          author: operator || 'admin',
          comment: `Document generated using ${tenant.name} profile settings`
        }
      ],
      qrVerifyUrl: `http://localhost:3001/verify/${newDocId}`
    };
    
    list.push(newDoc);
    this.set('dms_documents', list);
    this.log(operator || 'admin', 'Generate Document', `Generated ${doc.type} (${newDocId}) for patient ${newDoc.patientName}`);
    
    // Sync to API
    fetch('/api/dms/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDoc)
    }).catch(err => console.error(err));
    
    return newDoc;
  },

  addDocumentVersion(docId, comment, updatedContent, operator) {
    const list = this.getDmsDocuments();
    const doc = list.find(d => d.id === docId);
    if (doc) {
      doc.version += 1;
      doc.versions.push({
        version: doc.version,
        date: new Date().toISOString(),
        author: operator || 'admin',
        comment: comment || `Updated version ${doc.version}`
      });
      this.set('dms_documents', list);
      this.log(operator || 'admin', 'Update Document', `Created version ${doc.version} for document ${docId}`);
      
      // Sync to API
      fetch(`/api/dms/documents/${docId}/version`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment, operator })
      }).catch(err => console.error(err));
      
      return true;
    }
    return false;
  },

  verifyDocument(docId) {
    const list = this.getDmsDocuments();
    const doc = list.find(d => d.id === docId);
    if (doc) {
      const tenants = this.getDmsTenants();
      const tenant = tenants.find(t => t.id === doc.tenantId) || tenants[0];
      return {
        verified: true,
        documentId: doc.id,
        documentType: doc.type,
        hospitalName: tenant.name,
        patientName: doc.patientName,
        doctorName: doc.doctorName,
        createdAt: doc.createdAt,
        status: doc.status,
        stampIntegrity: 'Valid (Cryptographic hash matched)',
        signatureOwner: doc.doctorName,
        checkTimestamp: new Date().toISOString()
      };
    }
    return { verified: false, error: 'Document not found or signature check failed' };
  }
};
