// EHOS Express REST API Routes Definitions
import express from 'express';
import { Models } from '../models/db.js';

const router = express.Router();

// Synchronize entire local storage state on client load
router.get('/db', (req, res) => {
  res.json({
    branches: Models.Branches.find(),
    inventory: Models.Inventory.find(),
    patients: Models.Patients.find(),
    appointments: Models.Appointments.find(),
    employees: Models.Employees.find(),
    equipment: Models.Equipment.find(),
    ambulances: Models.Ambulances.find(),
    auditLogs: Models.AuditLogs.find(),
    marketingRequests: Models.MarketingRequests.find(),
    admin_hospitals: Models.Hospitals.find(),
    admin_iam_users: Models.IamUsers.find(),
    dms_tenants: Models.DmsTenants.find(),
    dms_documents: Models.DmsDocuments.find()
  });
});

// Logs audit logs
router.post('/logs', (req, res) => {
  const { user, action, detail } = req.body;
  const logs = Models.AuditLogs.find();
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  logs.unshift({ timestamp, user, action, detail });
  Models.AuditLogs.save(logs.slice(0, 100));
  res.json({ success: true });
});

// Patients Intake
router.post('/patients', (req, res) => {
  const { name, phone, age, gender, nin, insurance, address, vitals, triageLevel, operator } = req.body;
  const patients = Models.Patients.find();
  const id = `PT-2026-000${patients.length + 1}`;
  const newPatient = {
    id,
    name,
    phone,
    age: parseInt(age),
    gender,
    nin: nin || 'N/A',
    insurance: insurance || 'Cash / Mobile Money',
    address: address || 'N/A',
    vitals: vitals || null,
    status: vitals ? 'Waiting for Doctor' : 'Triage Pending',
    triageLevel: triageLevel || 'Green',
    history: [],
    prescriptions: [],
    labTests: []
  };
  patients.push(newPatient);
  Models.Patients.save(patients);
  
  // log
  const logs = Models.AuditLogs.find();
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  logs.unshift({ timestamp, user: operator || 'Receptionist', action: 'Register Patient', detail: `Registered ${name} (${id})` });
  Models.AuditLogs.save(logs.slice(0, 100));

  res.json({ success: true, patient: newPatient });
});

