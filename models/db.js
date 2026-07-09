// EHOS MongoDB-style Local Schema Models
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '../data/db.json');

// Helper to read and write database state on server disk
function readDB() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read database store from disk, returning empty registry:', err);
    return {};
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write database store to disk:', err);
  }
}

// Collections Models Mappers
export const Models = {
  Patients: {
    find: () => readDB().patients || [],
    findById: (id) => (readDB().patients || []).find(p => p.id === id),
    save: (list) => {
      const data = readDB();
      data.patients = list;
      writeDB(data);
    }
  },
  
  Inventory: {
    find: () => readDB().inventory || [],
    findById: (id) => (readDB().inventory || []).find(i => i.id === id),
    save: (list) => {
      const data = readDB();
      data.inventory = list;
      writeDB(data);
    }
  },

  Appointments: {
    find: () => readDB().appointments || [],
    save: (list) => {
      const data = readDB();
      data.appointments = list;
      writeDB(data);
    }
  },

  Employees: {
    find: () => readDB().employees || [],
    save: (list) => {
      const data = readDB();
      data.employees = list;
      writeDB(data);
    }
  },

  Equipment: {
    find: () => readDB().equipment || [],
    save: (list) => {
      const data = readDB();
      data.equipment = list;
      writeDB(data);
    }
  },

  Ambulances: {
    find: () => readDB().ambulances || [],
    save: (list) => {
      const data = readDB();
      data.ambulances = list;
      writeDB(data);
    }
  },

  AuditLogs: {
    find: () => readDB().auditLogs || [],
    save: (list) => {
      const data = readDB();
      data.auditLogs = list;
      writeDB(data);
    }
  },

  MarketingRequests: {
    find: () => readDB().marketingRequests || [],
    save: (list) => {
      const data = readDB();
      data.marketingRequests = list;
      writeDB(data);
    }
  },

  Hospitals: {
    find: () => readDB().admin_hospitals || [],
    save: (list) => {
      const data = readDB();
      data.admin_hospitals = list;
      writeDB(data);
    }
  },

  IamUsers: {
    find: () => readDB().admin_iam_users || [],
    save: (list) => {
      const data = readDB();
      data.admin_iam_users = list;
      writeDB(data);
    }
  },

  Branches: {
    find: () => readDB().branches || [],
    save: (list) => {
      const data = readDB();
      data.branches = list;
      writeDB(data);
    }
  },
  DmsTenants: {
    find: () => readDB().dms_tenants || [],
    save: (list) => {
      const data = readDB();
      data.dms_tenants = list;
      writeDB(data);
    }
  },
  DmsDocuments: {
    find: () => readDB().dms_documents || [],
    save: (list) => {
      const data = readDB();
      data.dms_documents = list;
      writeDB(data);
    }
  }
};