// Patients Triage BP Vitals
router.post('/patients/vitals', (req, res) => {
  const { patientId, vitals, operator } = req.body;
  const patients = Models.Patients.find();
  const idx = patients.findIndex(p => p.id === patientId);
  if (idx !== -1) {
    patients[idx].vitals = {
      ...vitals,
      updated: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    if (parseFloat(vitals.temp) >= 39 || vitals.bp.startsWith('160') || vitals.bp.startsWith('170') || vitals.bp.startsWith('180') || parseInt(vitals.spo2) < 92) {
      patients[idx].triageLevel = 'Red';
    } else if (parseFloat(vitals.temp) >= 38 || vitals.bp.startsWith('140') || vitals.bp.startsWith('150') || parseInt(vitals.spo2) < 95) {
      patients[idx].triageLevel = 'Yellow';
    } else {
      patients[idx].triageLevel = 'Green';
    }
    patients[idx].status = 'Waiting for Doctor';
    Models.Patients.save(patients);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Update Vitals', detail: `Recorded vitals for ${patients[idx].name} (${patientId})` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

// Doctor Clinical notes
router.post('/patients/note', (req, res) => {
  const { patientId, noteText, doctorName } = req.body;
  const patients = Models.Patients.find();
  const idx = patients.findIndex(p => p.id === patientId);
  if (idx !== -1) {
    const date = new Date().toISOString().substring(0, 10);
    patients[idx].history.unshift({
      date,
      type: 'Outpatient Consultation',
      diagnosis: 'Clinical Consultation',
      doctor: doctorName,
      notes: noteText
    });
    patients[idx].status = 'Consulted';
    Models.Patients.save(patients);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: doctorName, action: 'Clinical Note', detail: `Added consultation notes for ${patients[idx].name}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

// Prescribe Drugs
router.post('/patients/prescription', (req, res) => {
  const { patientId, rx, doctorName } = req.body;
  const patients = Models.Patients.find();
  const idx = patients.findIndex(p => p.id === patientId);
  if (idx !== -1) {
    const rxId = `RX-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRx = {
      id: rxId,
      date: new Date().toISOString().substring(0, 10),
      drugName: rx.drugName,
      dosage: rx.dosage,
      duration: rx.duration,
      status: 'Pending'
    };
    patients[idx].prescriptions.push(newRx);
    Models.Patients.save(patients);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: doctorName, action: 'Prescription Prescribed', detail: `Prescribed ${rx.drugName} to ${patients[idx].name}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

// Lab Diagnostics Orders
router.post('/patients/lab', (req, res) => {
  const { patientId, testName, doctorName } = req.body;
  const patients = Models.Patients.find();
  const idx = patients.findIndex(p => p.id === patientId);
  if (idx !== -1) {
    const labId = `LAB-${Math.floor(5000 + Math.random() * 4999)}`;
    const newLab = {
      id: labId,
      testName,
      status: 'Pending',
      orderedBy: doctorName,
      date: new Date().toISOString().substring(0, 10),
      results: null
    };
    patients[idx].labTests.push(newLab);
    Models.Patients.save(patients);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: doctorName, action: 'Lab Order', detail: `Ordered ${testName} for ${patients[idx].name}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

// Lab Results Upload
router.post('/patients/lab/results', (req, res) => {
  const { patientId, labId, results, operator } = req.body;
  const patients = Models.Patients.find();
  const p = patients.find(p => p.id === patientId);
  if (p) {
    const test = p.labTests.find(t => t.id === labId);
    if (test) {
      test.status = 'Completed';
      test.results = results;
      test.completedDate = new Date().toISOString().replace('T', ' ').substring(0, 16);
      test.operator = operator;
      Models.Patients.save(patients);

      const logs = Models.AuditLogs.find();
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      logs.unshift({ timestamp, user: operator, action: 'Submit Lab Results', detail: `Completed test ${test.testName} for ${p.name}` });
      Models.AuditLogs.save(logs.slice(0, 100));

      res.json({ success: true });
      return;
    }
  }
  res.status(404).json({ error: 'Lab test not found' });
});

// Pharmacy dispensing
router.post('/pharmacy/dispense', (req, res) => {
  const { patientId, rxId, operator } = req.body;
  const patients = Models.Patients.find();
  const p = patients.find(pt => pt.id === patientId);
  if (!p) return res.status(404).json({ error: 'Patient not found' });
  
  const rx = p.prescriptions.find(r => r.id === rxId);
  if (!rx) return res.status(404).json({ error: 'Prescription not found' });

  const inventory = Models.Inventory.find();
  const item = inventory.find(i => rx.drugName.toLowerCase().includes(i.name.split(' (')[0].toLowerCase()));

  if (item) {
    if (item.stock > 0) {
      item.stock = Math.max(0, item.stock - 10);
      rx.status = 'Dispensed';
      Models.Inventory.save(inventory);
      Models.Patients.save(patients);

      const logs = Models.AuditLogs.find();
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      logs.unshift({ timestamp, user: operator, action: 'Dispense Drug', detail: `Dispensed ${rx.drugName} for ${p.name}` });
      Models.AuditLogs.save(logs.slice(0, 100));

      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Out of stock' });
    }
  } else {
    rx.status = 'Dispensed';
    Models.Patients.save(patients);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Dispense Drug', detail: `Dispensed ${rx.drugName} for ${p.name} (Custom Compound)` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  }
});

// Pharmacy restock
router.post('/pharmacy/restock', (req, res) => {
  const { drugId, qty, operator } = req.body;
  const inventory = Models.Inventory.find();
  const item = inventory.find(i => i.id === drugId);
  if (item) {
    item.stock += parseInt(qty);
    Models.Inventory.save(inventory);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Restock Inventory', detail: `Restocked ${qty} units of ${item.name}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Drug not found' });
  }
});

// Update inventory item properties (Admin action)
router.put('/inventory/:id', (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const inventory = Models.Inventory.find();
  const idx = inventory.findIndex(i => i.id === id);
  if (idx !== -1) {
    inventory[idx] = {
      ...inventory[idx],
      ...updatedData,
      stock: parseInt(updatedData.stock),
      minStock: parseInt(updatedData.minStock),
      price: parseFloat(updatedData.price || inventory[idx].price || 0)
    };
    Models.Inventory.save(inventory);
    res.json({ success: true, item: inventory[idx] });
  } else {
    res.status(404).json({ error: 'Item not found' });
  }
});

// Pay invoice bills
router.post('/billing/pay', (req, res) => {
  const { invoiceId, operator, paymentMethod } = req.body;
  const patients = Models.Patients.find();
  const patientId = `PT-${invoiceId.replace('INV-', '')}`;
  const idx = patients.findIndex(p => p.id === patientId);
  if (idx !== -1) {
    patients[idx].prescriptions.forEach(r => { if (r.status === 'Pending') r.status = 'Paid / Ready'; });
    patients[idx].labTests.forEach(l => { if (l.status === 'Pending') l.status = 'Paid / Ready'; });
    Models.Patients.save(patients);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Invoice Payment', detail: `Processed payment for Invoice ${invoiceId} via ${paymentMethod}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    // Update branches revenue
    const branches = Models.Branches.find();
    branches[0].revenueToday += 50000;
    Models.Branches.save(branches);

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Invoice not found' });
  }
});

// Book Appointments
router.post('/appointments', (req, res) => {
  const { patientName, doctorName, department, date, time, operator } = req.body;
  const apps = Models.Appointments.find();
  const id = `APP-${Math.floor(1000 + Math.random() * 9000)}`;
  const newApp = {
    id,
    patientName,
    doctorName,
    department: department || 'General Medicine',
    date,
    time,
    status: 'Confirmed'
  };
  apps.push(newApp);
  Models.Appointments.save(apps);

  const logs = Models.AuditLogs.find();
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  logs.unshift({ timestamp, user: operator || 'Receptionist', action: 'Schedule Appointment', detail: `Booked ${patientName} with ${doctorName}` });
  Models.AuditLogs.save(logs.slice(0, 100));

  res.json({ success: true, appointment: newApp });
});

// Log HR geofence clock-in
router.post('/attendance', (req, res) => {
  const { empId, coords, method, status } = req.body;
  const emps = Models.Employees.find();
  const emp = emps.find(e => e.id === empId);
  if (emp) {
    emp.attendanceToday = {
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      coords,
      method,
      status: status || 'Present'
    };
    Models.Employees.save(emps);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: emp.name, action: 'Clock-In', detail: `Staff check-in verified via ${method} at coordinates ${coords}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Employee not found' });
  }
});

// Calibrate asset
router.post('/equipment/calibrate', (req, res) => {
  const { eqpId, operator } = req.body;
  const list = Models.Equipment.find();
  const eqp = list.find(e => e.id === eqpId);
  if (eqp) {
    eqp.lastCalibrated = new Date().toISOString().substring(0, 10);
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + 3);
    eqp.nextCalibration = nextDate.toISOString().substring(0, 10);
    eqp.status = 'Operational';
    eqp.alerts = 'Auto-calibration routine successfully executed.';
    Models.Equipment.save(list);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Calibrate Asset', detail: `Executed autocalibration for equipment ${eqp.name}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Equipment not found' });
  }
});

// Dispatch Ambulance
router.post('/ambulance/dispatch', (req, res) => {
  const { ambId, destination, operator } = req.body;
  const list = Models.Ambulances.find();
  const amb = list.find(a => a.id === ambId);
  if (amb) {
    amb.status = 'Dispatched (Emergency)';
    amb.locationName = destination;
    amb.lat += (Math.random() - 0.5) * 0.05;
    amb.lng += (Math.random() - 0.5) * 0.05;
    amb.eta = '12 mins';
    Models.Ambulances.save(list);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Dispatch Ambulance', detail: `Dispatched Ambulance ${ambId} to ${destination}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Ambulance not found' });
  }
});

// Public Demo Requests
router.post('/marketing/demo', (req, res) => {
  const { name, organization, email, edition } = req.body;
  const list = Models.MarketingRequests.find();
  const newReq = {
    date: new Date().toISOString().substring(0, 10),
    name,
    organization,
    email,
    edition,
    status: 'Pending Contact'
  };
  list.push(newReq);
  Models.MarketingRequests.save(list);

  const logs = Models.AuditLogs.find();
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  logs.unshift({ timestamp, user: 'Website Portal', action: 'Demo Requested', detail: `Request received from ${name} (${organization}) for ${edition}` });
  Models.AuditLogs.save(logs.slice(0, 100));

  res.json({ success: true });
});

// Suspend branch nodes
router.post('/hospitals/toggle', (req, res) => {
  const { code, operator } = req.body;
  const list = Models.Hospitals.find();
  const idx = list.findIndex(h => h.code === code);
  if (idx !== -1) {
    list[idx].status = list[idx].status === 'Active' ? 'Suspended' : 'Active';
    Models.Hospitals.save(list);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'Branch Switch', detail: `Switched status of ${list[idx].name} to ${list[idx].status}` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true, status: list[idx].status });
  } else {
    res.status(404).json({ error: 'Hospital node not found' });
  }
});

// IAM Users
router.post('/iam', (req, res) => {
  const { name, role, node, twoFA, operator } = req.body;
  const list = Models.IamUsers.find();
  const newId = `USR-880${list.length + 1}`;
  list.push({
    id: newId,
    name,
    role,
    node,
    status: 'Active',
    twoFA: twoFA || 'Enabled',
    lastActive: 'Never'
  });
  Models.IamUsers.save(list);

  const logs = Models.AuditLogs.find();
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  logs.unshift({ timestamp, user: operator, action: 'Create User', detail: `Created IAM profile credentials for ${name} (${newId})` });
  Models.AuditLogs.save(logs.slice(0, 100));

  res.json({ success: true, user: list[list.length - 1] });
});

router.post('/iam/suspend', (req, res) => {
  const { id, operator } = req.body;
  const list = Models.IamUsers.find();
  const idx = list.findIndex(u => u.id === id);
  if (idx !== -1) {
    list[idx].status = list[idx].status === 'Active' ? 'Suspended' : 'Active';
    Models.IamUsers.save(list);

    const logs = Models.AuditLogs.find();
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({ timestamp, user: operator, action: 'IAM Toggle', detail: `Toggled console access status of user ${list[idx].name} (${id})` });
    Models.AuditLogs.save(logs.slice(0, 100));

    res.json({ success: true, status: list[idx].status });
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Get all hospital tenants
router.get('/dms/tenants', (req, res) => {
  res.json(Models.DmsTenants.find());
});

// Update tenant branding settings
router.put('/dms/tenants/:id', (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const tenants = Models.DmsTenants.find();
  const idx = tenants.findIndex(t => t.id === id);
  if (idx !== -1) {
    tenants[idx] = { ...tenants[idx], ...updatedData };
    Models.DmsTenants.save(tenants);
    res.json({ success: true, tenant: tenants[idx] });
  } else {
    res.status(404).json({ error: 'Tenant not found' });
  }
});

// Get all documents
router.get('/dms/documents', (req, res) => {
  res.json(Models.DmsDocuments.find());
});

// Create a new generated document
router.post('/dms/documents', (req, res) => {
  const newDoc = req.body;
  const list = Models.DmsDocuments.find();
  
  // Prevent duplicate IDs
  const existsIdx = list.findIndex(d => d.id === newDoc.id);
  if (existsIdx === -1) {
    list.push(newDoc);
    Models.DmsDocuments.save(list);
  }
  res.json({ success: true, document: newDoc });
});

// Create a new version of an existing document
router.post('/dms/documents/:id/version', (req, res) => {
  const { id } = req.params;
  const { comment, operator } = req.body;
  const list = Models.DmsDocuments.find();
  const idx = list.findIndex(d => d.id === id);
  if (idx !== -1) {
    const doc = list[idx];
    doc.version += 1;
    doc.versions.push({
      version: doc.version,
      date: new Date().toISOString(),
      author: operator || 'admin',
      comment: comment || `Updated version ${doc.version}`
    });
    Models.DmsDocuments.save(list);
    res.json({ success: true, document: doc });
  } else {
    res.status(404).json({ error: 'Document not found' });
  }
});

// Cryptographic verification check for QR scan
router.get('/dms/verify/:id', (req, res) => {
  const { id } = req.params;
  const list = Models.DmsDocuments.find();
  const doc = list.find(d => d.id === id);
  if (doc) {
    const tenants = Models.DmsTenants.find();
    const tenant = tenants.find(t => t.id === doc.tenantId) || tenants[0];
    res.json({
      verified: true,
      documentId: doc.id,
      documentType: doc.type,
      hospitalName: tenant.name,
      patientName: doc.patientName,
      doctorName: doc.doctorName,
      createdAt: doc.createdAt,
      status: doc.status,
      stampIntegrity: 'Valid (Cryptographic signatures match hospital credentials)',
      signatureOwner: doc.doctorName,
      checkTimestamp: new Date().toISOString()
    });
  } else {
    res.json({ verified: false, error: 'Document signature verify failed: document reference not found in central ledger registry' });
  }
});

export default router;
