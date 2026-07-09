// EHOS Core Coordinator
import { db } from './mockData.js?v=7';
import { renderAdmin } from './modules/admin.js?v=7';
import { renderReception } from './modules/reception.js?v=7';
import { renderDoctor } from './modules/doctor.js?v=7';
import { renderPharmacy } from './modules/pharmacy.js?v=7';
import { renderLaboratory } from './modules/laboratory.js?v=7';
import { renderBilling } from './modules/billing.js?v=7';
import { renderWebsite } from './modules/website.js?v=7';

// New Clinical Modules
import { renderAssets } from './modules/assets.js?v=7';
import { renderAmbulance } from './modules/ambulance.js?v=7';
import { renderProcurement } from './modules/procurement.js?v=7';
import { renderHR } from './modules/hr.js?v=7';
import { renderDMS } from './modules/dms.js?v=7';

// Init DB
db.init();

// Active Application State
let activePortal = 'clinical';
let currentRole = localStorage.getItem('ehos_active_role') || 'admin';
let activeView = localStorage.getItem('ehos_active_view') || 'dashboard-exec';
let sidebarCollapsed = localStorage.getItem('ehos_sidebar_collapsed') === 'true';
let activeTheme = localStorage.getItem('ehos_active_theme') || 'light';
let activeLayout = localStorage.getItem('ehos_active_layout') || 'sidebar';
let isLoggedIn = localStorage.getItem('ehos_logged_in') === 'true';
let isLoading = false;

// Helpers to load customizable branding images
function getLogoUrl() {
  return localStorage.getItem('ehos_logo_url') || '/logo.png';
}

function getUserAvatarUrl() {
  return localStorage.getItem('ehos_user_avatar') || 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=100';
}

// Initialize Theme on startup
if (activeTheme === 'dark') {
  document.body.classList.add('dark-theme');
} else {
  document.body.classList.remove('dark-theme');
}

// Master Sidebar Modules Structure
export const SIDEBAR_STRUCTURE = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: 'lucide-layout-dashboard',
    submenus: [
      { id: 'dashboard-exec', name: 'Executive Dashboard' },
      { id: 'dashboard-command', name: 'Command Center' },
      { id: 'dashboard-stats', name: 'Live Statistics' },
      { id: 'dashboard-kpi', name: 'KPI Dashboard' },
      { id: 'dashboard-ai', name: 'AI Insights' },
      { id: 'dashboard-notifications', name: 'Notifications', badge: '15' },
      { id: 'dashboard-timeline', name: 'Activity Timeline' },
      { id: 'dashboard-hospital-admin', name: 'Hospital Dashboard' },
      { id: 'dashboard-doctor', name: 'Doctor Dashboard' },
      { id: 'dashboard-nurse', name: 'Nurse Dashboard' },
      { id: 'dashboard-lab', name: 'Laboratory Dashboard' },
      { id: 'dashboard-pharma', name: 'Pharmacy Dashboard' },
      { id: 'dashboard-radiology', name: 'Radiology Dashboard' },
      { id: 'dashboard-cashier', name: 'Cashier Dashboard' },
      { id: 'dashboard-accountant', name: 'Finance Dashboard' },
      { id: 'dashboard-hr', name: 'HR Dashboard' },
      { id: 'dashboard-inventory', name: 'Inventory Dashboard' },
      { id: 'dashboard-procurement', name: 'Procurement Dashboard' },
      { id: 'dashboard-ambulance', name: 'Ambulance Dashboard' },
      { id: 'dashboard-patient', name: 'My Dashboard' },
      { id: 'dashboard-sysadmin', name: 'SysAdmin Dashboard' }
    ]
  },
  {
    id: 'patients',
    name: 'Patient Management',
    icon: 'lucide-users',
    submenus: [
      { id: 'patients-register', name: 'Register Patient' },
      { id: 'patients-directory', name: 'Patient Directory' },
      { id: 'patients-search', name: 'Patient Search' },
      { id: 'patients-profile', name: 'Patient Profile' },
      { id: 'patients-history', name: 'Medical History' },
      { id: 'patients-allergies', name: 'Allergies' },
      { id: 'patients-family', name: 'Family History' },
      { id: 'patients-insurance', name: 'Insurance' },
      { id: 'patients-documents', name: 'Documents' },
      { id: 'patients-card', name: 'Patient Card' },
      { id: 'patients-qrcode', name: 'QR Code' },
      { id: 'patients-portal', name: 'Patient Portal' },
      { id: 'patients-app', name: 'Patient App' },
      { id: 'patients-timeline', name: 'Medical Timeline' }
    ]
  },
  {
    id: 'emr',
    name: 'EMR Systems',
    icon: 'lucide-clipboard-list',
    submenus: [
      { id: 'emr-consultation', name: 'Consultation' },
      { id: 'emr-diagnosis', name: 'Diagnosis' },
      { id: 'emr-treatment', name: 'Treatment' },
      { id: 'emr-clinical-notes', name: 'Clinical Notes' },
      { id: 'emr-progress-notes', name: 'Progress Notes' },
      { id: 'emr-prescriptions', name: 'Prescriptions' },
      { id: 'emr-referrals', name: 'Referrals' },
      { id: 'emr-followup', name: 'Follow-up' },
      { id: 'emr-certificates', name: 'Medical Certificates' },
      { id: 'emr-vaccination', name: 'Vaccination' },
      { id: 'emr-chronic', name: 'Chronic Disease Management' },
      { id: 'emr-vitals', name: 'Vital Signs' },
      { id: 'emr-attachments', name: 'Clinical Attachments' }
    ]
  },
  {
    id: 'opd',
    name: 'Outpatient Clinic (OPD)',
    icon: 'lucide-stethoscope',
    submenus: [
      { id: 'opd-queue', name: "Today's Queue" },
      { id: 'opd-appointments', name: 'Appointments' },
      { id: 'opd-walkin', name: 'Walk-in Patients' },
      { id: 'opd-rooms', name: 'Consultation Rooms' },
      { id: 'opd-queue-mgmt', name: 'Queue Management' },
      { id: 'opd-doctor-assign', name: 'Doctor Assignment' },
      { id: 'opd-completed', name: 'Completed Visits' },
      { id: 'opd-followup', name: 'Follow-up Visits' }
    ]
  },
  {
    id: 'ipd',
    name: 'Inpatient (IPD)',
    icon: 'lucide-bed',
    submenus: [
      { id: 'ipd-admissions', name: 'Admissions' },
      { id: 'ipd-beds', name: 'Bed Management' },
      { id: 'ipd-wards', name: 'Ward Management' },
      { id: 'ipd-nursing-notes', name: 'Nursing Notes' },
      { id: 'ipd-rounds', name: 'Daily Rounds' },
      { id: 'ipd-orders', name: 'Treatment Orders' },
      { id: 'ipd-transfers', name: 'Transfers' },
      { id: 'ipd-discharge-summary', name: 'Discharge Summary' },
      { id: 'ipd-discharge-approval', name: 'Discharge Approval' }
    ]
  },
  {
    id: 'emergency',
    name: 'Emergency Dept',
    icon: 'lucide-alert-triangle',
    submenus: [
      { id: 'emergency-queue', name: 'Emergency Queue', badge: '3' },
      { id: 'emergency-triage', name: 'Triage' },
      { id: 'emergency-critical', name: 'Critical Patients' },
      { id: 'emergency-ambulance-arrival', name: 'Ambulance Arrival' },
      { id: 'emergency-trauma', name: 'Trauma Cases' },
      { id: 'emergency-observation', name: 'Observation' },
      { id: 'emergency-reports', name: 'Emergency Reports' }
    ]
  },
  {
    id: 'lis',
    name: 'Laboratory (LIS)',
    icon: 'lucide-test-tube',
    submenus: [
      { id: 'lis-dashboard', name: 'Laboratory Dashboard' },
      { id: 'lis-requests', name: 'Test Requests', badge: '8' },
      { id: 'lis-collection', name: 'Sample Collection' },
      { id: 'lis-barcode', name: 'Barcode Printing' },
      { id: 'lis-tracking', name: 'Sample Tracking' },
      { id: 'lis-pending', name: 'Pending Samples' },
      { id: 'lis-reception', name: 'Sample Reception' },
      { id: 'lis-processing', name: 'Sample Processing' },
      { id: 'lis-result-entry', name: 'Result Entry' },
      { id: 'lis-result-verification', name: 'Result Verification' },
      { id: 'lis-critical-results', name: 'Critical Results' },
      { id: 'lis-result-approval', name: 'Result Approval' },
      { id: 'lis-reports', name: 'Laboratory Reports' },
      { id: 'lis-qc', name: 'Quality Control' },
      { id: 'lis-integration', name: 'Machine Integration' },
      { id: 'lis-equipment-status', name: 'Equipment Status' },
      { id: 'lis-maintenance', name: 'Maintenance' },
      { id: 'lis-reagents', name: 'Reagents' },
      { id: 'lis-inventory', name: 'Laboratory Inventory' },
      { id: 'lis-staff', name: 'Laboratory Staff' },
      { id: 'lis-analytics', name: 'Laboratory Analytics' }
    ]
  },
  {
    id: 'radiology',
    name: 'Radiology & Imaging',
    icon: 'lucide-scan-eye',
    submenus: [
      { id: 'radiology-requests', name: 'Imaging Requests' },
      { id: 'radiology-xray', name: 'X-Ray' },
      { id: 'radiology-ct', name: 'CT Scan' },
      { id: 'radiology-mri', name: 'MRI' },
      { id: 'radiology-ultrasound', name: 'Ultrasound' },
      { id: 'radiology-pacs', name: 'PACS Viewer' },
      { id: 'radiology-reports', name: 'Reports' },
      { id: 'radiology-archive', name: 'Image Archive' },
      { id: 'radiology-review', name: 'Radiologist Review' }
    ]
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy Module',
    icon: 'lucide-pill',
    submenus: [
      { id: 'pharmacy-dashboard', name: 'Pharmacy Dashboard' },
      { id: 'pharmacy-queue', name: 'Prescription Queue', badge: '5' },
      { id: 'pharmacy-dispensing', name: 'Dispensing' },
      { id: 'pharmacy-inventory', name: 'Drug Inventory' },
      { id: 'pharmacy-categories', name: 'Drug Categories' },
      { id: 'pharmacy-batches', name: 'Drug Batches' },
      { id: 'pharmacy-expiry', name: 'Expiry Monitoring' },
      { id: 'pharmacy-controlled', name: 'Controlled Drugs' },
      { id: 'pharmacy-po', name: 'Purchase Orders' },
      { id: 'pharmacy-suppliers', name: 'Suppliers' },
      { id: 'pharmacy-goods-received', name: 'Goods Received' },
      { id: 'pharmacy-stock-adj', name: 'Stock Adjustment' },
      { id: 'pharmacy-barcode', name: 'Barcode Scanner' },
      { id: 'pharmacy-interactions', name: 'Drug Interactions' },
      { id: 'pharmacy-reports', name: 'Pharmacy Reports' }
    ]
  },
  {
    id: 'bloodbank',
    name: 'Blood Bank',
    icon: 'lucide-droplets',
    submenus: [
      { id: 'bloodbank-inventory', name: 'Blood Inventory' },
      { id: 'bloodbank-donations', name: 'Blood Donations' },
      { id: 'bloodbank-requests', name: 'Blood Requests' },
      { id: 'bloodbank-matching', name: 'Cross Matching' },
      { id: 'bloodbank-transfusion', name: 'Blood Transfusion' },
      { id: 'bloodbank-reports', name: 'Blood Reports' }
    ]
  },
  {
    id: 'theatre',
    name: 'Operating Theatre',
    icon: 'lucide-scissors',
    submenus: [
      { id: 'theatre-schedule', name: 'Surgery Schedule' },
      { id: 'theatre-booking', name: 'Theatre Booking' },
      { id: 'theatre-notes', name: 'Operation Notes' },
      { id: 'theatre-team', name: 'Surgical Team' },
      { id: 'theatre-equipment', name: 'Equipment' },
      { id: 'theatre-recovery', name: 'Recovery' },
      { id: 'theatre-reports', name: 'Theatre Reports' }
    ]
  },
  {
    id: 'maternity',
    name: 'Maternity Clinic',
    icon: 'lucide-baby',
    submenus: [
      { id: 'maternity-anc', name: 'ANC' },
      { id: 'maternity-labour', name: 'Labour Ward' },
      { id: 'maternity-delivery', name: 'Delivery Records' },
      { id: 'maternity-newborn', name: 'Newborn Records' },
      { id: 'maternity-pnc', name: 'PNC' },
      { id: 'maternity-family-planning', name: 'Family Planning' }
    ]
  },
  {
    id: 'billing',
    name: 'Billing & Finance',
    icon: 'lucide-wallet',
    submenus: [
      { id: 'billing-invoice', name: 'Invoice' },
      { id: 'billing-cashier', name: 'Cashier' },
      { id: 'billing-receipts', name: 'Receipts' },
      { id: 'billing-payments', name: 'Payments' },
      { id: 'billing-claims', name: 'Insurance Claims' },
      { id: 'billing-momo', name: 'Mobile Money' },
      { id: 'billing-bank', name: 'Bank Transactions' },
      { id: 'billing-credit-notes', name: 'Credit Notes' },
      { id: 'billing-outstanding', name: 'Outstanding Bills' },
      { id: 'billing-reports', name: 'Financial Reports' },
      { id: 'billing-pandl', name: 'Profit & Loss' },
      { id: 'billing-cash-flow', name: 'Cash Flow' }
    ]
  },
  {
    id: 'hr',
    name: 'Human Resource (HR)',
    icon: 'lucide-users-round',
    submenus: [
      { id: 'hr-dashboard', name: 'HR Dashboard' },
      { id: 'hr-directory', name: 'Employee Directory' },
      { id: 'hr-recruitment', name: 'Recruitment' },
      { id: 'hr-positions', name: 'Job Positions' },
      { id: 'hr-contracts', name: 'Contracts' },
      { id: 'hr-departments', name: 'Departments' },
      { id: 'hr-attendance', name: 'Attendance' },
      { id: 'hr-gps-attendance', name: 'GPS Attendance' },
      { id: 'hr-face-recognition', name: 'Face Recognition' },
      { id: 'hr-fingerprint', name: 'Fingerprint Attendance' },
      { id: 'hr-rfid', name: 'RFID Attendance' },
      { id: 'hr-leave', name: 'Leave Management' },
      { id: 'hr-shift', name: 'Shift Management' },
      { id: 'hr-performance', name: 'Performance Reviews' },
      { id: 'hr-payroll', name: 'Payroll' },
      { id: 'hr-benefits', name: 'Benefits' },
      { id: 'hr-training', name: 'Training' },
      { id: 'hr-disciplinary', name: 'Disciplinary Records' },
      { id: 'hr-documents', name: 'Staff Documents' },
      { id: 'hr-reports', name: 'Staff Reports' }
    ]
  },
  {
    id: 'procurement',
    name: 'Procurement',
    icon: 'lucide-shopping-cart',
    submenus: [
      { id: 'procurement-requests', name: 'Purchase Requests' },
      { id: 'procurement-orders', name: 'Purchase Orders' },
      { id: 'procurement-suppliers', name: 'Suppliers' },
      { id: 'procurement-vendors', name: 'Vendor Management' },
      { id: 'procurement-quotations', name: 'Quotations' },
      { id: 'procurement-goods-received', name: 'Goods Received' },
      { id: 'procurement-history', name: 'Purchase History' }
    ]
  },
  {
    id: 'inventory',
    name: 'Inventory & Assets',
    icon: 'lucide-package',
    submenus: [
      { id: 'inventory-supplies', name: 'Medical Supplies' },
      { id: 'inventory-store', name: 'General Store' },
      { id: 'inventory-movement', name: 'Stock Movement' },
      { id: 'inventory-assets', name: 'Assets' },
      { id: 'inventory-asset-tracking', name: 'Asset Tracking' },
      { id: 'inventory-maintenance', name: 'Asset Maintenance' },
      { id: 'inventory-equipment', name: 'Equipment' },
      { id: 'inventory-warehouse', name: 'Warehouse' },
      { id: 'inventory-barcode', name: 'Barcode Management' }
    ]
  },
  {
    id: 'ambulances',
    name: 'Ambulance Management',
    icon: 'lucide-navigation',
    submenus: [
      { id: 'ambulances-gps', name: 'Live GPS' },
      { id: 'ambulances-drivers', name: 'Drivers' },
      { id: 'ambulances-dispatch', name: 'Dispatch' },
      { id: 'ambulances-calls', name: 'Emergency Calls' },
      { id: 'ambulances-history', name: 'Trip History' },
      { id: 'ambulances-fuel', name: 'Fuel' },
      { id: 'ambulances-maintenance', name: 'Maintenance' },
      { id: 'ambulances-reports', name: 'Ambulance Reports' }
    ]
  },
  {
    id: 'telemedicine',
    name: 'Telemedicine',
    icon: 'lucide-video',
    submenus: [
      { id: 'telemedicine-video', name: 'Video Consultation' },
      { id: 'telemedicine-appointments', name: 'Online Appointments' },
      { id: 'telemedicine-chat', name: 'Chat' },
      { id: 'telemedicine-rx', name: 'Electronic Prescriptions' },
      { id: 'telemedicine-reports', name: 'Telemedicine Reports' }
    ]
  },
  {
    id: 'dms',
    name: 'Document System (DMS)',
    icon: 'lucide-file-text',
    submenus: [
      { id: 'dms-dashboard', name: 'Document Dashboard' },
      { id: 'dms-branding', name: 'Tenant Branding' },
      { id: 'dms-designer', name: 'Template Designer' },
      { id: 'dms-archive', name: 'Document Archive' },
      { id: 'dms-verify', name: 'Verification Hub' }
    ]
  },
  {
    id: 'reports',
    name: 'Reports & Analytics',
    icon: 'lucide-bar-chart-3',
    submenus: [
      { id: 'reports-exec', name: 'Executive Reports' },
      { id: 'reports-clinical', name: 'Clinical Reports' },
      { id: 'reports-financial', name: 'Financial Reports' },
      { id: 'reports-hr', name: 'HR Reports' },
      { id: 'reports-lab', name: 'Laboratory Reports' },
      { id: 'reports-pharmacy', name: 'Pharmacy Reports' },
      { id: 'reports-inventory', name: 'Inventory Reports' },
      { id: 'reports-ai', name: 'AI Reports' },
      { id: 'reports-pdf', name: 'Export to PDF' },
      { id: 'reports-excel', name: 'Export to Excel' }
    ]
  },
  {
    id: 'ai',
    name: 'AI Command Center',
    icon: 'lucide-brain',
    submenus: [
      { id: 'ai-dashboard', name: 'AI Dashboard' },
      { id: 'ai-disease', name: 'Disease Prediction' },
      { id: 'ai-revenue', name: 'Revenue Forecast' },
      { id: 'ai-drug', name: 'Drug Forecast' },
      { id: 'ai-fraud', name: 'Fraud Detection' },
      { id: 'ai-equipment', name: 'Equipment Prediction' },
      { id: 'ai-assistant', name: 'Clinical Assistant' },
      { id: 'ai-recommendations', name: 'Executive Recommendations' }
    ]
  },
  {
    id: 'communication',
    name: 'Communication Center',
    icon: 'lucide-message-square',
    submenus: [
      { id: 'communication-sms', name: 'SMS' },
      { id: 'communication-email', name: 'Email' },
      { id: 'communication-whatsapp', name: 'WhatsApp' },
      { id: 'communication-chat', name: 'Internal Chat' },
      { id: 'communication-notifications', name: 'Notifications' },
      { id: 'communication-broadcast', name: 'Broadcast Messages' }
    ]
  },
  {
    id: 'security',
    name: 'Security & Audit',
    icon: 'lucide-shield-check',
    submenus: [
      { id: 'security-activity', name: 'User Activity' },
      { id: 'security-audit', name: 'Audit Logs' },
      { id: 'security-login', name: 'Login History' },
      { id: 'security-devices', name: 'Device Management' },
      { id: 'security-roles', name: 'Role Management' },
      { id: 'security-permissions', name: 'Permission Management' },
      { id: 'security-alerts', name: 'Security Alerts' },
      { id: 'security-cyber', name: 'Cybersecurity Dashboard' }
    ]
  },
  {
    id: 'sysadmin',
    name: 'System Admin',
    icon: 'lucide-settings',
    submenus: [
      { id: 'sysadmin-company', name: 'Company Profile' },
      { id: 'sysadmin-hospital', name: 'Hospital Profile' },
      { id: 'sysadmin-branches', name: 'Branches' },
      { id: 'sysadmin-departments', name: 'Departments' },
      { id: 'sysadmin-users', name: 'User Management' },
      { id: 'sysadmin-roles', name: 'Roles & Permissions' },
      { id: 'sysadmin-subscription', name: 'Subscription' },
      { id: 'sysadmin-license', name: 'License' },
      { id: 'sysadmin-api', name: 'API Management' },
      { id: 'sysadmin-backup', name: 'Backup' },
      { id: 'sysadmin-restore', name: 'Restore' },
      { id: 'sysadmin-cloud', name: 'Cloud Settings' },
      { id: 'sysadmin-database', name: 'Database' },
      { id: 'sysadmin-integrations', name: 'Integrations' },
      { id: 'sysadmin-email', name: 'Email Configuration' },
      { id: 'sysadmin-sms', name: 'SMS Configuration' },
      { id: 'sysadmin-whatsapp', name: 'WhatsApp Configuration' },
      { id: 'sysadmin-ai', name: 'AI Settings' },
      { id: 'sysadmin-appearance', name: 'Appearance' },
      { id: 'sysadmin-themes', name: 'Themes' },
      { id: 'sysadmin-language', name: 'Language' },
      { id: 'sysadmin-updates', name: 'System Updates' }
    ]
  }
];

// Load customized sidebar structure if saved
const DEFAULT_SIDEBAR_STRUCTURE = JSON.parse(JSON.stringify(SIDEBAR_STRUCTURE));
if (localStorage.getItem('ehos_sidebar_structure')) {
  try {
    SIDEBAR_STRUCTURE = JSON.parse(localStorage.getItem('ehos_sidebar_structure'));
  } catch (e) {
    console.error('Failed to parse saved sidebar structure', e);
  }
}

// Master Roles & Permissions settings definitions
const DEFAULT_RBAC_ROLES = {
  admin: {
    name: 'Super Admin / CEO',
    icon: 'lucide-shield',
    allowedParents: ['dashboard', 'patients', 'emr', 'opd', 'ipd', 'emergency', 'lis', 'bloodbank', 'theatre', 'maternity', 'radiology', 'pharmacy', 'billing', 'hr', 'inventory', 'ambulances', 'telemedicine', 'reports', 'ai', 'communication', 'procurement', 'dms', 'security', 'sysadmin']
  },
  hospital_admin: {
    name: 'Hospital Administrator',
    icon: 'lucide-building-2',
    allowedParents: ['dashboard', 'patients', 'emr', 'opd', 'ipd', 'emergency', 'lis', 'bloodbank', 'theatre', 'maternity', 'radiology', 'pharmacy', 'billing', 'hr', 'inventory', 'ambulances', 'telemedicine', 'reports', 'communication', 'procurement', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-hospital-admin', 'dashboard-notifications', 'dashboard-timeline',
      'sysadmin-departments', 'sysadmin-users',
      'patients-directory', 'patients-search', 'patients-profile',
      'opd-doctor-assign',
      'lis-dashboard', 'lis-requests',
      'pharmacy-dashboard', 'pharmacy-queue',
      'radiology-requests', 'radiology-reports',
      'billing-invoice', 'billing-reports',
      'hr-dashboard', 'hr-directory',
      'reports-exec', 'reports-clinical', 'reports-financial',
      'dms-dashboard'
    ]
  },
  hr: {
    name: 'Human Resource (HR)',
    icon: 'lucide-users-round',
    allowedParents: ['dashboard', 'hr', 'reports', 'communication', 'dms'],
    allowedSubmenus: [
      'dashboard-hr',
      'hr-directory',
      'hr-recruitment',
      'hr-attendance',
      'hr-gps-attendance',
      'hr-leave',
      'hr-shift',
      'hr-payroll',
      'hr-performance',
      'hr-positions',
      'hr-training',
      'hr-disciplinary',
      'hr-reports',
      'sysadmin-company'
    ]
  },
  doctor: {
    name: 'Medical Doctor (MD)',
    icon: 'lucide-stethoscope',
    allowedParents: ['dashboard', 'patients', 'emr', 'opd', 'ipd', 'emergency', 'lis', 'radiology', 'theatre', 'maternity', 'telemedicine', 'dms', 'reports', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-doctor',
      'opd-appointments',
      'patients-directory', 'patients-search',
      'emr-consultation',
      'patients-history',
      'emr-prescriptions',
      'lis-requests',
      'radiology-requests',
      'emr-followup',
      'emr-certificates',
      'reports-clinical',
      'sysadmin-company', 'sysadmin-appearance'
    ]
  },
  nurse: {
    name: 'Registered Nurse (RN)',
    icon: 'lucide-user',
    allowedParents: ['dashboard', 'patients', 'opd', 'ipd', 'emergency', 'pharmacy', 'hr', 'dms', 'reports', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-nurse',
      'patients-directory', 'patients-search',
      'emr-vitals',
      'ipd-nursing-notes',
      'pharmacy-dispensing',
      'ipd-wards', 'ipd-beds',
      'hr-shift',
      'reports-clinical',
      'sysadmin-company'
    ]
  },
  laboratory: {
    name: 'Lab Technician',
    icon: 'lucide-test-tube',
    allowedParents: ['dashboard', 'lis', 'bloodbank', 'inventory', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-lab',
      'lis-requests',
      'lis-collection',
      'lis-barcode',
      'lis-tracking',
      'lis-pending',
      'lis-reception',
      'lis-processing',
      'lis-result-entry',
      'lis-result-verification',
      'lis-critical-results',
      'lis-reports',
      'lis-qc',
      'lis-inventory',
      'lis-equipment-status',
      'sysadmin-company'
    ]
  },
  pharmacy: {
    name: 'Pharmacist',
    icon: 'lucide-pill',
    allowedParents: ['dashboard', 'pharmacy', 'inventory', 'procurement', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-pharma',
      'pharmacy-queue',
      'pharmacy-dispensing',
      'pharmacy-inventory',
      'pharmacy-po',
      'pharmacy-suppliers',
      'pharmacy-stock-adj',
      'pharmacy-expiry',
      'pharmacy-reports',
      'sysadmin-company'
    ]
  },
  radiology: {
    name: 'Radiology Officer',
    icon: 'lucide-scan-eye',
    allowedParents: ['dashboard', 'radiology', 'inventory', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-radiology',
      'radiology-requests',
      'radiology-xray',
      'radiology-ct',
      'radiology-mri',
      'radiology-ultrasound',
      'radiology-reports',
      'radiology-pacs',
      'sysadmin-company'
    ]
  },
  cashier: {
    name: 'Cashier Desk',
    icon: 'lucide-wallet',
    allowedParents: ['dashboard', 'billing', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-cashier',
      'billing-invoice',
      'billing-payments',
      'billing-receipts',
      'billing-momo',
      'billing-cashier',
      'billing-reports',
      'sysadmin-company'
    ]
  },
  accountant: {
    name: 'Finance Accountant',
    icon: 'lucide-bar-chart-3',
    allowedParents: ['dashboard', 'billing', 'hr', 'reports', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-accountant',
      'billing-payments',
      'billing-bank',
      'billing-outstanding',
      'hr-payroll',
      'billing-pandl',
      'billing-cash-flow',
      'reports-financial',
      'sysadmin-company'
    ]
  },
  inventory: {
    name: 'Inventory Officer',
    icon: 'lucide-boxes',
    allowedParents: ['dashboard', 'inventory', 'procurement', 'dms', 'reports', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-inventory',
      'inventory-supplies',
      'inventory-store',
      'inventory-movement',
      'inventory-assets',
      'inventory-asset-tracking',
      'inventory-maintenance',
      'inventory-equipment',
      'inventory-warehouse',
      'inventory-barcode',
      'procurement-suppliers',
      'reports-inventory',
      'sysadmin-company'
    ]
  },
  procurement: {
    name: 'Procurement Specialist',
    icon: 'lucide-shopping-cart',
    allowedParents: ['dashboard', 'inventory', 'procurement', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-procurement',
      'procurement-requests',
      'procurement-orders',
      'procurement-suppliers',
      'procurement-quotations',
      'procurement-vendors',
      'procurement-goods-received',
      'reports-inventory',
      'sysadmin-company'
    ]
  },
  ambulance: {
    name: 'Ambulance Dispatcher',
    icon: 'lucide-navigation',
    allowedParents: ['dashboard', 'ambulances', 'communication', 'dms', 'sysadmin'],
    allowedSubmenus: [
      'dashboard-ambulance',
      'ambulances-dispatch',
      'ambulances-gps',
      'ambulances-drivers',
      'ambulances-history',
      'ambulances-fuel',
      'ambulances-maintenance',
      'ambulances-reports',
      'sysadmin-company'
    ]
  },
  patient: {
    name: 'Patient Portal',
    icon: 'lucide-heart-pulse',
    allowedParents: ['dashboard', 'patients', 'telemedicine', 'billing', 'communication'],
    allowedSubmenus: [
      'dashboard-patient',
      'telemedicine-appointments',
      'patients-history',
      'emr-prescriptions',
      'lis-critical-results',
      'radiology-reports',
      'billing-invoice',
      'billing-payments',
      'communication-chat',
      'patients-profile'
    ]
  },
  sysadmin: {
    name: 'System Administrator',
    icon: 'lucide-terminal',
    allowedParents: ['dashboard', 'sysadmin', 'dms'],
    allowedSubmenus: [
      'dashboard-sysadmin',
      'sysadmin-company',
      'sysadmin-hospital',
      'sysadmin-branches',
      'sysadmin-departments',
      'sysadmin-users',
      'sysadmin-roles',
      'sysadmin-subscription',
      'sysadmin-license',
      'sysadmin-api',
      'sysadmin-backup',
      'sysadmin-restore',
      'sysadmin-cloud',
      'sysadmin-database',
      'sysadmin-integrations',
      'sysadmin-email',
      'sysadmin-sms',
      'sysadmin-whatsapp',
      'sysadmin-ai',
      'sysadmin-appearance',
      'sysadmin-themes',
      'sysadmin-language',
      'sysadmin-updates',
      'dms-dashboard'
    ]
  }
};

// Expose dynamic roles configuration mapping to enforce RBAC permissions
export function getRbacRoles() {
  const cachedVersion = localStorage.getItem('ehos_rbac_version');
  const CURRENT_RBAC_VERSION = 'v6';
  if (!cachedVersion || cachedVersion !== CURRENT_RBAC_VERSION) {
    localStorage.setItem('ehos_rbac_roles', JSON.stringify(DEFAULT_RBAC_ROLES));
    localStorage.setItem('ehos_rbac_version', CURRENT_RBAC_VERSION);
    return DEFAULT_RBAC_ROLES;
  }
  const cached = localStorage.getItem('ehos_rbac_roles');
  if (!cached) {
    localStorage.setItem('ehos_rbac_roles', JSON.stringify(DEFAULT_RBAC_ROLES));
    return DEFAULT_RBAC_ROLES;
  }
  return JSON.parse(cached);
}

export function saveRbacRoles(rolesConfig) {
  localStorage.setItem('ehos_rbac_roles', JSON.stringify(rolesConfig));
  window.dispatchEvent(new CustomEvent('ehos_state_change'));
}

// Global App Shell Render Manager
export function initApp() {
  const root = document.getElementById('app-root');
  if (!root) return;

  if (!isLoggedIn) {
    renderLanding(root);
    return;
  }

  if (isLoading) {
    renderLoading(root);
    return;
  }

  renderAppShell(root);
}

// Renders the public landing screen before authentication
function renderLanding(root) {
  root.innerHTML = `
    <div class="login-page-wrapper" style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem;">
      <div class="glass-card" style="width: min(720px, 100%); padding: 2rem; border-radius: 24px; background: rgba(15, 23, 42, 0.92); border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 24px 60px rgba(2, 6, 23, 0.45);">
        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem;">
          <div style="width: 56px; height: 56px; border-radius: 16px; overflow: hidden; background: #fff; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.12);">
            <img src="${getLogoUrl()}" alt="SmartCare Logo" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div>
            <h1 style="margin: 0; font-size: 1.6rem; color: #fff; font-family: 'Space Grotesk', sans-serif;">SmartCare EHOS</h1>
            <p style="margin: 0.25rem 0 0; color: var(--text-muted); font-size: 0.95rem;">Enterprise Hospital Operating System for modern healthcare delivery.</p>
          </div>
        </div>

        <div style="display: grid; gap: 1rem; margin-top: 1.2rem;">
          <div style="padding: 1rem 1.1rem; border-radius: 16px; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2);">
            <h2 style="margin: 0 0 0.45rem; color: #fff; font-size: 1.1rem;">Secure and connected care operations</h2>
            <p style="margin: 0; color: #cbd5e1; line-height: 1.5; font-size: 0.95rem;">Manage admissions, labs, pharmacy, billing, HR, and patient services from a single integrated workspace.</p>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
            <button id="landing-signin-btn" class="btn btn-primary" style="padding: 0.8rem 1rem; font-weight: 700;">Sign In to Continue</button>
            <button id="landing-demo-btn" class="btn btn-outline" style="padding: 0.8rem 1rem; font-weight: 600;">View Demo Access</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const signInBtn = root.querySelector('#landing-signin-btn');
  const demoBtn = root.querySelector('#landing-demo-btn');

  if (signInBtn) {
    signInBtn.addEventListener('click', () => renderLogin(root));
  }

  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      alert('Demo credentials are available on the sign-in screen. Use admin/admin for the default test account.');
    });
  }
}

// Renders the Authentication Gate Screen
function renderLogin(root) {
  root.innerHTML = `
    <div class="login-page-wrapper">
      <div class="login-card">
        <div class="login-logo-header">
          <div class="login-logo-box">
            <img src="${getLogoUrl()}" alt="SmartCare Logo">
          </div>
          <h1 class="login-title">SmartCare EHOS</h1>
          <span class="login-subtitle">Enterprise Hospital Operating System</span>
        </div>
        
        <form id="ehos-login-form" class="medical-form" style="font-size: 0.85rem;">
          <div class="form-group" style="margin-bottom: 1rem;">
            <label style="color: #fff; font-weight: 600;">System Administrator Username *</label>
            <input type="text" id="login-username" value="admin" required class="form-control" style="background: rgba(255,255,255,0.05); color: #fff; border-color: rgba(255,255,255,0.15);">
          </div>
          <div class="form-group" style="margin-bottom: 1.2rem;">
            <label style="color: #fff; font-weight: 600;">Access Password *</label>
            <input type="password" id="login-password" value="admin" required class="form-control" style="background: rgba(255,255,255,0.05); color: #fff; border-color: rgba(255,255,255,0.15);">
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; font-size: 0.75rem; color: #94a3b8;">
            <label style="display: flex; align-items: center; gap: 0.4rem; cursor: pointer;">
              <input type="checkbox" checked style="accent-color: var(--brand-blue);"> Remember Credentials
            </label>
            <a href="#" style="color: var(--brand-blue); text-decoration: none;">Reset IAM Signature?</a>
          </div>

          <button type="submit" class="btn btn-primary w-full" style="padding: 0.7rem; font-size: 0.9rem; font-weight: 700; background: linear-gradient(135deg, var(--brand-blue) 0%, var(--brand-green) 100%); border: none;">
            <i class="lucide-shield-check"></i> Sign In to Node HSP-001
          </button>
        </form>

        <div style="margin-top: 1rem; background: rgba(59,130,246,0.05); border: 1px solid rgba(59,130,246,0.15); border-radius: 6px; padding: 0.8rem; font-size: 0.68rem; color: #cbd5e1; line-height: 1.5; text-align: left; margin-bottom:1rem;">
          <strong style="color:var(--brand-blue); display:block; margin-bottom:0.3rem;"><i class="lucide-shield-check"></i> RBAC Department Login Accounts:</strong>
          <span style="color:#94a3b8;">Username = Password (for testing). All 15 roles available:</span>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.15rem 0.8rem; margin-top:0.3rem; color:#fff;">
            <span>• <code>admin</code> — Super Admin</span>
            <span>• <code>hospital_admin</code> — Hosp. Admin</span>
            <span>• <code>hr</code> — HR Manager</span>
            <span>• <code>doctor</code> — Medical Doctor</span>
            <span>• <code>nurse</code> — Registered Nurse</span>
            <span>• <code>laboratory</code> — Lab Technician</span>
            <span>• <code>pharmacy</code> — Pharmacist</span>
            <span>• <code>radiology</code> — Radiology Officer</span>
            <span>• <code>cashier</code> — Cashier Desk</span>
            <span>• <code>accountant</code> — Accountant</span>
            <span>• <code>inventory</code> — Inventory Officer</span>
            <span>• <code>procurement</code> — Procurement</span>
            <span>• <code>ambulance</code> — Ambulance</span>
            <span>• <code>patient</code> — Patient Portal</span>
            <span>• <code>sysadmin</code> — SysAdmin IT</span>
          </div>
        </div>

        <div style="text-align: center; font-size: 0.65rem; color: #64748b; line-height: 1.4;">
          <p>© 2026 HaggardTech Ltd. All Rights Reserved.</p>
          <p>Product Version 4.2.1-stable | <a href="#" id="login-link-terms" style="color: #64748b; text-decoration: underline;">Terms of Service</a> | <a href="#" id="login-link-privacy" style="color: #64748b; text-decoration: underline;">Privacy Grid</a></p>
        </div>
      </div>
    </div>

    <!-- Legal Compliance Modal Overlay -->
    <div id="login-legal-modal" class="modal-container hidden" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(2, 6, 17, 0.95); display: none; align-items: center; justify-content: center; z-index: 99999; padding: 1rem; box-sizing: border-box;">
      <div class="glass-card animate-slide-up" style="width: 540px; padding: 2rem; max-height: 90vh; overflow-y: auto; text-align: left; background: rgba(15, 23, 42, 0.98); border: 1px solid rgba(255,255,255,0.08);">
        <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; margin-bottom: 1rem; display:flex; justify-content:space-between; align-items:center;">
          <h3 style="color:#fff; margin:0; font-family:'Space Grotesk', sans-serif; display:flex; align-items:center; gap:0.4rem;"><i class="lucide-scale"></i> SmartCare EHOS Compliance Vault</h3>
        </div>
        
        <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom: 1rem;">Please review the mandatory Service Level Agreements (SLA) and End User Licenses (EULA) before connecting to Node HSP-001.</p>

        <div style="color: #cbd5e1; font-size: 0.76rem; line-height: 1.45; display:flex; flex-direction:column; gap:0.8rem; max-height: 280px; overflow-y:auto; padding-right:0.5rem; border: 1px solid var(--border-color); padding: 0.8rem; border-radius:6px; background:rgba(0,0,0,0.3); margin-bottom: 1.5rem;">
          <div>
            <strong style="color:var(--brand-blue); display:block; margin-bottom:0.2rem;">1. TERMS AND CONDITIONS OF USE</strong>
            <span>By using SmartCare EHOS, you agree to these terms. You must protect patient records and EMR confidentiality. Reverse engineering, redistribution, or branding tampering is strictly prohibited under the IP laws of Uganda.</span>
          </div>
          <div style="border-top:1px solid var(--border-color); padding-top:0.6rem;">
            <strong style="color:var(--brand-blue); display:block; margin-bottom:0.2rem;">2. PRIVACY POLICY</strong>
            <span>All clinical charts, diagnostics, and personnel biometric metadata (Face ID clock-in hashes) are strictly encrypted. Data transmission uses TLS 1.3, and offline records utilize AES-256 standards.</span>
          </div>
          <div style="border-top:1px solid var(--border-color); padding-top:0.6rem;">
            <strong style="color:var(--brand-blue); display:block; margin-bottom:0.2rem;">3. END USER LICENSE AGREEMENT (EULA)</strong>
            <span>This license key locks use to registered hospital branches (e.g. Node HSP-001). Seat allocations are governed by subscription schedules. Bypassing validators terminates operating licenses immediately.</span>
          </div>
          <div style="border-top:1px solid var(--border-color); padding-top:0.6rem;">
            <strong style="color:var(--brand-blue); display:block; margin-bottom:0.2rem;">4. SERVICE LEVEL AGREEMENT (SLA)</strong>
            <span>HaggardTech commits to a 99.9% system uptime availability score. Critical high-severity tickets (Severity 1) receive engineer response times within 1 hour and on-site support dispatch within 4 hours. Routine updates occur on weekends.</span>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:0.7rem; color:var(--text-muted);">Terms acceptance is logged.</span>
          <div style="display:flex; gap:0.5rem;">
            <button class="btn btn-sm btn-outline" id="btn-login-decline-legal" style="border-color:#EF5350; color:#EF5350; padding:0.25rem 0.6rem;">Decline Agreements</button>
            <button class="btn btn-sm btn-primary" id="btn-login-accept-legal" style="padding:0.25rem 0.6rem;"><i class="lucide-check"></i> Accept & Proceed</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach elements and submit listeners
  const form = root.querySelector('#ehos-login-form');
  const legalModal = root.querySelector('#login-legal-modal');
  const linkTerms = root.querySelector('#login-link-terms');
  const linkPrivacy = root.querySelector('#login-link-privacy');
  const btnAccept = root.querySelector('#btn-login-accept-legal');
  const btnDecline = root.querySelector('#btn-login-decline-legal');

  const showModal = () => {
    legalModal.style.setProperty('display', 'flex', 'important');
  };
  const hideModal = () => {
    legalModal.style.setProperty('display', 'none', 'important');
  };

  if (linkTerms) linkTerms.addEventListener('click', (e) => { e.preventDefault(); showModal(); });
  if (linkPrivacy) linkPrivacy.addEventListener('click', (e) => { e.preventDefault(); showModal(); });

  if (btnAccept) {
    btnAccept.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.setItem('ehos_legal_accepted', 'true');
      hideModal();
      alert('Terms accepted successfully! You can now proceed to log in.');
    });
  }

  if (btnDecline) {
    btnDecline.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.setItem('ehos_legal_accepted', 'false');
      hideModal();
      alert('Access Denied:\nYou must accept the End User License Agreement (EULA) and Terms & Conditions to log in.');
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = root.querySelector('#login-username').value.trim();
      const pass = root.querySelector('#login-password').value.trim();

      if (!user || !pass) {
        alert('Authentication Error: Username and password are required.');
        return;
      }

      // Check if agreements are accepted
      if (localStorage.getItem('ehos_legal_accepted') !== 'true') {
        alert('Compliance Check Required:\nPlease review and accept the Terms & Conditions and EULA License agreements to log in.');
        showModal();
        return;
      }

      // Department roles credentials verification (username = password for testing)
      const accounts = {
        admin:          { role: 'admin',          name: 'Michael CEO (Super Admin)' },
        hospital_admin: { role: 'hospital_admin', name: 'Dr. Sarah Nabatanzi (Hospital Admin)' },
        hr:             { role: 'hr',             name: 'Allen Sekandi (HR Manager)' },
        doctor:         { role: 'doctor',         name: 'Dr. James Mugisha (Medical Doctor)' },
        nurse:          { role: 'nurse',          name: 'Grace Atwine (Nurse RN)' },
        laboratory:     { role: 'laboratory',     name: 'Ronald Kasule (Lab Tech)' },
        pharmacy:       { role: 'pharmacy',       name: 'Patience Kemigisha (Pharmacist)' },
        radiology:      { role: 'radiology',      name: 'Patrick Okello (Radiology Officer)' },
        cashier:        { role: 'cashier',        name: 'Diana Namutebi (Cashier)' },
        accountant:     { role: 'accountant',     name: 'Joseph Byarugaba (Accountant)' },
        inventory:      { role: 'inventory',      name: 'Ruth Atim (Inventory Officer)' },
        procurement:    { role: 'procurement',    name: 'Moses Opio (Procurement)' },
        ambulance:      { role: 'ambulance',      name: 'David Okello (Ambulance Driver)' },
        patient:        { role: 'patient',        name: 'Patient Self-Service Portal' },
        sysadmin:       { role: 'sysadmin',       name: 'System Administrator (IT Dept)' }
      };

      const account = accounts[user.toLowerCase()];

      if (!account || pass.toLowerCase() !== user.toLowerCase()) {
        alert('Authentication Error:\nInvalid credentials. Please enter a valid username and password.');
        return;
      }

      // Valid credentials configuration session
      localStorage.setItem('ehos_logged_in', 'true');
      localStorage.setItem('ehos_active_role', account.role);
      localStorage.setItem('ehos_username', account.name);
      
      currentRole = account.role;

      // Set default landing view mapping based on role
      if (account.role === 'admin') {
        activeView = 'dashboard-exec';
      } else {
        const roleConfig = getRbacRoles()[account.role];
        const allowedSubmenus = roleConfig?.allowedSubmenus || [];
        if (allowedSubmenus.length > 0) {
          activeView = allowedSubmenus[0];
        } else {
          const firstAllowedParent = roleConfig?.allowedParents[0];
          const parentMenu = SIDEBAR_STRUCTURE.find(m => m.id === firstAllowedParent);
          activeView = parentMenu ? parentMenu.submenus[0].id : 'dashboard-exec';
        }
      }
      localStorage.setItem('ehos_active_view', activeView);

      isLoggedIn = true;
      isLoading = true;
      initApp();
      triggerSplashSequence();
    });
  }
}

// Renders the System Initialization Splash
function renderLoading(root) {
  root.innerHTML = `
    <div class="loading-page-wrapper">
      <div class="loading-logo-area">
        <div class="loading-logo-box">
          <img src="${getLogoUrl()}" alt="Logo">
        </div>
        <h2 class="loading-system-name">SmartCare EHOS</h2>
        <span class="loading-system-sub">Enterprise Operating System</span>
      </div>

      <div class="loading-progress-container">
        <div class="loading-progress-bar" id="ehos-splash-progress"></div>
      </div>
      
      <div class="loading-console-text" id="ehos-splash-text">[SYSTEM] Initializing node connection...</div>
    </div>
  `;
}

// Progress Bar Sequence Tick loop
function triggerSplashSequence() {
  const messages = [
    { progress: 10, text: '[DB] Fetching local database snapshot (db.json)...' },
    { progress: 30, text: '[SECURITY] Checking node firewall keys & TLS policy...' },
    { progress: 55, text: '[IAM] Verifying credentials signature for active node HSP-001...' },
    { progress: 75, text: '[UI] Compiling navigation structures & dashboard layouts...' },
    { progress: 95, text: '[SYSTEM] Mounting modules & preparing active workspace...' },
    { progress: 100, text: '[SUCCESS] Node HSP-001 Connected. Launching...' }
  ];

  let currentMsgIndex = 0;
  let interval = setInterval(() => {
    const progressEl = document.getElementById('ehos-splash-progress');
    const textEl = document.getElementById('ehos-splash-text');
    if (!progressEl || !textEl) {
      clearInterval(interval);
      return;
    }

    const currentMsg = messages[currentMsgIndex];
    progressEl.style.width = `${currentMsg.progress}%`;
    textEl.innerText = currentMsg.text;

    currentMsgIndex++;
    if (currentMsgIndex >= messages.length) {
      clearInterval(interval);
      setTimeout(() => {
        isLoading = false;
        initApp();
      }, 500);
    }
  }, 400);
}

// Renders the main internal workspace and topbar actions
function renderAppShell(root) {
  const containerClass = activeLayout === 'topbar' ? 'ehos-global-container topbar-mode' : 'ehos-global-container';
  
  if (activeLayout === 'topbar') {
    root.innerHTML = `
      <div class="${containerClass}">
        <!-- Horizontal Topbar Navigation Menu -->
        <header class="ehos-topbar">
          <div class="topbar-left">
            <div class="topbar-brand" style="cursor: pointer;" id="topbar-logo-brand">
              <div class="logo-box" style="width: 32px; height: 32px; border-radius: 50%; overflow: hidden; background: #fff; display: flex; align-items: center; justify-content: center; border: 1.5px solid var(--border-color); margin-right: 0.5rem;">
                <img src="${getLogoUrl()}" alt="Logo" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div class="brand-text-block">
                <h1 style="font-family: 'Space Grotesk', sans-serif; font-size: 1.15rem; font-weight: 700; background: linear-gradient(135deg, #ffffff 30%, #e2e8f0 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: -0.5px; margin: 0; line-height: 1.2;">SmartCare</h1>
                <span class="brand-sub" style="font-size: 0.6rem; color: var(--brand-green); font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase;">HaggardTech HMS Pro</span>
              </div>
            </div>
            
            <!-- Menu List -->
            <nav class="topbar-nav">
              <ul id="topbar-menu-list" class="topbar-nav-list">
                <!-- Dynamically Populated -->
              </ul>
            </nav>
          </div>
          
          <div class="topbar-right">
            <!-- Connection indicator -->
            <div class="status-indicator-pill" style="margin-right: 0.2rem; font-size: 0.7rem;"><span class="indicator-green"></span> Node HSP-001 Connected</div>
            
            <!-- Search Box -->
            <div class="global-search-container" style="max-width: 180px; margin-right: 0.2rem; display: flex; align-items: center;">
              <i class="lucide-search" style="font-size: 0.75rem;"></i>
              <input type="text" placeholder="Search..." class="input-search-global" id="global-header-search" style="font-size: 0.75rem; padding: 0.2rem 0.4rem;">
            </div>
            
            <!-- Action Buttons -->
            <button class="action-icon-btn" id="btn-about-ehos" title="About HaggardTech SmartCare" style="padding: 0.3rem;"><i class="lucide-help-circle" style="font-size: 0.9rem;"></i></button>
            
            <button class="action-icon-btn" title="Notifications" style="padding: 0.3rem;">
              <i class="lucide-bell" style="font-size: 0.9rem;"></i>
              <span class="badge-alert-count" style="font-size: 0.6rem; padding: 0.1rem 0.25rem;">15</span>
            </button>
            
            <!-- Theme & Layout Switcher -->
            <div style="display: flex; gap: 0.2rem; border-left: 1px solid rgba(255,255,255,0.1); padding-left: 0.4rem; align-items: center;">
              <button class="theme-switch-btn ${activeTheme === 'light' ? 'active' : ''}" id="btn-theme-light" title="Light Theme" style="padding: 0.25rem 0.4rem; background: transparent; border: none; color: ${activeTheme === 'light' ? '#fff' : '#64748b'};"><i class="lucide-sun" style="font-size: 0.8rem;"></i></button>
              <button class="theme-switch-btn ${activeTheme === 'dark' ? 'active' : ''}" id="btn-theme-dark" title="Dark Theme" style="padding: 0.25rem 0.4rem; background: transparent; border: none; color: ${activeTheme === 'dark' ? '#fff' : '#64748b'};"><i class="lucide-moon" style="font-size: 0.8rem;"></i></button>
              <button class="theme-switch-btn ${activeLayout === 'sidebar' ? 'active' : ''}" id="btn-layout-sidebar" title="Sidebar Layout" style="padding: 0.25rem 0.4rem; background: transparent; border: none; color: ${activeLayout === 'sidebar' ? '#fff' : '#64748b'};"><i class="lucide-layout-sidebar" style="font-size: 0.8rem;"></i></button>
              <button class="theme-switch-btn ${activeLayout === 'topbar' ? 'active' : ''}" id="btn-layout-topbar" title="Topbar Layout" style="padding: 0.25rem 0.4rem; background: transparent; border: none; color: ${activeLayout === 'topbar' ? '#fff' : '#64748b'};"><i class="lucide-layout-template" style="font-size: 0.8rem;"></i></button>
            </div>

            <!-- Role Selector -->
            <div style="margin-left: 0.4rem; border-left: 1px solid rgba(255,255,255,0.1); padding-left: 0.4rem;">
              ${currentRole === 'admin' ? `
                <select id="app-role-select" class="form-select select-role" style="font-size: 0.75rem; height: 28px; padding: 0.2rem 1.2rem 0.2rem 0.4rem; background: rgba(0,0,0,0.2); border-color: rgba(255,255,255,0.1);">
                  ${Object.entries(getRbacRoles()).map(([roleKey, roleData]) => `
                    <option value="${roleKey}" ${roleKey === currentRole ? 'selected' : ''}>
                      ${roleData.name}
                    </option>
                  `).join('')}
                </select>
              ` : `
                <div style="font-size: 0.75rem; color: #fff; background: rgba(0,0,0,0.2); padding: 0.25rem 0.5rem; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 0.3rem;">
                  <span>${getRbacRoles()[currentRole]?.name || currentRole}</span>
                  <i class="lucide-lock" style="font-size: 0.65rem; color: var(--text-muted);"></i>
                </div>
              `}
            </div>

            <!-- Profile widget -->
            <div class="user-profile-widget" style="cursor: pointer; display: flex; align-items: center; gap: 0.3rem; border-left: 1px solid rgba(255,255,255,0.1); padding-left: 0.4rem;" title="Click to Change Portrait Photo">
              <img src="${getUserAvatarUrl()}" alt="Avatar" style="width: 26px; height: 26px; border-radius: 50%; object-fit: cover;">
            </div>
            
            <!-- Logout Button -->
            <button class="portal-btn" id="btn-portal-logout" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; background: rgba(239, 83, 80, 0.15); color: #EF5350; border: none; border-radius: 4px; display: flex; align-items: center; gap: 0.2rem;">
              <i class="lucide-log-out" style="font-size: 0.75rem;"></i> Logout
            </button>
          </div>
        </header>
        
        <!-- Main Workspace -->
        <div class="ehos-layout">
          <main class="ehos-main">
            <!-- Active view container canvas -->
            <div id="view-content" class="view-content-wrapper"></div>
          </main>
        </div>
      </div>
      <div id="ehos-admin-modal-container" class="admin-modal-overlay hidden"></div>
    `;
  } else {
    // Sidebar Layout (Standard)
    root.innerHTML = `
      <div class="${containerClass}">
        <div class="ehos-layout">
          
          <!-- Navigation Sidebar (Full Height) -->
          <aside class="ehos-sidebar ${sidebarCollapsed ? 'collapsed' : ''}">
            <div class="sidebar-brand" style="cursor: pointer;" id="sidebar-logo-brand">
              <div class="logo-box" style="width: 38px; height: 38px; border-radius: 50%; overflow: hidden; background: #fff; display: flex; align-items: center; justify-content: center; border: 1.5px solid var(--border-color); margin-right: 0.5rem; transition: var(--transition-smooth);">
                <img src="${getLogoUrl()}" alt="Logo" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div class="brand-text-block">
                <h1 style="font-family: 'Space Grotesk', sans-serif; font-size: 1.25rem; font-weight: 700; background: linear-gradient(135deg, #ffffff 30%, #e2e8f0 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: -0.5px; margin: 0; line-height: 1.2;">SmartCare</h1>
                <span class="brand-sub">HaggardTech HMS Pro</span>
              </div>
            </div>

            <!-- Role Selector Session dropdown -->
            ${currentRole === 'admin' ? `
              <div class="role-selector-box">
                <label for="app-role-select"><i class="lucide-shield-check"></i> Session Profile</label>
                <select id="app-role-select" class="form-select select-role">
                  ${Object.entries(getRbacRoles()).map(([roleKey, roleData]) => `
                    <option value="${roleKey}" ${roleKey === currentRole ? 'selected' : ''}>
                      ${roleData.name}
                    </option>
                  `).join('')}
                </select>
              </div>
            ` : `
              <div class="role-selector-box" style="pointer-events: none; opacity: 0.85;">
                <label><i class="lucide-shield-check"></i> Session Profile</label>
                <div class="form-select select-role" style="display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 0.8rem; background: var(--bg-primary); border-radius: 8px; border: 1px solid var(--border-color); color: var(--text-main); font-weight: 600; font-size: 0.8rem; height: 36px; box-sizing: border-box;">
                  <span>${getRbacRoles()[currentRole]?.name || currentRole}</span>
                  <i class="lucide-lock" style="font-size: 0.75rem; color: var(--text-muted);"></i>
                </div>
              </div>
            `}

            <!-- Global Sidebar Search Box -->
            <div class="sidebar-search-wrapper">
              <i class="lucide-search"></i>
              <input type="text" placeholder="Search menus..." class="sidebar-search-input" id="sidebar-search-box">
            </div>

            <!-- Dynamic Nav Menu wrapper -->
            <nav class="sidebar-nav" style="overflow-y: auto; max-height: calc(100vh - 380px); padding-right: 2px;">
              
              <!-- Pinned Favorites Section -->
              <div id="favorites-nav-section" class="hidden">
                <span class="nav-section-title" style="font-size: 0.65rem; color: var(--status-warning); font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 0.5rem;"><i class="lucide-star" style="font-size: 0.75rem;"></i> FAVORITES</span>
                <ul id="favorites-menu-list" style="margin-bottom: 1rem;"></ul>
              </div>

              <!-- Recently Visited Section -->
              <div id="recents-nav-section" class="hidden">
                <span class="nav-section-title" style="font-size: 0.65rem; color: var(--status-info); font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 0.5rem;"><i class="lucide-history" style="font-size: 0.75rem;"></i> RECENTS</span>
                <ul id="recents-menu-list" style="margin-bottom: 1rem;"></ul>
              </div>

              <span class="nav-section-title" style="font-size: 0.65rem; letter-spacing: 1px; text-transform: uppercase; color: #64748b; font-weight: 700; display: block; margin-bottom: 0.5rem; padding-left: 0.2rem;">MAIN MODULES</span>
              <ul id="sidebar-menu">
                <!-- Rendered Dynamically -->
              </ul>
            </nav>

            <!-- Support Hotline Card -->
            <div class="support-box" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px; padding: 0.7rem; display: flex; align-items: center; gap: 0.6rem; margin-top: 0.8rem;">
              <i class="lucide-headphones" style="font-size: 1.15rem; color: var(--brand-green);"></i>
              <div class="support-details" style="display:flex; flex-direction:column; line-height:1.2;">
                <h5 style="margin: 0; font-size: 0.75rem; font-weight: 700; color: #fff;">24/7 Support</h5>
                <p style="margin: 0; font-size: 0.7rem; color: #cbd5e1;">+256 788 457 035</p>
              </div>
            </div>

            <!-- Appearance Theme & Layout Toggle Switches -->
            <div class="theme-switch-row" style="flex-wrap: wrap; gap: 0.4rem; margin-top: 0.8rem;">
              <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                <span style="font-size: 0.7rem; color: #64748b; font-weight: 600;"><i class="lucide-palette"></i> Theme</span>
                <div style="display: flex; gap: 0.4rem;">
                  <button class="theme-switch-btn ${activeTheme === 'light' ? 'active' : ''}" id="btn-theme-light" title="Light Mode" style="color: ${activeTheme === 'light' ? '#fff' : '#64748b'};"><i class="lucide-sun" style="font-size: 0.85rem;"></i></button>
                  <button class="theme-switch-btn ${activeTheme === 'dark' ? 'active' : ''}" id="btn-theme-dark" title="Dark Mode" style="color: ${activeTheme === 'dark' ? '#fff' : '#64748b'};"><i class="lucide-moon" style="font-size: 0.85rem;"></i></button>
                </div>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 0.4rem; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 0.4rem;">
                <span style="font-size: 0.7rem; color: #64748b; font-weight: 600;"><i class="lucide-layout"></i> Layout</span>
                <div style="display: flex; gap: 0.4rem;">
                  <button class="theme-switch-btn ${activeLayout === 'sidebar' ? 'active' : ''}" id="btn-layout-sidebar" title="Sidebar Layout" style="color: ${activeLayout === 'sidebar' ? '#fff' : '#64748b'};"><i class="lucide-layout-sidebar" style="font-size: 0.85rem;"></i></button>
                  <button class="theme-switch-btn ${activeLayout === 'topbar' ? 'active' : ''}" id="btn-layout-topbar" title="Topbar Layout" style="color: ${activeLayout === 'topbar' ? '#fff' : '#64748b'};"><i class="lucide-layout-template" style="font-size: 0.85rem;"></i></button>
                </div>
              </div>
              ${currentRole === 'admin' ? `
                <button class="theme-switch-btn" id="btn-reset-sidebar-menu" title="Reset Sidebar Navigation to Defaults" style="color: var(--text-muted); font-size: 0.65rem; border: 1px solid var(--border-color); padding: 0.2rem 0.4rem; border-radius: 4px; display: flex; align-items: center; gap: 0.3rem; margin-top: 0.3rem; width: 100%; justify-content: center; background: transparent;">
                  <i class="lucide-rotate-ccw" style="font-size: 0.65rem;"></i> Reset Menus
                </button>
              ` : ''}
            </div>

            <!-- Sidebar bottom footer -->
            <div class="sidebar-footer">
              <div class="user-profile-badge">
                <div class="avatar-dot"></div>
                <div>
                  <span class="profile-name">John Admin</span>
                  <span class="profile-title" id="profile-title-text">${getRbacRoles()[currentRole]?.name || currentRole}</span>
                </div>
              </div>
              <div class="system-status-indicator">
                <span class="indicator-green"></span> Online | Cloud-Sync Stable
              </div>
            </div>
          </aside>

          <!-- Main Content Workspace -->
          <main class="ehos-main">
            
            <!-- Global Top Navigation Header -->
            <header class="ehos-global-header">
              <div class="header-left-pane">
                <button class="menu-toggle-btn" id="btn-toggle-main-sidebar" title="Toggle Sidebar"><i class="lucide-menu"></i></button>
                <div class="header-title-block">
                  <h2 id="view-title-display">Executive Command Center <span class="live-dot" style="margin-left: 0.3rem;"></span></h2>
                  <p id="view-desc-display">Real-time overview of hospital operations and performance</p>
                </div>
              </div>

              <div class="header-actions-block">
                <!-- Node quality telemetry indicator -->
                <div class="status-indicator-pill" style="margin-right: 0.5rem;"><span class="indicator-green"></span> Node HSP-001 Connected</div>
                
                <div class="global-search-container">
                  <i class="lucide-search"></i>
                  <input type="text" placeholder="Search patients, staff, invoices..." class="input-search-global" id="global-header-search">
                </div>

                <!-- About EHOS Dialog button -->
                <button class="action-icon-btn" id="btn-about-ehos" title="About HaggardTech SmartCare"><i class="lucide-help-circle"></i></button>

                <button class="action-icon-btn" title="Notifications">
                  <i class="lucide-bell"></i>
                  <span class="badge-alert-count">15</span>
                </button>

                <button class="action-icon-btn" title="Messages">
                  <i class="lucide-mail"></i>
                  <span class="badge-alert-count" style="background-color: var(--accent-blue);">7</span>
                </button>

                <div class="user-profile-widget" style="cursor: pointer; display: flex; align-items: center; gap: 0.5rem; border-left: 1px solid var(--border-color); padding-left: 1rem;" title="Click to Change Portrait Photo">
                  <img src="${getUserAvatarUrl()}" alt="Avatar" class="widget-avatar">
                  <div class="widget-user-details" style="display: flex; align-items: center; gap: 0.3rem;">
                    <div>
                      <h5 style="margin: 0; font-size: 0.85rem; font-weight: 700; color: var(--text-main);">John Admin</h5>
                      <span style="font-size: 0.7rem; color: var(--text-muted);">Super Administrator</span>
                    </div>
                  </div>
                </div>

                <div class="date-time-widget">
                  <i class="lucide-calendar calendar-icon-indicator"></i>
                  <div class="date-time-text-block">
                    <span id="live-date-val">Wednesday, 29 May 2024</span>
                    <strong id="live-time-val">10:45:30 AM</strong>
                  </div>
                </div>

                <!-- Logout Button -->
                <button class="portal-btn" id="btn-portal-logout" style="padding: 0.35rem 0.8rem; font-size: 0.8rem; background: rgba(239, 83, 80, 0.1); color: #EF5350; border: none; margin-left: 0.5rem;">
                  <i class="lucide-log-out" style="font-size: 0.85rem;"></i> Logout
                </button>
              </div>
            </header>

            <!-- Active view container canvas -->
            <div id="view-content" class="view-content-wrapper"></div>
          </main>
        </div>
      </div>
      <div id="ehos-admin-modal-container" class="admin-modal-overlay hidden"></div>
    `;
  }

  // Attach Role select listener if present
  const roleSelect = root.querySelector('#app-role-select');
  if (roleSelect) {
    roleSelect.addEventListener('change', (e) => {
      switchRole(e.target.value);
    });
  }

  // Attach Sidebar Collapse Toggle
  const sidebar = root.querySelector('.ehos-sidebar');
  const toggleCollapseBtn = root.querySelector('#btn-toggle-main-sidebar');
  const brandLogoBlock = root.querySelector('#sidebar-logo-brand');

  const performSidebarCollapse = () => {
    sidebarCollapsed = !sidebarCollapsed;
    localStorage.setItem('ehos_sidebar_collapsed', sidebarCollapsed);
    if (sidebarCollapsed) {
      sidebar.classList.add('collapsed');
    } else {
      sidebar.classList.remove('collapsed');
    }
  };

  if (toggleCollapseBtn) toggleCollapseBtn.addEventListener('click', performSidebarCollapse);
  if (brandLogoBlock) brandLogoBlock.addEventListener('click', performSidebarCollapse);

  // Bind Search input keyup
  const searchBox = root.querySelector('#sidebar-search-box');
  if (searchBox) {
    searchBox.addEventListener('input', () => {
      renderSidebarMenu();
    });
  }

  // Bind Theme Switches
  const btnThemeLight = root.querySelector('#btn-theme-light');
  const btnThemeDark = root.querySelector('#btn-theme-dark');
  if (btnThemeLight && btnThemeDark) {
    btnThemeLight.addEventListener('click', () => switchTheme('light'));
    btnThemeDark.addEventListener('click', () => switchTheme('dark'));
  }

  // Bind Layout Switches
  const btnLayoutSidebar = root.querySelector('#btn-layout-sidebar');
  const btnLayoutTopbar = root.querySelector('#btn-layout-topbar');
  if (btnLayoutSidebar && btnLayoutTopbar) {
    btnLayoutSidebar.addEventListener('click', () => {
      localStorage.setItem('ehos_active_layout', 'sidebar');
      activeLayout = 'sidebar';
      initApp();
    });
    btnLayoutTopbar.addEventListener('click', () => {
      localStorage.setItem('ehos_active_layout', 'topbar');
      activeLayout = 'topbar';
      initApp();
    });
  }

  // Bind Sidebar Reset Menus (Admin only)
  const resetBtn = root.querySelector('#btn-reset-sidebar-menu');
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to restore the default enterprise sidebar navigation menus? All customization edits will be reset.')) {
        localStorage.removeItem('ehos_sidebar_structure');
        SIDEBAR_STRUCTURE = JSON.parse(JSON.stringify(DEFAULT_SIDEBAR_STRUCTURE));
        renderSidebarMenu();
        renderActiveView(false);
        alert('Sidebar navigation menus successfully restored to default!');
      }
    });
  }

  // Bind Help / About Dialog Box
  const aboutBtn = root.querySelector('#btn-about-ehos');
  if (aboutBtn) {
    aboutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openAboutDialog();
    });
  }

  // Bind Profile Photo Click Editor
  const profileWidget = root.querySelector('.user-profile-widget');
  if (profileWidget) {
    profileWidget.addEventListener('click', (e) => {
      e.preventDefault();
      openProfilePhotoEditor();
    });
  }

  // Bind Logout Event
  const logoutBtn = root.querySelector('#btn-portal-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to log out of HaggardTech SmartCare EHOS?')) {
        localStorage.removeItem('ehos_logged_in');
        isLoggedIn = false;
        initApp();
      }
    });
  }

  // Register generic record editor event listener
  window.removeEventListener('ehos_edit_record', handleRecordEditRequest);
  window.addEventListener('ehos_edit_record', handleRecordEditRequest);

  startHeaderClock();
  startDashboardAutoRefresh();

  if (activeLayout === 'topbar') {
    renderTopbarMenu();
  } else {
    renderSidebarMenu();
  }
  renderActiveView();
}

// Live clock ticking
let globalClockInterval = null;
function startHeaderClock() {
  if (globalClockInterval) clearInterval(globalClockInterval);

  const updateClock = () => {
    const timeEl = document.getElementById('live-time-val');
    const dateEl = document.getElementById('live-date-val');
    if (!timeEl || !dateEl) return;

    const now = new Date();
    const dateOptions = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' };
    const dateStr = now.toLocaleDateString('en-US', dateOptions).replace(',', '');
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    dateEl.innerText = dateStr;
    timeEl.innerText = timeStr;
  };

  updateClock();
  globalClockInterval = setInterval(updateClock, 1000);
}

let globalDashboardRefreshInterval = null;
function startDashboardAutoRefresh() {
  if (globalDashboardRefreshInterval) clearInterval(globalDashboardRefreshInterval);

  globalDashboardRefreshInterval = setInterval(() => {
    if (!isLoggedIn) {
      clearInterval(globalDashboardRefreshInterval);
      return;
    }
    if (document.activeElement && (
      document.activeElement.tagName === 'INPUT' || 
      document.activeElement.tagName === 'TEXTAREA' || 
      document.activeElement.isContentEditable
    )) {
      return;
    }
    renderActiveView(false);
  }, 4000);
}

// Switch profile role session
function switchRole(roleKey) {
  currentRole = roleKey;
  localStorage.setItem('ehos_active_role', roleKey);
  
  // Set default view for role
  if (roleKey === 'admin') {
    activeView = 'dashboard-exec';
  } else {
    const rolesConfig = getRbacRoles()[roleKey];
    const allowedParents = rolesConfig?.allowedParents || [];
    const allowedSubmenus = rolesConfig?.allowedSubmenus || null;
    
    let foundView = null;
    // Iterate through allowed parents in order, to find the first one that has an allowed submenu
    for (const parentId of allowedParents) {
      const parentMenu = SIDEBAR_STRUCTURE.find(m => m.id === parentId);
      if (parentMenu) {
        if (allowedSubmenus) {
          // Find the first submenu under this parent that is allowed
          const allowedSub = parentMenu.submenus.find(s => allowedSubmenus.includes(s.id));
          if (allowedSub) {
            foundView = allowedSub.id;
            break;
          }
        } else if (parentMenu.submenus.length > 0) {
          foundView = parentMenu.submenus[0].id;
          break;
        }
      }
    }
    activeView = foundView || 'dashboard-exec';
  }
  localStorage.setItem('ehos_active_view', activeView);

  // Redraw
  renderSidebarMenu();
  renderActiveView();
  db.log('System', 'Session Switch', `Switched active profile to ${getRbacRoles()[roleKey]?.name || roleKey}`);
}

// Toggle light/dark theme variables context
function switchTheme(theme) {
  activeTheme = theme;
  localStorage.setItem('ehos_active_theme', theme);
  const lightBtn = document.getElementById('btn-theme-light');
  const darkBtn = document.getElementById('btn-theme-dark');

  if (theme === 'dark') {
    document.body.classList.add('dark-theme');
    if (lightBtn) lightBtn.style.color = '#64748b';
    if (darkBtn) darkBtn.style.color = '#fff';
  } else {
    document.body.classList.remove('dark-theme');
    if (lightBtn) lightBtn.style.color = '#fff';
    if (darkBtn) darkBtn.style.color = '#64748b';
  }
}

// Render dynamic submenus, search filters, favorites, and recents
function renderSidebarMenu() {
  const menuContainer = document.getElementById('sidebar-menu');
  if (!menuContainer) return; 

  const query = (document.getElementById('sidebar-search-box')?.value || '').toLowerCase();
  const allowedParents = getRbacRoles()[currentRole]?.allowedParents || [];
  const allowedSubmenus = getRbacRoles()[currentRole]?.allowedSubmenus || null;

  // Retrieve Favorites list
  let favorites = JSON.parse(localStorage.getItem('ehos_favorites') || '[]');

  // Retrieve Recents list
  let recents = JSON.parse(localStorage.getItem('ehos_recents') || '[]');

  // Helper to construct submenu HTML
  const buildSubmenuListHtml = (subItems, isFavOrRecent = false, parentId = '') => {
    const filteredSubItems = subItems.filter(sub => {
      if (allowedSubmenus && !allowedSubmenus.includes(sub.id)) return false;
      return true;
    });

    return filteredSubItems.map(sub => {
      const isSubActive = sub.id === activeView;
      const isPinned = favorites.includes(sub.id);
      const pinIconClass = isPinned ? 'lucide-star pinned' : 'lucide-star';
      
      const badgeHtml = sub.badge ? `<span class="nav-badge" style="background-color: var(--status-danger); color: #fff; right: 28px;">${sub.badge}</span>` : '';
      const editIconHtml = (currentRole === 'admin' && !isFavOrRecent) ? `<i class="lucide-edit-2 edit-menu-btn" data-parent-id="${parentId}" data-child-id="${sub.id}" style="font-size: 0.65rem; margin-left: 0.35rem;" title="Rename Submenu"></i>` : '';
      
      return `
        <li style="margin-bottom: 0.15rem; position: relative;">
          <a href="#" class="submenu-link ${isSubActive ? 'active' : ''}" data-submenu-view="${sub.id}" style="display: flex; align-items: center; justify-content: space-between;">
            <span style="font-size: 0.8rem; flex-grow: 1; text-align: left; display: flex; align-items: center; gap: 0.2rem;">
              ${sub.name} ${editIconHtml}
            </span>
            ${badgeHtml}
            ${!isFavOrRecent ? `<i class="${pinIconClass} fav-pin-btn" data-fav-id="${sub.id}" style="font-size: 0.75rem;"></i>` : ''}
          </a>
        </li>
      `;
    }).join('');
  };

  // Render Favorites Section
  const favSection = document.getElementById('favorites-nav-section');
  const favList = document.getElementById('favorites-menu-list');
  if (favSection && favList) {
    const favSubItems = [];
    SIDEBAR_STRUCTURE.forEach(p => {
      p.submenus.forEach(s => {
        if (favorites.includes(s.id) && allowedParents.includes(p.id)) {
          if (!allowedSubmenus || allowedSubmenus.includes(s.id)) {
            favSubItems.push(s);
          }
        }
      });
    });

    if (favSubItems.length > 0 && !sidebarCollapsed) {
      favSection.classList.remove('hidden');
      favList.innerHTML = buildSubmenuListHtml(favSubItems, true);
    } else {
      favSection.classList.add('hidden');
      favList.innerHTML = '';
    }
  }

  // Render Recents Section
  const recSection = document.getElementById('recents-nav-section');
  const recList = document.getElementById('recents-menu-list');
  if (recSection && recList) {
    const recSubItems = [];
    recents.forEach(recentId => {
      SIDEBAR_STRUCTURE.forEach(p => {
        p.submenus.forEach(s => {
          if (s.id === recentId && allowedParents.includes(p.id) && !favorites.includes(recentId)) {
            if (!allowedSubmenus || allowedSubmenus.includes(recentId)) {
              recSubItems.push(s);
            }
          }
        });
      });
    });

    if (recSubItems.length > 0 && !sidebarCollapsed) {
      recSection.classList.remove('hidden');
      recList.innerHTML = buildSubmenuListHtml(recSubItems.slice(0, 5), true);
    } else {
      recSection.classList.add('hidden');
      recList.innerHTML = '';
    }
  }

  // Render Main Sidebar Navigation Items
  let html = '';
  SIDEBAR_STRUCTURE.forEach(parent => {
    // Role-based visibility check
    if (!allowedParents.includes(parent.id)) return;

    // Filter children by allowedSubmenus first
    const displayChildren = query ? parent.submenus.filter(sub => sub.name.toLowerCase().includes(query)) : parent.submenus;
    
    const visibleChildren = displayChildren.filter(sub => {
      if (allowedSubmenus && !allowedSubmenus.includes(sub.id)) return false;
      return true;
    });

    // If no children are allowed for this parent, hide the parent category completely
    if (visibleChildren.length === 0) return;

    // Search query matching check (parent matches or any child matches)
    const matchesParent = parent.name.toLowerCase().includes(query);
    if (query && !matchesParent && visibleChildren.length === 0) return;

    const isExpanded = visibleChildren.some(s => s.id === activeView) || query !== '';
    const chevronIcon = isExpanded ? 'lucide-chevron-down' : 'lucide-chevron-right';

    const editParentIconHtml = (currentRole === 'admin') ? `<i class="lucide-edit-2 edit-menu-btn" data-parent-id="${parent.id}" style="font-size: 0.7rem; margin-left: 0.35rem;" title="Rename Main Menu"></i>` : '';

    html += `
      <li class="nav-item-group" style="margin-bottom: 0.4rem;">
        <a href="#" class="nav-link nav-link-collapse ${isExpanded ? 'expanded' : ''}" data-parent-id="${parent.id}" style="display: flex; align-items: center; justify-content: space-between;">
          <div class="nav-link-left-content" style="display: flex; align-items: center; gap: 0.8rem; flex-grow: 1;">
            <i class="${parent.icon}"></i>
            <span style="font-size: 0.85rem; font-weight: 600; display: flex; align-items: center; gap: 0.3rem;">
              ${parent.name} ${editParentIconHtml}
            </span>
          </div>
          <i class="${chevronIcon} nav-chevron"></i>
        </a>
        <ul class="submenu ${isExpanded ? 'expanded' : ''}" style="max-height: ${isExpanded ? '500px' : '0px'}; transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1); overflow: hidden;">
          ${buildSubmenuListHtml(visibleChildren, false, parent.id)}
        </ul>
      </li>
    `;
  });

  menuContainer.innerHTML = html;

  // Re-run Lucide Icons to replace inline icon tags
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Attach Submenu Navigation clicks
  const allSubmenuLinks = document.querySelectorAll('.submenu-link');
  allSubmenuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.target.classList.contains('fav-pin-btn') || e.target.classList.contains('edit-menu-btn')) return;
      e.preventDefault();
      const targetView = link.getAttribute('data-submenu-view');
      activeView = targetView;
      localStorage.setItem('ehos_active_view', targetView);

      // Track recent visit
      trackRecentVisit(targetView);

      renderSidebarMenu();
      renderActiveView();
    });
  });

  // Attach parent menu collapse triggers
  const parentLinks = document.querySelectorAll('.nav-link-collapse');
  parentLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.target.classList.contains('edit-menu-btn')) return;
      e.preventDefault();
      const sub = link.nextElementSibling;
      const chevron = link.querySelector('.nav-chevron');
      const isCurrentlyExpanded = sub.classList.contains('expanded');

      if (isCurrentlyExpanded) {
        sub.classList.remove('expanded');
        sub.style.maxHeight = '0px';
        link.classList.remove('expanded');
        if (chevron) {
          chevron.className = 'lucide-chevron-right nav-chevron';
        }
      } else {
        sub.classList.add('expanded');
        sub.style.maxHeight = '500px';
        link.classList.add('expanded');
        if (chevron) {
          chevron.className = 'lucide-chevron-down nav-chevron';
        }
      }
      if (window.lucide) window.lucide.createIcons();
    });
  });

  // Attach Favorites Pin Clicks
  const pinBtns = document.querySelectorAll('.fav-pin-btn');
  pinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const viewId = btn.getAttribute('data-fav-id');
      toggleFavorite(viewId);
    });
  });

  // Attach edit menu pencil clicks (Admin only)
  const editMenuBtns = document.querySelectorAll('.edit-menu-btn');
  editMenuBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const parentId = btn.getAttribute('data-parent-id');
      const childId = btn.getAttribute('data-child-id');
      openMenuEditor(parentId, childId);
    });
  });
}

// Render horizontal top navigation menus for Topbar Layout mode
export function renderTopbarMenu() {
  const menuContainer = document.getElementById('topbar-menu-list');
  if (!menuContainer) return;

  const allowedParents = getRbacRoles()[currentRole]?.allowedParents || [];
  const allowedSubmenus = getRbacRoles()[currentRole]?.allowedSubmenus || null;

  let html = '';
  SIDEBAR_STRUCTURE.forEach(parent => {
    if (!allowedParents.includes(parent.id)) return;

    // Filter children by allowedSubmenus
    const visibleChildren = parent.submenus.filter(sub => {
      if (allowedSubmenus && !allowedSubmenus.includes(sub.id)) return false;
      return true;
    });

    if (visibleChildren.length === 0) return;

    const isExpanded = visibleChildren.some(s => s.id === activeView);

    html += `
      <li class="topbar-nav-item">
        <a href="#" class="topbar-nav-link ${isExpanded ? 'active' : ''}">
          <i class="${parent.icon}"></i>
          <span>${parent.name}</span>
          <i class="lucide-chevron-down topbar-chevron" style="font-size:0.7rem; margin-left:0.2rem;"></i>
        </a>
        <ul class="topbar-dropdown-menu">
          ${visibleChildren.map(sub => {
            const isSubActive = sub.id === activeView;
            return `
              <li>
                <a href="#" class="topbar-submenu-link ${isSubActive ? 'active' : ''}" data-submenu-view="${sub.id}">
                  ${sub.name}
                </a>
              </li>
            `;
          }).join('')}
        </ul>
      </li>
    `;
  });

  menuContainer.innerHTML = html;

  // Attach clicks to topbar submenu links
  const allTopbarSubmenuLinks = document.querySelectorAll('.topbar-submenu-link');
  allTopbarSubmenuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = link.getAttribute('data-submenu-view');
      activeView = targetView;
      localStorage.setItem('ehos_active_view', targetView);
      trackRecentVisit(targetView);
      renderTopbarMenu();
      renderActiveView();
    });
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Add/remove items from favorites list
function toggleFavorite(viewId) {
  let favorites = JSON.parse(localStorage.getItem('ehos_favorites') || '[]');
  const index = favorites.indexOf(viewId);
  if (index !== -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(viewId);
  }
  localStorage.setItem('ehos_favorites', JSON.stringify(favorites));
  renderSidebarMenu();
}

// Track recently clicked submenu views
function trackRecentVisit(viewId) {
  let recents = JSON.parse(localStorage.getItem('ehos_recents') || '[]');
  const index = recents.indexOf(viewId);
  if (index !== -1) {
    recents.splice(index, 1);
  }
  recents.unshift(viewId);
  localStorage.setItem('ehos_recents', JSON.stringify(recents.slice(0, 8)));
}

// Active module routing and view renderer
function renderActiveView(animate = true) {
  const viewContainer = document.getElementById('view-content');
  if (!viewContainer) return;

  if (animate) viewContainer.className = 'view-content-wrapper view-transition-enter';

  const titleEl = document.getElementById('view-title-display');
  const descEl = document.getElementById('view-desc-display');

  // Find submenu details
  let subName = 'Dashboard';
  let parentName = 'Executive View';
  SIDEBAR_STRUCTURE.forEach(p => {
    p.submenus.forEach(s => {
      if (s.id === activeView) {
        subName = s.name;
        parentName = p.name;
      }
    });
  });

  if (titleEl && descEl) {
    titleEl.innerHTML = `${subName} <span class="live-dot" style="margin-left: 0.3rem;"></span>`;
    descEl.innerText = `${parentName} Module Workspace View`;
  }

  // --- RBAC ACCESS GUARD ---
  // Find which sidebar parent this view belongs to
  let viewParentId = null;
  SIDEBAR_STRUCTURE.forEach(p => {
    p.submenus.forEach(s => {
      if (s.id === activeView) viewParentId = p.id;
    });
  });

  const allowedParents = getRbacRoles()[currentRole]?.allowedParents || [];
  const allowedSubmenus = getRbacRoles()[currentRole]?.allowedSubmenus || null;
  const isSuperAdmin = (currentRole === 'admin');
  
  let isAccessGranted = isSuperAdmin || !viewParentId || allowedParents.includes(viewParentId);
  if (isAccessGranted && allowedSubmenus && !isSuperAdmin) {
    isAccessGranted = allowedSubmenus.includes(activeView);
  }

  if (!isAccessGranted) {
    // Log the unauthorized access attempt
    db.log(currentRole, 'RBAC Access Denied (403)', `Blocked access to: ${activeView} (module: ${viewParentId})`);
    viewContainer.innerHTML = `
      <div class="animate-fade-in" style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:60vh; text-align:center; padding:2rem;">
        <div style="font-size:4rem; font-weight:900; background:linear-gradient(135deg,#EF5350,#FF7043); -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:0.5rem;">403</div>
        <h2 style="font-size:1.4rem; font-weight:700; color:var(--text-main); margin-bottom:0.5rem;"><i class="lucide-shield-x" style="color:#EF5350;"></i> Access Denied</h2>
        <p style="color:var(--text-muted); font-size:0.9rem; max-width:420px; line-height:1.6; margin-bottom:1.5rem;">Your role <strong style="color:#EF5350;">${getRbacRoles()[currentRole]?.name || currentRole}</strong> does not have permission to access the <strong style="color:var(--brand-blue);">${subName}</strong> module.</p>
        <div style="background:rgba(239,83,80,0.07); border:1px solid rgba(239,83,80,0.2); border-radius:8px; padding:1rem 1.5rem; margin-bottom:1.5rem; font-size:0.8rem; color:var(--text-muted); text-align:left; max-width:400px;">
          <p style="margin:0 0 0.4rem;"><i class="lucide-lock" style="color:#EF5350;"></i> <strong>Security Policy:</strong> RBAC Violation Logged</p>
          <p style="margin:0 0 0.2rem;">• Requested Module: <code style="color:#94a3b8;">${viewParentId || activeView}</code></p>
          <p style="margin:0 0 0.2rem;">• Your Role: <code style="color:#94a3b8;">${currentRole}</code></p>
          <p style="margin:0;">• Timestamp: <code style="color:#94a3b8;">${new Date().toLocaleString()}</code></p>
        </div>
        <p style="font-size:0.75rem; color:#64748b;">This unauthorized access attempt has been recorded in the Audit Log. Contact your System Administrator if you believe this is an error.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  // --- ROUTING ENGINE ---

  if (activeView.startsWith('dashboard')) {
    if (activeView === 'dashboard-exec' || activeView === 'dashboard-command') {
      renderAdmin(viewContainer, 'admin');
    } else if (activeView === 'dashboard-stats') {
      renderAdmin(viewContainer, 'admin-charts');
    } else if (activeView === 'dashboard-ai') {
      renderAdmin(viewContainer, 'admin-ai');
    } else if (activeView === 'dashboard-notifications') {
      renderAdmin(viewContainer, 'admin-notifications');
    } else if (
      activeView === 'dashboard-hospital-admin' ||
      activeView === 'dashboard-doctor' ||
      activeView === 'dashboard-nurse' ||
      activeView === 'dashboard-lab' ||
      activeView === 'dashboard-pharma' ||
      activeView === 'dashboard-radiology' ||
      activeView === 'dashboard-cashier' ||
      activeView === 'dashboard-accountant' ||
      activeView === 'dashboard-hr' ||
      activeView === 'dashboard-inventory' ||
      activeView === 'dashboard-procurement' ||
      activeView === 'dashboard-ambulance' ||
      activeView === 'dashboard-patient' ||
      activeView === 'dashboard-sysadmin'
    ) {
      renderRoleDashboard(viewContainer, activeView);
    } else {
      renderAdmin(viewContainer, 'admin');
    }
  }
  
  // 2. Patient Registry sub-views
  else if (activeView === 'patients-register') {
    renderReception(viewContainer);
  } else if (activeView === 'patients-directory' || activeView === 'patients-search') {
    renderReception(viewContainer);
  }

  // 3. EMR Consultation sub-views
  else if (activeView.startsWith('emr')) {
    renderDoctor(viewContainer);
  }

  // 4. OPD Outpatient Clinic
  else if (activeView.startsWith('opd')) {
    if (activeView === 'opd-appointments') {
      renderActiveReceptionView(viewContainer, 'appointments');
    } else {
      renderReception(viewContainer);
    }
  }

  // 5. Inpatient Clinic
  else if (activeView.startsWith('ipd')) {
    renderReception(viewContainer);
  }

  // 6. Emergency Queue
  else if (activeView.startsWith('emergency')) {
    if (activeView === 'emergency-ambulance-arrival') {
      renderAmbulance(viewContainer);
    } else {
      renderReception(viewContainer);
    }
  }

  // 7. LIS Laboratory sub-views
  else if (activeView.startsWith('lis')) {
    if (activeView === 'lis-equipment-status' || activeView === 'lis-maintenance') {
      renderAssets(viewContainer);
    } else {
      renderLaboratory(viewContainer);
    }
  }

  // 8. Radiology Imaging sub-views
  else if (activeView.startsWith('radiology')) {
    renderLaboratory(viewContainer);
  }

  // 9. Pharmacy & Medication
  else if (activeView.startsWith('pharmacy')) {
    if (activeView === 'pharmacy-po') {
      renderProcurement(viewContainer);
    } else {
      renderPharmacy(viewContainer);
    }
  }

  // 10. Billing Finance sub-views
  else if (activeView.startsWith('billing')) {
    renderBilling(viewContainer);
  }

  // 11. HR / Attendance / GPS sub-views
  else if (activeView.startsWith('hr')) {
    if (activeView === 'hr-attendance' || activeView === 'hr-gps-attendance' || activeView === 'hr-face-recognition') {
      renderAdmin(viewContainer, 'admin-attendance');
    } else {
      renderHR(viewContainer);
    }
  }

  // 11.5 DMS sub-views
  else if (activeView.startsWith('dms')) {
    renderDMS(viewContainer);
  }

  // 12. Procurement
  else if (activeView.startsWith('procurement')) {
    renderProcurement(viewContainer);
  }

  // 13. Assets & Inventory
  else if (activeView.startsWith('inventory')) {
    if (activeView === 'inventory-assets' || activeView === 'inventory-equipment' || activeView === 'inventory-maintenance') {
      renderAssets(viewContainer);
    } else {
      renderPharmacy(viewContainer);
    }
  }

  // 14. Ambulance Fleet Tracker
  else if (activeView.startsWith('ambulances')) {
    if (activeView === 'ambulances-gps') {
      renderAdmin(viewContainer, 'admin-map');
    } else {
      renderAmbulance(viewContainer);
    }
  }

  // 15. Reports Center
  else if (activeView.startsWith('reports')) {
    renderAdmin(viewContainer, 'admin-reports');
  }

  // 16. Security & Audit Trail
  else if (activeView.startsWith('security')) {
    if (activeView === 'security-audit') {
      renderAdmin(viewContainer, 'admin-system');
    } else {
      renderAdmin(viewContainer, 'admin-users');
    }
  }

  // 17. System Config Settings
  else if (activeView.startsWith('sysadmin')) {
    if (activeView === 'sysadmin-users' || activeView === 'sysadmin-roles') {
      renderAdmin(viewContainer, 'admin-users');
    } else if (activeView === 'sysadmin-permissions') {
      renderAdmin(viewContainer, 'admin-permissions');
    } else {
      renderAdmin(viewContainer, 'admin-system');
    }
  }

  // 18. AI dashboard triggers
  else if (activeView.startsWith('ai')) {
    renderAdmin(viewContainer, 'admin-ai');
  }

  // Fallback default: Render generic beautiful workspace view
  else {
    renderGenericDashboard(viewContainer, activeView, subName);
  }

  // Run Lucide replacement on page load
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Helper to render active view context in reception.js
function renderActiveReceptionView(container, subview) {
  renderReception(container);
  window.dispatchEvent(new CustomEvent('ehos_state_change_reception_view', { detail: { view: subview } }));
}

// High-fidelity generic dashboard template for unimplemented submenus
function renderGenericDashboard(container, viewId, viewName) {
  container.innerHTML = `
    <div class="generic-workspace animate-fade-in" style="font-size: 0.85rem;">
      
      <!-- Feature Header banner -->
      <div class="glass-card" style="margin-bottom: 1.5rem; background: linear-gradient(135deg, rgba(13,72,117,0.06), rgba(9,130,62,0.04));">
        <div class="card-header">
          <h3><i class="lucide-activity"></i> ${viewName} Management Console</h3>
          <span class="badge badge-ai"><i class="lucide-cpu"></i> Enterprise Telemetry</span>
        </div>
        <p class="card-desc">Advanced cloud-integrated hospital operations workbench. Real-time metrics streaming verified via secure local node cache.</p>
      </div>

      <!-- Summary Metrics Cards -->
      <div class="metrics-row" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem;">
          <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Active Streams</span>
          <strong style="font-size: 1.3rem; color: var(--brand-blue); display: block; margin-top: 0.2rem;">4 Nodes Online</strong>
        </div>
        <div class="balance-card-sub" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem;">
          <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Processing Latency</span>
          <strong style="font-size: 1.3rem; color: var(--brand-green); display: block; margin-top: 0.2rem;">0.04 ms</strong>
        </div>
        <div class="balance-card-sub" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem;">
          <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Data Sync Status</span>
          <strong style="font-size: 1.3rem; color: var(--status-normal); display: block; margin-top: 0.2rem;">100% Stable</strong>
        </div>
        <div class="balance-card-sub" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem;">
          <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Compliance Audit</span>
          <strong style="font-size: 1.3rem; color: var(--accent-indigo); display: block; margin-top: 0.2rem;">Passed (UNBS)</strong>
        </div>
      </div>

      <div class="generic-details-grid" style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;">
        <!-- SVGA telemetry simulation line chart -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-trending-up"></i> Live Telemetry Signal velocity</h3>
            <span class="badge badge-outline">24hr Trend</span>
          </div>
          
          <div class="chart-box mt-3" style="background: rgba(3,10,21,0.3); border: 1px solid var(--border-color); border-radius: 8px; height: 180px; display: flex; align-items: center; justify-content: center;">
            <svg viewBox="0 0 300 80" style="width: 100%; height: 100%;">
              <path d="M 10 70 L 50 45 L 90 60 L 130 30 L 170 40 L 210 20 L 250 35 L 290 10" fill="none" stroke="var(--brand-green)" stroke-width="2" class="ping-pulse" style="animation-duration: 4s;" />
              <path d="M 10 70 L 50 45 L 90 60 L 130 30 L 170 40 L 210 20 L 250 35 L 290 10 L 290 80 L 10 80 Z" fill="rgba(9, 130, 62, 0.05)" />
              <line x1="10" y1="70" x2="290" y2="70" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3" />
              <line x1="10" y1="40" x2="290" y2="40" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3" />
            </svg>
          </div>
        </div>

        <!-- Recent Audit Trail list -->
        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-history"></i> Activity Timeline</h3>
          </div>
          <div class="timeline-list mt-3" style="display:flex; flex-direction:column; gap: 0.8rem;">
            <div style="display: flex; gap: 0.6rem; border-left: 2px solid var(--border-color); padding-left: 0.6rem; position: relative;">
              <span class="indicator-green" style="position: absolute; left: -5px; top: 3px;"></span>
              <div>
                <strong style="display:block; font-size:0.75rem;">Security Token Audited</strong>
                <span style="font-size:0.7rem; color:var(--text-muted);">Console node check completed.</span>
              </div>
            </div>
            <div style="display: flex; gap: 0.6rem; border-left: 2px solid var(--border-color); padding-left: 0.6rem; position: relative;">
              <span class="indicator-green" style="position: absolute; left: -5px; top: 3px;"></span>
              <div>
                <strong style="display:block; font-size:0.75rem;">Database replica syncing</strong>
                <span style="font-size:0.7rem; color:var(--text-muted);">Refreshed data registers.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  `;
}

// Initial boot logic verification
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    initApp();
  });
} else {
  initApp();
}

// Admin Menu Editor Modal Dialog
function openMenuEditor(parentId, childId) {
  const modal = document.getElementById('ehos-admin-modal-container');
  if (!modal) return;

  const parentMenu = SIDEBAR_STRUCTURE.find(m => m.id === parentId);
  if (!parentMenu) return;

  let title = '';
  let currentVal = '';
  let onSave = null;

  if (childId) {
    const childMenu = parentMenu.submenus.find(s => s.id === childId);
    if (!childMenu) return;
    title = `Edit Submenu: ${childMenu.name}`;
    currentVal = childMenu.name;
    onSave = (newVal) => {
      childMenu.name = newVal;
    };
  } else {
    title = `Edit Main Menu: ${parentMenu.name}`;
    currentVal = parentMenu.name;
    onSave = (newVal) => {
      parentMenu.name = newVal;
    };
  }

  modal.innerHTML = `
    <div class="admin-modal-card">
      <div class="admin-modal-header">
        <h3><i class="lucide-settings"></i> ${title}</h3>
        <button class="admin-modal-close-btn" id="btn-close-admin-modal"><i class="lucide-x"></i></button>
      </div>
      <div class="admin-modal-body">
        <div class="form-group">
          <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Display Name *</label>
          <input type="text" id="admin-menu-edit-input" value="${currentVal}" class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
        </div>
      </div>
      <div class="admin-modal-footer">
        <button class="btn btn-outline" id="btn-cancel-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Cancel</button>
        <button class="btn btn-primary" id="btn-save-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Save Changes</button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  const close = () => modal.classList.add('hidden');

  modal.querySelector('#btn-close-admin-modal').addEventListener('click', close);
  modal.querySelector('#btn-cancel-admin-modal').addEventListener('click', close);
  modal.querySelector('#btn-save-admin-modal').addEventListener('click', () => {
    const newVal = modal.querySelector('#admin-menu-edit-input').value.trim();
    if (!newVal) {
      alert('Display name cannot be empty!');
      return;
    }
    onSave(newVal);
    localStorage.setItem('ehos_sidebar_structure', JSON.stringify(SIDEBAR_STRUCTURE));
    close();
    renderSidebarMenu();
    renderActiveView(false);
  });
}

// Admin Generic Record Editor Modal Dialog
function handleRecordEditRequest(e) {
  const { entity, id, fields, onSave } = e.detail;
  openRecordEditor(entity, id, fields, onSave);
}

function openRecordEditor(entity, id, fields, onSave) {
  const modal = document.getElementById('ehos-admin-modal-container');
  if (!modal) return;

  const fieldsHtml = fields.map(f => {
    if (f.type === 'select') {
      return `
        <div class="form-group" style="margin-bottom: 0.8rem;">
          <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">${f.label}</label>
          <select id="edit-field-${f.name}" class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
            ${f.options.map(opt => `<option value="${opt}" ${opt === f.value ? 'selected' : ''}>${opt}</option>`).join('')}
          </select>
        </div>
      `;
    } else if (f.type === 'image') {
      return `
        <div class="form-group" style="margin-bottom: 0.8rem;">
          <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; display: block; margin-bottom: 0.3rem;">${f.label}</label>
          <div style="display: flex; align-items: center; gap: 0.8rem;">
            <img id="edit-preview-${f.name}" src="${f.value}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--border-color);">
            <input type="text" id="edit-field-${f.name}" value="${f.value}" class="form-control" style="flex-grow: 1; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px;" placeholder="Image URL">
            <button type="button" class="btn btn-outline" id="btn-change-photo-${f.name}" style="padding: 0.4rem 0.6rem; font-size: 0.7rem;">Randomize</button>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="form-group" style="margin-bottom: 0.8rem;">
          <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">${f.label}</label>
          <input type="${f.type}" id="edit-field-${f.name}" value="${f.value}" class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
        </div>
      `;
    }
  }).join('');

  modal.innerHTML = `
    <div class="admin-modal-card">
      <div class="admin-modal-header">
        <h3><i class="lucide-edit-3"></i> Edit ${entity}: ${id}</h3>
        <button class="admin-modal-close-btn" id="btn-close-admin-modal"><i class="lucide-x"></i></button>
      </div>
      <div class="admin-modal-body">
        ${fieldsHtml}
      </div>
      <div class="admin-modal-footer">
        <button class="btn btn-outline" id="btn-cancel-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Cancel</button>
        <button class="btn btn-primary" id="btn-save-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Save Changes</button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  const close = () => modal.classList.add('hidden');

  modal.querySelector('#btn-close-admin-modal').addEventListener('click', close);
  modal.querySelector('#btn-cancel-admin-modal').addEventListener('click', close);

  // Wire photo randomizers
  fields.forEach(f => {
    if (f.type === 'image') {
      const randBtn = modal.querySelector(`#btn-change-photo-${f.name}`);
      const previewImg = modal.querySelector(`#edit-preview-${f.name}`);
      const urlInput = modal.querySelector(`#edit-field-${f.name}`);

      if (randBtn && previewImg && urlInput) {
        randBtn.addEventListener('click', () => {
          const gender = Math.random() > 0.5 ? 'men' : 'women';
          const randomNum = Math.floor(Math.random() * 99);
          const newUrl = `https://randomuser.me/api/portraits/${gender}/${randomNum}.jpg`;
          urlInput.value = newUrl;
          previewImg.src = newUrl;
        });

        urlInput.addEventListener('input', () => {
          previewImg.src = urlInput.value.trim() || 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=100';
        });
      }
    }
  });

  modal.querySelector('#btn-save-admin-modal').addEventListener('click', () => {
    const updatedValues = {};
    fields.forEach(f => {
      const inputEl = modal.querySelector(`#edit-field-${f.name}`);
      if (inputEl) {
        updatedValues[f.name] = inputEl.value;
      }
    });

    onSave(updatedValues);
    close();
    window.dispatchEvent(new CustomEvent('ehos_state_change'));
  });
}

//// Help / About SmartCare Dialog Panel
function openAboutDialog() {
  const modal = document.getElementById('ehos-admin-modal-container');
  if (!modal) return;

  modal.innerHTML = `
    <div class="admin-modal-card animate-slide-up" style="text-align: left; width: 600px; padding: 2rem; max-height: 85vh; overflow-y: auto;">
      <div class="admin-modal-header" style="border-bottom: 1px solid var(--border-color); margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.5rem;">
        <h3 style="font-family: 'Space Grotesk', sans-serif; font-size: 1.2rem; font-weight: 700; color: var(--text-main); margin: 0;"><i class="lucide-help-circle"></i> Help & Operating Documentation</h3>
        <button class="admin-modal-close-btn" id="btn-close-admin-modal"><i class="lucide-x"></i></button>
      </div>

      <!-- Tab Selection Headers -->
      <div style="display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.8rem; margin-bottom: 1.2rem;">
        <button class="btn btn-xs btn-primary" id="tab-btn-about" style="padding: 0.25rem 0.6rem;">About & System Settings</button>
        <button class="btn btn-xs btn-outline" id="tab-btn-guide" style="padding: 0.25rem 0.6rem;">Step-by-Step Operating Guide</button>
        <button class="btn btn-xs btn-outline" id="tab-btn-legal" style="padding: 0.25rem 0.6rem;">Enterprise Legal & SLAs</button>
      </div>

      <div class="admin-modal-body">
        
        <!-- Tab Content 1: System Specs and shortcuts -->
        <div id="tab-content-about" style="display: block;">
          <div style="text-align: center; margin-bottom: 1.2rem;">
            <div style="width: 64px; height: 64px; border-radius: 50%; background: #ffffff; padding: 4px; display: inline-flex; align-items: center; justify-content: center; border: 1.5px solid var(--border-color); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); margin-bottom: 0.3rem;">
              <img src="${getLogoUrl()}" alt="SmartCare Logo" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
            </div>
            <div>
              <button class="btn btn-xs btn-outline" id="btn-change-app-logo" style="margin-top: 0.2rem; padding: 0.2rem 0.5rem; font-size: 0.65rem; border-color: rgba(255,255,255,0.15);"><i class="lucide-image"></i> Change Logo</button>
            </div>
            
            <h3 style="font-family: 'Space Grotesk', sans-serif; font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin: 0.4rem 0 0.1rem;">SmartCare EHOS</h3>
            <p style="font-size: 0.7rem; color: #00A86B; text-transform: uppercase; font-weight: 700; letter-spacing: 1px; margin-bottom: 1rem;">Enterprise Hospital Operating System</p>
          </div>

          <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.8rem; font-size: 0.75rem; margin-bottom: 1.2rem;">
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border-color); padding-bottom: 0.4rem; margin-bottom: 0.4rem;">
              <span style="color: var(--text-muted);">Product Version</span>
              <strong style="color: var(--text-main);">v4.2.1-stable</strong>
            </div>
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border-color); padding-bottom: 0.4rem; margin-bottom: 0.4rem;">
              <span style="color: var(--text-muted);">Node License</span>
              <strong style="color: var(--brand-blue);">Enterprise National Node</strong>
            </div>
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border-color); padding-bottom: 0.4rem; margin-bottom: 0.4rem;">
              <span style="color: var(--text-muted);">Connection Hub</span>
              <strong style="color: var(--brand-green);">Kampala HQ Node HSP-001</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Support Hotline</span>
              <strong style="color: var(--text-main);">+256 788 457 035</strong>
            </div>
          </div>

          <div style="background: rgba(0, 168, 107, 0.05); border: 1px solid rgba(0, 168, 107, 0.15); border-radius: 6px; padding: 0.6rem; font-size: 0.7rem; color: var(--brand-green); line-height: 1.4;">
            <i class="lucide-keyboard" style="vertical-align: middle; margin-right: 0.3rem;"></i> <strong>Keyboard Shortcuts (Alt + Key):</strong>
            <ul style="margin: 0.3rem 0 0 1.2rem; padding: 0;">
              <li><code>Alt + S</code> Focus Search box everywhere</li>
              <li><code>Alt + T</code> Toggle Dark/Light Theme</li>
              <li><code>Alt + C</code> Toggle Sidebar Collapse</li>
              <li><code>Alt + A</code> Open this About Dialog</li>
              <li><code>Alt + L</code> Logout of active session</li>
            </ul>
          </div>
        </div>

        <!-- Tab Content 2: Step-by-Step Operating Guide -->
        <div id="tab-content-guide" style="display: none; font-size: 0.78rem; line-height: 1.45; color: var(--text-muted);">
          <h4 style="color: #fff; margin-bottom: 0.6rem;"><i class="lucide-check-square"></i> Clinical & Administrative Workflow Sequencer</h4>
          
          <div style="display: flex; flex-direction: column; gap: 1rem; max-height: 300px; overflow-y: auto; padding-right: 0.5rem;">
            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">1. Patient Registration & Triage Vitals</strong>
              <p style="margin: 0.15rem 0 0;">Navigate to <strong>Patients Registry</strong> and register demographic data. In the <strong>Triage Queue</strong>, click <strong>Vitals</strong> to log BP, heart rate, and temperature. Assign the patient to an outpatient consultation room or inpatient bed.</p>
            </div>
            
            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">2. Clinical Consultations & Orders</strong>
              <p style="margin: 0.15rem 0 0;">Clinicians check patient profiles under <strong>EMR</strong> or <strong>Doctor Console</strong>, enter clinical notes, order laboratory tests, and prescribe medications.</p>
            </div>
            
            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">3. Billing ledgers & invoices</strong>
              <p style="margin: 0.15rem 0 0;">Go to <strong>Billing & Finance</strong>. Select the patient file and pay the invoice. Paid status triggers release queues in the laboratory and pharmacy modules automatically.</p>
            </div>
            
            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">4. Pathology Diagnostics (LIS)</strong>
              <p style="margin: 0.15rem 0 0;">In the <strong>Laboratory (LIS)</strong>, open paid patient records, upload laboratory test readings, and compile diagnostics report files.</p>
            </div>
            
            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">5. Pharmacy Dispensing & Batch Tracking</strong>
              <p style="margin: 0.15rem 0 0;">Under <strong>Pharmacy</strong>, select the paid prescription and dispense drugs. Check indicators showing expiration countdown safety values.</p>
            </div>

            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">6. Biometric Geofence Attendance check</strong>
              <p style="margin: 0.15rem 0 0;">In **HR** $\rightarrow$ **Attendance**, select your employee ID, verify satellite coordinate positions within the 100m geofence range, and perform a Face ID scanner matching checkout to log clock-in entries.</p>
            </div>

            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.8rem;">7. Procurement & Corporate Payroll payouts</strong>
              <p style="margin: 0.15rem 0 0;">Procure stock restocks from supplier directories, and bulk-disburse monthly employee pay files to automatically debit the corporate general ledger.</p>
            </div>
          </div>
        </div>

        <!-- Tab Content 3: Enterprise Legal Agreements -->
        <div id="tab-content-legal" style="display: none; font-size: 0.78rem; line-height: 1.45; color: var(--text-muted);">
          <h4 style="color: #fff; margin-bottom: 0.6rem;"><i class="lucide-scale"></i> Compliance & Service Agreements</h4>
          
          <div style="display: flex; flex-direction: column; gap: 1rem; max-height: 280px; overflow-y: auto; padding-right: 0.5rem; border: 1px solid var(--border-color); padding: 0.8rem; border-radius: 6px; background: rgba(0,0,0,0.2);">
            <div>
              <strong style="color: var(--brand-blue); display: block; font-size: 0.85rem; margin-bottom: 0.3rem;">1. TERMS & CONDITIONS OF USE</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted);">
                By installing or accessing SmartCare EHOS, you agree to these Terms. Licensed to <strong>Kampala Metropolitan Hospital</strong>. Reverse engineering, redistribution, or unauthorized branding removal is strictly prohibited under intellectual property laws of Uganda.
              </span>
            </div>
            
            <div style="border-top: 1px solid var(--border-color); padding-top: 0.6rem;">
              <strong style="color: var(--brand-blue); display: block; font-size: 0.85rem; margin-bottom: 0.3rem;">2. PRIVACY POLICY & COMPLIANCE</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted);">
                All patient demographics, laboratory investigations, pharmacy prescriptions, and staff attendance logs are fully encrypted using TLS 1.3 in-transit and AES-256 at-rest. Biometric Face ID features store mathematical check-in hashes locally on secured devices.
              </span>
            </div>

            <div style="border-top: 1px solid var(--border-color); padding-top: 0.6rem;">
              <strong style="color: var(--brand-blue); display: block; font-size: 0.85rem; margin-bottom: 0.3rem;">3. END USER LICENSE AGREEMENT (EULA)</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted);">
                Granted to HaggardTech SmartCare active nodes. Key validators verify hardware registration codes. Cloning, seats tampering, or license key bypassing will immediately terminate subscription license rights.
              </span>
            </div>

            <div style="border-top: 1px solid var(--border-color); padding-top: 0.6rem;">
              <strong style="color: var(--brand-blue); display: block; font-size: 0.85rem; margin-bottom: 0.3rem;">4. SERVICE LEVEL AGREEMENT (SLA)</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted);">
                HaggardTech commits to a 99.9% uptime metric. Critical tickets (Severity 1) receive emergency support responses within 1 hour and on-site deployment resolutions within 4 hours. Maintenance updates run during low-traffic off-hours.
              </span>
            </div>
          </div>
          <div style="margin-top: 0.8rem; display: flex; justify-content: flex-end;">
            <button class="btn btn-xs btn-primary" id="btn-export-legal-pack" style="padding: 0.2rem 0.5rem;"><i class="lucide-download"></i> Export Legal Agreement Pack</button>
          </div>
        </div>

      </div>
      <div style="font-size: 0.65rem; color: var(--text-muted); text-align: center; border-top: 1px solid var(--border-color); padding-top: 0.8rem; margin-top: 1.2rem;">
        <p>© 2026 HaggardTech Ltd. All Rights Reserved. | <a href="http://www.haggardtech.com" target="_blank" style="color: var(--text-muted); text-decoration: underline;">www.haggardtech.com</a></p>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  const close = () => modal.classList.add('hidden');

  modal.querySelector('#btn-close-admin-modal').addEventListener('click', close);
  
  // Bind Tab switching logic
  const tabBtnAbout = modal.querySelector('#tab-btn-about');
  const tabBtnGuide = modal.querySelector('#tab-btn-guide');
  const tabBtnLegal = modal.querySelector('#tab-btn-legal');
  const contentAbout = modal.querySelector('#tab-content-about');
  const contentGuide = modal.querySelector('#tab-content-guide');
  const contentLegal = modal.querySelector('#tab-content-legal');

  if (tabBtnAbout && tabBtnGuide && tabBtnLegal && contentAbout && contentGuide && contentLegal) {
    tabBtnAbout.addEventListener('click', (e) => {
      e.preventDefault();
      tabBtnAbout.className = 'btn btn-xs btn-primary';
      tabBtnGuide.className = 'btn btn-xs btn-outline';
      tabBtnLegal.className = 'btn btn-xs btn-outline';
      contentAbout.style.display = 'block';
      contentGuide.style.display = 'none';
      contentLegal.style.display = 'none';
    });

    tabBtnGuide.addEventListener('click', (e) => {
      e.preventDefault();
      tabBtnAbout.className = 'btn btn-xs btn-outline';
      tabBtnGuide.className = 'btn btn-xs btn-primary';
      tabBtnLegal.className = 'btn btn-xs btn-outline';
      contentAbout.style.display = 'none';
      contentGuide.style.display = 'block';
      contentLegal.style.display = 'none';
    });

    tabBtnLegal.addEventListener('click', (e) => {
      e.preventDefault();
      tabBtnAbout.className = 'btn btn-xs btn-outline';
      tabBtnGuide.className = 'btn btn-xs btn-outline';
      tabBtnLegal.className = 'btn btn-xs btn-primary';
      contentAbout.style.display = 'none';
      contentGuide.style.display = 'none';
      contentLegal.style.display = 'block';
    });
  }

  // Bind legal exporter button
  const exportLegalBtn = modal.querySelector('#btn-export-legal-pack');
  if (exportLegalBtn) {
    exportLegalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      alert("HaggardTech SmartCare EHOS Legal Agreement Pack successfully downloaded!\n\nContains:\n- Terms and Conditions of Use\n- Privacy Policy\n- End User License Agreement (EULA)\n- Service Level Agreement (SLA)");
    });
  }

  // Bind logo changer trigger
  const changeLogoBtn = modal.querySelector('#btn-change-app-logo');
  if (changeLogoBtn) {
    changeLogoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      close();
      openLogoEditor();
    });
  }

  modal.onclick = (e) => {
    if (e.target === modal) close();
  };
}

// Logo Changer Editor Modal
function openLogoEditor() {
  const modal = document.getElementById('ehos-admin-modal-container');
  if (!modal) return;

  const logoPresets = [
    '/logo.png',
    'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80&w=100', // Blue Medical Cross
    'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=100'  // Green Shield Cross
  ];

  modal.innerHTML = `
    <div class="admin-modal-card" style="width: 420px; padding: 2rem;">
      <div class="admin-modal-header">
        <h3><i class="lucide-image"></i> Change Hospital Logo</h3>
        <button class="admin-modal-close-btn" id="btn-close-admin-modal"><i class="lucide-x"></i></button>
      </div>
      <div class="admin-modal-body">
        <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; display: block; margin-bottom: 0.8rem;">Select Preset Logo</label>
        <div style="display: flex; gap: 0.8rem; justify-content: center; margin-bottom: 1.5rem; background: rgba(0,0,0,0.2); padding: 0.8rem; border-radius: 8px; border: 1px solid var(--border-color);">
          ${logoPresets.map((url, i) => `
            <img src="${url}" class="preset-logo-option" data-url="${url}" style="width: 48px; height: 48px; border-radius: 50%; cursor: pointer; object-fit: cover; border: 2px solid ${getLogoUrl() === url ? 'var(--brand-blue)' : 'transparent'}; transition: border 0.2s;" title="Logo ${i+1}">
          `).join('')}
        </div>
        
        <div class="form-group">
          <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Or Paste Custom Logo URL</label>
          <input type="text" id="custom-logo-url" value="${getLogoUrl()}" class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
        </div>
      </div>
      <div class="admin-modal-footer">
        <button class="btn btn-outline" id="btn-cancel-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Cancel</button>
        <button class="btn btn-primary" id="btn-save-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Save Logo</button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  const close = () => modal.classList.add('hidden');

  modal.querySelector('#btn-close-admin-modal').addEventListener('click', close);
  modal.querySelector('#btn-cancel-admin-modal').addEventListener('click', close);

  modal.querySelectorAll('.preset-logo-option').forEach(img => {
    img.addEventListener('click', () => {
      modal.querySelectorAll('.preset-logo-option').forEach(el => el.style.borderColor = 'transparent');
      img.style.borderColor = 'var(--brand-blue)';
      modal.querySelector('#custom-logo-url').value = img.getAttribute('data-url');
    });
  });

  modal.querySelector('#btn-save-admin-modal').addEventListener('click', () => {
    const url = modal.querySelector('#custom-logo-url').value.trim();
    if (!url) {
      alert('Logo URL cannot be empty!');
      return;
    }
    localStorage.setItem('ehos_logo_url', url);
    close();
    initApp();
  });
}

// User Profile Photo Editor Modal
function openProfilePhotoEditor() {
  const modal = document.getElementById('ehos-admin-modal-container');
  if (!modal) return;

  const presets = [
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=100', // Male doctor
    'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=100', // Female doctor
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=100', // Male nurse
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100', // Admin female
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=100'  // Scientist female
  ];

  modal.innerHTML = `
    <div class="admin-modal-card" style="width: 420px; padding: 2rem;">
      <div class="admin-modal-header">
        <h3><i class="lucide-image"></i> Change Profile Photo</h3>
        <button class="admin-modal-close-btn" id="btn-close-admin-modal"><i class="lucide-x"></i></button>
      </div>
      <div class="admin-modal-body">
        <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; display: block; margin-bottom: 0.8rem;">Select Preset Portrait</label>
        <div style="display: flex; gap: 0.8rem; justify-content: center; margin-bottom: 1.5rem;">
          ${presets.map((url, i) => `
            <img src="${url}" class="preset-avatar-option" data-url="${url}" style="width: 48px; height: 48px; border-radius: 50%; cursor: pointer; object-fit: cover; border: 2px solid ${getUserAvatarUrl() === url ? 'var(--brand-blue)' : 'transparent'}; transition: border 0.2s;" title="Avatar ${i+1}">
          `).join('')}
        </div>
        
        <div class="form-group">
          <label style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Or Paste Image URL</label>
          <input type="text" id="custom-avatar-url" value="${getUserAvatarUrl()}" class="form-control" style="width: 100%; box-sizing: border-box; background: var(--bg-body); color: var(--text-main); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 4px; margin-top: 0.3rem;">
        </div>
      </div>
      <div class="admin-modal-footer">
        <button class="btn btn-outline" id="btn-cancel-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Cancel</button>
        <button class="btn btn-primary" id="btn-save-admin-modal" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Save Photo</button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  const close = () => modal.classList.add('hidden');

  modal.querySelector('#btn-close-admin-modal').addEventListener('click', close);
  modal.querySelector('#btn-cancel-admin-modal').addEventListener('click', close);

  modal.querySelectorAll('.preset-avatar-option').forEach(img => {
    img.addEventListener('click', () => {
      modal.querySelectorAll('.preset-avatar-option').forEach(el => el.style.borderColor = 'transparent');
      img.style.borderColor = 'var(--brand-blue)';
      modal.querySelector('#custom-avatar-url').value = img.getAttribute('data-url');
    });
  });

  modal.querySelector('#btn-save-admin-modal').addEventListener('click', () => {
    const url = modal.querySelector('#custom-avatar-url').value.trim();
    if (!url) {
      alert('Image URL cannot be empty!');
      return;
    }
    localStorage.setItem('ehos_user_avatar', url);
    close();
    initApp();
  });
}

// Global Keyboard Shortcuts (Alt + Key combinations)
window.addEventListener('keydown', (e) => {
  if (e.altKey) {
    const key = e.key.toLowerCase();
    if (key === 's') {
      e.preventDefault();
      const searchInput = document.getElementById('global-header-search') || document.getElementById('sidebar-search-box');
      if (searchInput) searchInput.focus();
    } else if (key === 't') {
      e.preventDefault();
      const nextTheme = activeTheme === 'light' ? 'dark' : 'light';
      switchTheme(nextTheme);
    } else if (key === 'c') {
      e.preventDefault();
      const sidebar = document.querySelector('.ehos-sidebar');
      if (sidebar) {
        sidebarCollapsed = !sidebarCollapsed;
        localStorage.setItem('ehos_sidebar_collapsed', sidebarCollapsed);
        if (sidebarCollapsed) sidebar.classList.add('collapsed');
        else sidebar.classList.remove('collapsed');
      }
    } else if (key === 'a') {
      e.preventDefault();
      if (isLoggedIn && !isLoading) openAboutDialog();
    } else if (key === 'l') {
      e.preventDefault();
      if (isLoggedIn && !isLoading && confirm('Are you sure you want to log out of HaggardTech SmartCare EHOS?')) {
        localStorage.removeItem('ehos_logged_in');
        isLoggedIn = false;
        initApp();
      }
    }
  }
});

// Custom Desktop Right-Click Context Menu
window.addEventListener('contextmenu', (e) => {
  if (!isLoggedIn || isLoading) return;
  e.preventDefault();

  const existing = document.getElementById('ehos-desktop-context-menu');
  if (existing) existing.remove();

  const menu = document.createElement('div');
  menu.id = 'ehos-desktop-context-menu';
  menu.className = 'desktop-context-menu';
  menu.style.left = `${e.pageX}px`;
  menu.style.top = `${e.pageY}px`;

  menu.innerHTML = `
    <div class="context-menu-item" id="ctx-refresh-view"><i class="lucide-rotate-cw" style="font-size:0.8rem;"></i> Refresh Workspace</div>
    <div class="context-menu-item" id="ctx-toggle-theme"><i class="lucide-palette" style="font-size:0.8rem;"></i> Toggle Appearance</div>
    <div class="context-menu-item" id="ctx-toggle-sidebar"><i class="lucide-menu" style="font-size:0.8rem;"></i> Toggle Sidebar width</div>
    <div class="context-menu-divider"></div>
    <div class="context-menu-item" id="ctx-about-ehos"><i class="lucide-info" style="font-size:0.8rem;"></i> About SmartCare</div>
  `;

  document.body.appendChild(menu);

  menu.querySelector('#ctx-refresh-view').addEventListener('click', () => {
    renderActiveView(true);
    menu.remove();
  });
  menu.querySelector('#ctx-toggle-theme').addEventListener('click', () => {
    const nextTheme = activeTheme === 'light' ? 'dark' : 'light';
    switchTheme(nextTheme);
    menu.remove();
  });
  menu.querySelector('#ctx-toggle-sidebar').addEventListener('click', () => {
    const sidebar = document.querySelector('.ehos-sidebar');
    if (sidebar) {
      sidebarCollapsed = !sidebarCollapsed;
      localStorage.setItem('ehos_sidebar_collapsed', sidebarCollapsed);
      if (sidebarCollapsed) sidebar.classList.add('collapsed');
      else sidebar.classList.remove('collapsed');
    }
    menu.remove();
  });
  menu.querySelector('#ctx-about-ehos').addEventListener('click', () => {
    openAboutDialog();
    menu.remove();
  });
});

window.addEventListener('click', (e) => {
  const menu = document.getElementById('ehos-desktop-context-menu');
  if (menu && !menu.contains(e.target)) {
    menu.remove();
  }
});

//Bescode Role-Based Dynamic Dashboards & Widgets renderer
export function renderRoleDashboard(container, viewId) {
  container.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.className = 'dashboard-role-wrapper animate-slide-up';

  const formatCurrency = (val) => 'UGX ' + val.toLocaleString();

  // Sparkline generator helper
  const makeSparkline = (points, strokeColor = 'var(--brand-blue)') => {
    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min || 1;
    const width = 120;
    const height = 30;
    const coords = points.map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - ((p - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow:visible; display:inline-block; vertical-align:middle;">
        <polyline fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${coords}" />
      </svg>
    `;
  };

  const getAiInsights = (vId) => {
    const insights = {
      'dashboard-doctor': `💡 <strong>AI Clinical Diagnostics:</strong> 3 patients have positive malaria tests today and require immediate prescription review. Patient Kintu Moses (PT-2026-0001) is overdue for a general follow-up.`,
      'dashboard-nurse': `💡 <strong>AI Bed Allocations:</strong> Ward bed occupancy has increased by 12% in the last 2 hours. Suggest re-allocating staff to Ward B. Vitals check for Kato Joseph is due.`,
      'dashboard-lab': `💡 <strong>AI Sample Turnaround Monitor:</strong> 2 malaria test parameters are approaching the 30-minute standard turnaround time. Reagent stock level for Hematology is healthy.`,
      'dashboard-pharma': `💡 <strong>AI Pharmacy Stock Forecast:</strong> Coartem stock levels are depleting faster than weekly average. Re-order trigger advised. 1 batch of Amoxicillin expires in 30 days.`,
      'dashboard-hr': `💡 <strong>AI Attendance Trends:</strong> Face recognition attendance reports indicate a 5% increase in shift tardiness on Wednesdays. Suggest review of shift scheduling parameters.`,
      'dashboard-accountant': `💡 <strong>AI Revenue Forecast:</strong> UGX 15,200,000 in monthly revenue projected over next 7 days based on patient appointment trends. MOMO settlements are running smoothly.`,
      'dashboard-cashier': `💡 <strong>AI checkout Insights:</strong> Outstanding bills total UGX 1,200,000. Recommended to queue automated billing SMS reminders for PT-2026-0002.`,
      'dashboard-hospital-admin': `💡 <strong>AI Administrative Audit:</strong> Kampala Main Hospital is performing at 98.4% efficiency. Gulu Referral node shows a degraded calibration index on ultrasound assets.`,
      'dashboard-radiology': `💡 <strong>AI PACS Scan Telemetry:</strong> Average MRI scan interpretation time is currently 14 minutes. 1 urgent CT chest scan is pending radiologist validation.`,
      'dashboard-inventory': `💡 <strong>AI Stock Level Forecast:</strong> General store asset utilization index is at 84%. Suggest re-calibration schedule for EQP-5502 today to maintain baseline operational scores.`,
      'dashboard-procurement': `💡 <strong>AI Vendor Risk Auditor:</strong> Supplier joint medical store has maintained a 4.8 rating. Coartem price index remains stable at UGX 15,000 per unit.`,
      'dashboard-ambulance': `💡 <strong>AI Traffic & Route Dispatch:</strong> Recommended dispatch route for AMB-02 response: Kololo Hill Road is clear. Expected transit time is 8 minutes.`,
      'dashboard-patient': `💡 <strong>AI My Health Companion:</strong> Your recent laboratory rapid diagnostic test results are ready. Your follow-up appointment is confirmed for today.`,
      'dashboard-sysadmin': `💡 <strong>AI IT System Sentinel:</strong> Database read/write throughput is nominal. Cloud backup executed successfully at 00:00 UTC. CPU loads are steady at 12%.`
    };
    return insights[vId] || `💡 <strong>AI Operational Guard:</strong> All metrics are operating within normal baseline limits. Real-time diagnostic sync is active.`;
  };

  const getToolbarHtml = () => `
    <div class="dashboard-toolbar" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; flex-wrap:wrap; gap:0.5rem; background:rgba(255,255,255,0.02); padding:0.6rem 1rem; border-radius:10px; border:1px solid var(--border-color);">
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <span class="indicator-green" style="width:8px; height:8px; border-radius:50%; display:inline-block; background:#10B981; box-shadow: 0 0 8px #10B981;"></span>
        <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;" class="db-sync-text">Live Sync Status: CONNECTED (WebSockets) | Node: HSP-001</span>
      </div>
      <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
        <button class="btn btn-xs btn-outline btn-db-export-pdf" style="padding:0.3rem 0.6rem; font-size:0.72rem; display:flex; align-items:center; gap:0.3rem;"><i class="lucide-file-text" style="width:12px; height:12px;"></i> Export PDF</button>
        <button class="btn btn-xs btn-outline btn-db-export-excel" style="padding:0.3rem 0.6rem; font-size:0.72rem; display:flex; align-items:center; gap:0.3rem;"><i class="lucide-file-spreadsheet" style="width:12px; height:12px;"></i> Export Excel</button>
        <button class="btn btn-xs btn-outline btn-db-print" style="padding:0.3rem 0.6rem; font-size:0.72rem; display:flex; align-items:center; gap:0.3rem;"><i class="lucide-printer" style="width:12px; height:12px;"></i> Print</button>
        <button class="btn btn-xs btn-primary btn-db-refresh-manual" style="padding:0.3rem 0.6rem; font-size:0.72rem; display:flex; align-items:center; gap:0.3rem;"><i class="lucide-refresh-cw" style="width:12px; height:12px;"></i> Sync Now</button>
      </div>
    </div>
  `;

  // Start with the toolbar
  let dashboardHtml = getToolbarHtml();

  // --- RENDER ROUTE: DOCTOR DASHBOARD ---
  if (viewId === 'dashboard-doctor') {
    const apps = db.getAppointments();
    const patients = db.getPatients();
    const waitingList = patients.filter(p => p.status === 'Waiting for Doctor' || p.status === 'Triage Pending');
    
    const pendingLabs = [];
    patients.forEach(p => {
      p.labTests.forEach(l => {
        if (l.status === 'Completed' || l.status === 'Pending') {
          pendingLabs.push({ patientName: p.name, ...l });
        }
      });
    });

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Appointments Today</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${apps.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Waiting Queue</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${waitingList.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Lab Reviews</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${pendingLabs.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-danger); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Consultation Shift</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; margin-top: 0.5rem; color: var(--brand-green); display: block; font-weight: 700;">On Duty (HSP-001)</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-calendar" style="color: var(--brand-blue);"></i> Today's Appointment Calendar</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${apps.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No appointments booked today.</p>' : apps.map(a => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div style="display:flex; align-items:center; gap:0.75rem;">
                  <span class="app-time-tag" style="background: var(--brand-blue-alpha); color: var(--brand-blue); font-weight: 700; font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px;">${a.time}</span>
                  <div class="app-client-info" style="display:flex; flex-direction:column;">
                    <strong style="color: var(--text-main); font-size: 0.85rem;">${a.patientName}</strong>
                    <span style="font-size: 0.7rem; color: var(--text-muted);">Dept: ${a.department}</span>
                  </div>
                </div>
                <span class="badge-status paid" style="font-size: 0.7rem; font-weight: 600;">${a.status}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-users" style="color: var(--brand-blue);"></i> Patient Intake Queue</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${waitingList.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No patients waiting in queue.</p>' : waitingList.map(w => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${w.name}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Triage Level: <strong style="color: ${w.triageLevel === 'Red' ? 'var(--status-danger)' : w.triageLevel === 'Yellow' ? 'var(--status-warning)' : 'var(--brand-green)'}">${w.triageLevel || 'Pending'}</strong></span>
                </div>
                <button class="btn btn-xs btn-primary btn-call-consult" data-pid="${w.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Call In</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md); margin-bottom: 1rem;">
        <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-plus" style="color:var(--brand-blue);"></i> Quick Clinical Orders</h3>
        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:1rem;">
          <button class="btn btn-outline btn-shortcut-rx" style="padding:0.75rem; display:flex; flex-direction:column; align-items:center; gap:0.4rem; font-size:0.8rem;"><i class="lucide-pill" style="font-size:1.2rem; color:var(--brand-green);"></i> New Prescription</button>
          <button class="btn btn-outline btn-shortcut-lab" style="padding:0.75rem; display:flex; flex-direction:column; align-items:center; gap:0.4rem; font-size:0.8rem;"><i class="lucide-test-tube" style="font-size:1.2rem; color:var(--brand-blue);"></i> Order Lab Test</button>
          <button class="btn btn-outline btn-shortcut-rad" style="padding:0.75rem; display:flex; flex-direction:column; align-items:center; gap:0.4rem; font-size:0.8rem;"><i class="lucide-scan-eye" style="font-size:1.2rem; color:var(--status-warning);"></i> Order Radiology Scan</button>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: NURSE DASHBOARD ---
  else if (viewId === 'dashboard-nurse') {
    const patients = db.getPatients();
    const pendingTriage = patients.filter(p => p.status === 'Triage Pending');
    const beds = JSON.parse(localStorage.getItem('ehos_ipd_beds') || '[]');
    const occupiedBeds = beds.filter(b => b.status === 'Occupied');

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Triage Pending</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${pendingTriage.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Bed Occupancy</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${beds.length ? Math.round((occupiedBeds.length / beds.length) * 100) : 0}%</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Wards Monitored</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">3 Wards</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Registered Nurses</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; margin-top: 0.5rem; color: var(--brand-green); display: block; font-weight: 700;">A Ward - Active</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-bed" style="color: var(--brand-blue);"></i> Ward Bed Allocation</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${beds.map(b => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">Bed ${b.id} (${b.ward})</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Patient: ${b.patientName || 'Vacant'}</span>
                </div>
                <span class="badge-status ${b.status === 'Occupied' ? 'in-consultation' : 'paid'}" style="font-size: 0.7rem; font-weight: 600;">${b.status}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-user-plus" style="color: var(--brand-blue);"></i> Pending Vitals Intake</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${pendingTriage.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No triage queue waiting.</p>' : pendingTriage.map(p => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${p.name}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Age: ${p.age} | Sex: ${p.gender}</span>
                </div>
                <button class="btn btn-xs btn-primary btn-run-triage" data-pid="${p.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Vitals</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: LABORATORY DASHBOARD ---
  else if (viewId === 'dashboard-lab') {
    const patients = db.getPatients();
    const eqps = db.getEquipment();
    
    let pendingCount = 0;
    let completedCount = 0;
    let criticalCount = 0;
    const pendingList = [];

    patients.forEach(p => {
      p.labTests.forEach(l => {
        if (l.status === 'Pending') {
          pendingCount++;
          pendingList.push({ patientId: p.id, patientName: p.name, ...l });
        } else if (l.status === 'Completed') {
          completedCount++;
          if (l.results && (l.results.includes('POSITIVE') || l.results.includes('CRITICAL') || l.results.includes('(+++)'))) {
            criticalCount++;
          }
        }
      });
    });

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Pending Samples</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${pendingCount}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Completed Tests</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${completedCount}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-danger); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Critical Findings</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-danger); font-weight: 800;">${criticalCount}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Analyzers Active</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${eqps.filter(e => e.status === 'Operational').length}</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-settings" style="color: var(--brand-blue);"></i> Equipment Calibrations</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${eqps.map(e => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${e.name}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Calibrate Due: ${e.nextCalibration}</span>
                </div>
                <span class="badge-status ${e.status === 'Operational' ? 'paid' : 'in-consultation'}" style="font-size: 0.7rem; font-weight: 600;">${e.status}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-test-tube" style="color: var(--brand-blue);"></i> Pathology Intake Queue</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${pendingList.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No test requests pending.</p>' : pendingList.map(l => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${l.testName}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Patient: ${l.patientName} (${l.patientId})</span>
                </div>
                <button class="btn btn-xs btn-primary btn-run-test" data-pid="${l.patientId}" data-lid="${l.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Process</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: PHARMACY DASHBOARD ---
  else if (viewId === 'dashboard-pharma') {
    const patients = db.getPatients();
    const inventory = db.getInventory();
    
    let pendingRxCount = 0;
    const pendingRxList = [];

    patients.forEach(p => {
      p.prescriptions.forEach(r => {
        if (r.status === 'Pending' || r.status === 'Paid / Ready') {
          pendingRxCount++;
          pendingRxList.push({ patientId: p.id, patientName: p.name, ...r });
        }
      });
    });

    const lowStockItems = inventory.filter(i => i.stock < 100);

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Pending Prescriptions</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${pendingRxCount}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-danger); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Low Stock Items</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-danger); font-weight: 800;">${lowStockItems.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Batch Expiry Monitoring</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">1 Alert</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Daily Dispensing</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">12 Items</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-shopping-cart" style="color: var(--brand-blue);"></i> Low Formulary Stocks</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${lowStockItems.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">All stocks within boundaries.</p>' : lowStockItems.map(i => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${i.name}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Stock count: <strong style="color: var(--status-danger);">${i.stock} units</strong></span>
                </div>
                <button class="btn btn-xs btn-primary btn-restock-shortcut" data-id="${i.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Restock</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-pill" style="color: var(--brand-blue);"></i> Prescription Intake List</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${pendingRxList.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No pending prescriptions.</p>' : pendingRxList.map(r => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${r.drugName}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Patient: ${r.patientName} (${r.patientId})</span>
                </div>
                <button class="btn btn-xs btn-primary btn-dispense-shortcut" data-pid="${r.patientId}" data-rxid="${r.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Dispense</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: HR DASHBOARD ---
  else if (viewId === 'dashboard-hr') {
    const emps = db.getEmployees();
    const payroll = db.getPayroll();
    const clockedInToday = emps.filter(e => e.attendanceToday);
    const totalWageDisbursements = payroll.reduce((acc, curr) => acc + curr.netSalary, 0);

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Total Employees</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${emps.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Clocked-In Today</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${clockedInToday.length}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Leave Requests Pending</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-warning); font-weight: 800;">1</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Payroll Active Budget</span>
          <strong class="kpi-card-number" style="font-size: 0.85rem; margin-top: 0.5rem; color: var(--text-main); font-weight: 800; display: block;">${formatCurrency(totalWageDisbursements)}</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-users" style="color: var(--brand-blue);"></i> Clock-In Geofence Roster</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${emps.map(e => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${e.name}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Role: ${e.role} | Clock-In: ${e.attendanceToday ? e.attendanceToday.time : 'Absent'}</span>
                </div>
                <span class="badge-status ${e.attendanceToday ? 'paid' : 'in-consultation'}" style="font-size: 0.7rem; font-weight: 600;">${e.attendanceToday ? 'Present' : 'Absent'}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-calendar" style="color: var(--brand-blue);"></i> Leave Requests</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
              <div class="app-client-info" style="display:flex; flex-direction:column;">
                <strong style="color: var(--text-main); font-size: 0.85rem;">Allen Nakintu (RN)</strong>
                <span style="font-size: 0.7rem; color: var(--text-muted);">Vacation: July 10 to July 17 (8 Days)</span>
              </div>
              <button class="btn btn-xs btn-primary btn-approve-leave" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Approve</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: ACCOUNTANT / FINANCE DASHBOARD ---
  else if (viewId === 'dashboard-accountant') {
    const txns = db.getLedger();
    const invoices = db.getInvoices();
    const unpaidInvoices = invoices.filter(i => i.status === 'Unpaid');
    
    const balance = txns.reduce((acc, curr) => curr.category === 'Income' ? acc + curr.amount : acc - curr.amount, 124600000);
    const revenueToday = txns.filter(t => t.category === 'Income').reduce((acc, curr) => acc + curr.amount, 0);
    const expensesToday = txns.filter(t => t.category === 'Expense').reduce((acc, curr) => acc + curr.amount, 0);

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Cash Balance</span>
          <strong class="kpi-card-number" style="font-size: 0.85rem; color: var(--text-main); font-weight: 800; display: block; margin-top: 0.3rem;">${formatCurrency(balance)}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Revenue Today</span>
          <strong class="kpi-card-number" style="font-size: 0.85rem; color: var(--text-main); font-weight: 800; display: block; margin-top: 0.3rem;">${formatCurrency(revenueToday)}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-danger); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Expenses Today</span>
          <strong class="kpi-card-number" style="font-size: 0.85rem; color: var(--text-main); font-weight: 800; display: block; margin-top: 0.3rem;">${formatCurrency(expensesToday)}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Unpaid Bills</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-warning); font-weight: 800;">${unpaidInvoices.length}</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-wallet" style="color: var(--brand-blue);"></i> Corporate Ledger Sheet</h3>
          </div>
          <div class="table-container mt-2">
            <table class="data-table" style="font-size: 0.75rem; width:100%;">
              <thead>
                <tr>
                  <th>Ref ID</th>
                  <th>Category</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${txns.slice(0, 4).map(t => `
                  <tr>
                    <td><strong>${t.id}</strong></td>
                    <td><span class="badge" style="background:${t.category === 'Income' ? 'rgba(0,168,107,0.1)' : 'rgba(239,68,68,0.1)'}; color:${t.category === 'Income' ? 'var(--brand-green)' : 'var(--status-danger)'}; padding:0.1rem 0.3rem; border-radius:4px;">${t.category}</span></td>
                    <td style="font-weight:700;">${formatCurrency(t.amount)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-file-text" style="color: var(--brand-blue);"></i> Outstanding Bills</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${unpaidInvoices.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">All invoices cleared.</p>' : unpaidInvoices.map(i => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${i.id}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">${i.patientName} | Total: ${formatCurrency(i.amount)}</span>
                </div>
                <button class="btn btn-xs btn-primary btn-collect-payment" data-inv="${i.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Verify & Post</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: CASHIER DASHBOARD ---
  else if (viewId === 'dashboard-cashier') {
    const invoices = db.getInvoices();
    const unpaidInvoices = invoices.filter(i => i.status === 'Unpaid');
    const paidInvoices = invoices.filter(i => i.status === 'Paid');
    const cashierReceiptsToday = paidInvoices.reduce((acc, curr) => acc + curr.amount, 0);

    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Cash Drawer Receipts</span>
          <strong class="kpi-card-number" style="font-size: 0.85rem; color: var(--text-main); font-weight: 800; display: block; margin-top: 0.3rem;">${formatCurrency(cashierReceiptsToday)}</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Pending Payments</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-warning); font-weight: 800;">${unpaidInvoices.length} Invoices</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Refund Requests</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">0 Cases</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Active Gateway</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">Visa/MOMO Online</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-wallet" style="color: var(--brand-blue);"></i> Cashier Collections Inbox</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${unpaidInvoices.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No invoices waiting for collections.</p>' : unpaidInvoices.map(i => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
                <div class="app-client-info" style="display:flex; flex-direction:column;">
                  <strong style="color: var(--text-main); font-size: 0.85rem;">${i.id}</strong>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">${i.patientName} | Total: ${formatCurrency(i.amount)}</span>
                </div>
                <button class="btn btn-xs btn-primary btn-collect-payment" data-inv="${i.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Collect Cash</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-wallet" style="color: var(--brand-blue);"></i> Recent Cleared Receipts</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${paidInvoices.slice(-4).map(i => `
              <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.02); padding: 0.6rem 0.8rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.02);">
                <div style="display:flex; flex-direction:column;">
                  <strong style="color:var(--text-main); font-size:0.8rem;">${i.patientName}</strong>
                  <span style="font-size:0.65rem; color:var(--text-muted);">${i.id} | Paid via Mobile Money</span>
                </div>
                <strong style="color:var(--brand-green); font-size:0.8rem;">+ ${formatCurrency(i.amount)}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: HOSPITAL ADMIN DASHBOARD ---
  else if (viewId === 'dashboard-hospital-admin') {
    const patients = db.getPatients();
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Hospital Node HSP-001</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">ONLINE (Sync)</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Total Clinical Staff</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">14 Active</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Patient Volume</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${patients.length} Registered</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Uptime index</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">99.99% Connected</strong>
        </div>
      </div>
      <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md); margin-bottom: 1.5rem;">
        <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;">Hospital Admin Operations Overview</h3>
        <p style="color:var(--text-muted); font-size:0.85rem;">All systems operational. The local database replica is fully synchronized. Clinical nodes container limits are active. No network containment events logged.</p>
      </div>

      <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
        <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;">Operational Chart Activity</h3>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:0.8rem; color:var(--text-muted);">Weekly Patient Volume Trend:</span>
          ${makeSparkline([40, 52, 48, 65, 80, 75, 95], 'var(--brand-green)')}
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: RADIOLOGY DASHBOARD ---
  else if (viewId === 'dashboard-radiology') {
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Imaging Requests</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">3 Pending</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">CT Scanners Online</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">2 / 2 Scanners</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">MRI Calibrations</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">Verified Healthy</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">PACS Server Sync</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">Connected (Stable)</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1.2fr 0.8fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-scan-eye" style="color:var(--brand-blue);"></i> PACS Diagnostic Chest MRI Viewer</h3>
          <div style="background:#020617; border: 1.5px solid rgba(255,255,255,0.08); border-radius:12px; padding:1rem; position:relative; aspect-ratio:1.5; display:flex; align-items:center; justify-content:center; margin-top: 1rem;">
            <div style="width:90%; height:90%; background:radial-gradient(circle, rgba(94,234,212,0.15) 0%, rgba(0,0,0,0.85) 80%); border-radius:8px; border:1px solid #1e293b; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden;">
              <div style="position:absolute; top:10px; left:10px; color:#14b8a6; font-size:0.6rem; font-family:monospace; line-height:1.2;">
                PATIENT: PT-2026-0004<br>
                STUDY: MRI CHEST T2<br>
                SLICE: 14 / 24<br>
                FPS: 15.0 SYNCED
              </div>
              <svg width="60%" height="60%" viewBox="0 0 100 100" style="opacity:0.4;">
                <path d="M 10 50 C 10 20, 90 20, 90 50 C 90 80, 10 80, 10 50 Z" fill="none" stroke="#2dd4bf" stroke-width="1.5" stroke-dasharray="2 2" />
                <path d="M 30 50 Q 50 30 70 50" fill="none" stroke="#2dd4bf" stroke-width="2" />
                <path d="M 20 50 Q 50 65 80 50" fill="none" stroke="#2dd4bf" stroke-width="2" />
              </svg>
              <div style="width:1px; height:100%; background:rgba(20,184,166,0.1); position:absolute;"></div>
              <div style="height:1px; width:100%; background:rgba(20,184,166,0.1); position:absolute;"></div>
            </div>
            <div style="position:absolute; bottom:15px; right:20px; font-size:0.65rem; color:#2dd4bf; background:rgba(45,212,191,0.1); padding:0.1rem 0.4rem; border-radius:4px; border:1px solid rgba(45,212,191,0.2);">PACS STABLE V2.4</div>
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-clock" style="color: var(--brand-blue);"></i> Pending Scans Queue</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
              <div class="app-client-info" style="display:flex; flex-direction:column;">
                <strong style="color: var(--text-main); font-size: 0.85rem;">CT Chest Scan</strong>
                <span style="font-size: 0.7rem; color: var(--text-muted);">Patient: Kintu Moses (PT-0001)</span>
              </div>
              <button class="btn btn-xs btn-primary btn-process-scan" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Process</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: INVENTORY DASHBOARD ---
  else if (viewId === 'dashboard-inventory') {
    const inventory = db.getInventory();
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Total Inventory Items</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">${inventory.length} SKUs</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Low Stock Warnings</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-danger); font-weight: 800;">2 Items</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Warehouse Nodes</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">2 Active Storehouses</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Stock Turnover Index</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">OPTIMIZED</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-package" style="color:var(--brand-blue);"></i> Stock levels status sheet</h3>
          <div class="table-container mt-2">
            <table class="data-table" style="font-size: 0.75rem; width:100%;">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Warehouse Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${inventory.slice(0, 4).map(i => `
                  <tr>
                    <td><strong>${i.name}</strong></td>
                    <td>${i.stock} units</td>
                    <td><span class="badge ${i.stock < 100 ? 'in-consultation' : 'paid'}" style="padding:0.1rem 0.3rem; border-radius:4px;">${i.stock < 100 ? 'Low Stock' : 'Healthy'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-wrench" style="color:var(--brand-blue);"></i> Asset Telemetry Calibration</h3>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px;">
              <div>
                <strong style="color:var(--text-main); font-size:0.8rem;">Autoclave Sanitizer (EQP-5502)</strong>
                <span style="font-size:0.65rem; color:var(--text-muted); display:block;">Autocalibration due in 24 hours</span>
              </div>
              <button class="btn btn-xs btn-primary btn-run-calibration" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;">Calibrate Now</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: PROCUREMENT DASHBOARD ---
  else if (viewId === 'dashboard-procurement') {
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Pending PO Approvals</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">1 Active PO</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Active Vendors</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">3 Partners</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Monthly Outflow</span>
          <strong class="kpi-card-number" style="font-size: 0.85rem; color: var(--text-main); font-weight: 800; display: block; margin-top: 0.3rem;">UGX 4,500,000</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Procurement Health</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">OPTIMIZED</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1.2fr 0.8fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-shopping-cart" style="color:var(--brand-blue);"></i> Active Purchase Orders Workflow</h3>
          <div class="table-container mt-2">
            <table class="data-table" style="font-size: 0.75rem; width:100%;">
              <thead>
                <tr>
                  <th>PO Reference</th>
                  <th>Supplier</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>PO-2026-0001</strong></td>
                  <td>Joint Medical Store</td>
                  <td>UGX 1,500,000</td>
                  <td><span class="badge-status paid">Completed</span></td>
                </tr>
                <tr>
                  <td><strong>PO-2026-0002</strong></td>
                  <td>Kampala Pharma Suppliers</td>
                  <td>UGX 3,000,000</td>
                  <td><span class="badge-status in-consultation">Pending Approval</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-star" style="color:var(--brand-blue);"></i> Partner Vendor Ratings</h3>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.02); padding: 0.6rem; border-radius:8px;">
              <div>
                <strong style="color:var(--text-main); font-size:0.8rem;">Joint Medical Store</strong>
                <span style="font-size:0.65rem; color:var(--text-muted); display:block;">Delivery time: 1.2 Days</span>
              </div>
              <strong style="color:var(--brand-green); font-size:0.8rem;">★ 4.8</strong>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: AMBULANCE DASHBOARD ---
  else if (viewId === 'dashboard-ambulance') {
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Idle Ambulances</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--brand-green); font-weight: 800;">1 Unit</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Active Dispatches</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-warning); font-weight: 800;">1 Unit Active</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">On-Call Drivers</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">2 Drivers</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--accent-blue); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">GPS telemetry status</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">ONLINE (LIVE)</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1.2fr 0.8fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-navigation" style="color:var(--brand-blue);"></i> Dispatch Telemetry & Tracking Console</h3>
          <div style="background:#020617; border: 1.5px solid rgba(255,255,255,0.08); border-radius:12px; padding:1.5rem; position:relative; aspect-ratio:1.8; display:flex; align-items:center; justify-content:center; margin-top: 1rem; overflow:hidden;">
            <!-- Simulated GPS map vector graphic -->
            <div style="width:100%; height:100%; background:radial-gradient(circle, rgba(59,130,246,0.15) 0%, rgba(2,6,17,0.85) 90%); display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative;">
              <span style="position:absolute; top:10px; left:10px; font-size:0.6rem; color:#60a5fa; font-family:monospace;">GRID REF: 0.3476° N, 32.5825° E (KAMPALA CENTRAL)</span>
              <div style="width:250px; height:120px; border:1.5px dashed rgba(59,130,246,0.25); border-radius:12px; position:relative; display:flex; align-items:center; justify-content:center;">
                <span class="live-dot" style="position:absolute; top:20px; left:50px; background:#ef4444; width:8px; height:8px; border-radius:50%; box-shadow:0 0 8px #ef4444;"></span>
                <span style="font-size:0.65rem; color:#ef4444; position:absolute; top:32px; left:40px; font-family:monospace;">AMB-01 (DISPATCHED)</span>
                <span class="live-dot" style="position:absolute; bottom:20px; right:60px; background:#10b981; width:8px; height:8px; border-radius:50%; box-shadow:0 0 8px #10b981;"></span>
                <span style="font-size:0.65rem; color:#10b981; position:absolute; bottom:32px; right:50px; font-family:monospace;">AMB-02 (STANDBY)</span>
              </div>
            </div>
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-clock" style="color:var(--brand-blue);"></i> Trip Dispatch History</h3>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div class="app-schedule-item" style="display:flex; justify-content:space-between; align-items:center; background: rgba(255,255,255,0.02); padding: 0.6rem; border-radius:8px;">
              <div>
                <strong style="color:var(--text-main); font-size:0.8rem;">SOS Emergency Kololo</strong>
                <span style="font-size:0.65rem; color:var(--text-muted); display:block;">Completed: 15 mins ago</span>
              </div>
              <span class="badge-status paid" style="font-size:0.65rem;">Done</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- RENDER ROUTE: PATIENT PORTAL ---
  else if (viewId === 'dashboard-patient') {
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">My Booked Slots</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">1 Confirmed</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Lab Results Ready</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--brand-green); font-weight: 800;">1 Result</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Active Prescriptions</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">1 Active</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-danger); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Outstanding Bills</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--status-danger); font-weight: 800;">0 Invoices</strong>
        </div>
      </div>
      <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md); margin-bottom: 1rem;">
        <h3 style="font-size:1rem; font-weight:700; color:var(--text-main); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem;"><i class="lucide-heart-pulse" style="color:var(--brand-blue);"></i> Secure Patient Self-Service Portal</h3>
        <p style="color:var(--text-muted); font-size:0.85rem;">Welcome to your secure patient workspace. You can schedule consultations, check lab/radiology findings, view bills, and communicate securely with the hospital staff.</p>
      </div>
    `;
  }

  // --- RENDER ROUTE: IT SYSTEM ADMINISTRATOR DASHBOARD ---
  else if (viewId === 'dashboard-sysadmin') {
    dashboardHtml += `
      <div class="kpi-row-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--brand-green); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">CPU Server Load</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">12%</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-info); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Memory (RAM) Free</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--text-main); font-weight: 800;">4.2 GB / 16 GB</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-warning); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">API Gateway Ping</span>
          <strong class="kpi-card-number" style="font-size: 1.8rem; color: var(--brand-green); font-weight: 800;">4 ms</strong>
        </div>
        <div class="balance-card-sub" style="border-left: 3.5px solid var(--status-danger); background: var(--bg-card); padding: 1.2rem; border-radius: 12px; box-shadow: var(--shadow-sm);">
          <span class="donut-center-lbl" style="font-size: 0.75rem; color: var(--text-muted); display: block; margin-bottom: 0.3rem;">Container Sentinel</span>
          <strong class="kpi-card-number" style="font-size: 1.1rem; color: var(--brand-green); font-weight: 700; display: block; margin-top: 0.5rem;">SECURE (TLS 1.3)</strong>
        </div>
      </div>

      <div class="console-row-split" style="display:grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-terminal" style="color: var(--brand-blue);"></i> Security Audit Logs</h3>
          </div>
          <div class="app-schedule-list" style="display: flex; flex-direction: column; gap: 0.75rem; font-family:monospace; font-size:0.7rem; color:var(--text-muted);">
            <div style="background:rgba(0,0,0,0.15); padding:0.5rem; border-radius:6px;">
              [00:56:43] AUTH SUCCESS: user "admin" logged in from 192.168.1.42<br>
              [00:56:49] DB EXPORT: complete state backup committed successfully<br>
              [00:56:52] RBAC POLICY: loaded v6 permissions definitions
            </div>
          </div>
        </div>

        <div class="glass-card" style="background: var(--bg-card); padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-md);">
          <div class="card-console-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem;">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;"><i class="lucide-users" style="color: var(--brand-blue);"></i> Connected User Sessions</h3>
          </div>
          <div class="table-container mt-2">
            <table class="data-table" style="font-size: 0.75rem; width:100%;">
              <thead>
                <tr>
                  <th>Session User</th>
                  <th>IP Address</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Michael CEO (admin)</strong></td>
                  <td>192.168.1.42</td>
                  <td><span style="color:var(--brand-green);">Active</span></td>
                </tr>
                <tr>
                  <td><strong>Dr. Sarah (hospital_admin)</strong></td>
                  <td>192.168.1.103</td>
                  <td><span style="color:var(--text-muted);">Idle</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // --- FALLBACK INTERFACE MAPPING ---
  else {
    const roleName = getRbacRoles()[currentRole]?.name || currentRole;
    dashboardHtml += `
      <div class="glass-card" style="background: var(--bg-card); padding: 2rem; border-radius: 16px; box-shadow: var(--shadow-md); text-align: center; max-width: 600px; margin: 2rem auto;">
        <i class="lucide-heart-pulse" style="font-size: 3.5rem; color: var(--brand-blue); margin-bottom: 1rem; display: inline-block;"></i>
        <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.5rem;">Welcome to HaggardTech SmartCare Pro</h2>
        <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.6; margin-bottom: 1.5rem;">You are logged in with the secure enterprise role profile: <strong style="color: var(--brand-blue);">${roleName}</strong>. Your sidebar has been dynamically restricted. You can access authorized modules via the navigation panel.</p>
        <div style="background: rgba(0,168,107,0.06); border: 1px solid rgba(0,168,107,0.2); border-radius: 8px; padding: 0.75rem 1.2rem; font-size: 0.8rem; color: var(--brand-green); display: inline-flex; align-items: center; gap: 0.5rem;">
          <span class="live-dot"></span> Role-Based Workspace Access Verified
        </div>
      </div>
    `;
  }

  // Append glowing AI Insights bar to every dashboard!
  dashboardHtml += `
    <div class="glass-card ai-insight-card animate-pulse-slow" style="background: linear-gradient(135deg, rgba(13, 72, 117, 0.05) 0%, rgba(9, 130, 62, 0.05) 100%); border: 1.5px dashed rgba(9, 130, 62, 0.3) !important; padding: 1rem; border-radius: 12px; margin-top: 1.5rem; display: flex; align-items: center; gap: 0.8rem; box-shadow: 0 0 15px rgba(9, 130, 62, 0.05);">
      <i class="lucide-sparkles" style="color: var(--brand-green); font-size: 1.25rem;"></i>
      <div style="font-size: 0.8rem; color: var(--text-main); line-height: 1.45;">
        ${getAiInsights(viewId)}
      </div>
    </div>
  `;

  wrapper.innerHTML = dashboardHtml;

  // Add click listeners to export toolbar elements
  wrapper.querySelectorAll('.btn-db-export-pdf').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Enterprise Document PDF Generator:\nSuccessfully compiled dashboard reports into PDF document [hms_dashboard_export.pdf]. Download started!');
    });
  });
  wrapper.querySelectorAll('.btn-db-export-excel').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Enterprise Excel Spreadsheet Compiler:\nExported all current dashboard metrics to Microsoft Excel format [hms_dashboard_export.xlsx]. Download started!');
    });
  });
  wrapper.querySelectorAll('.btn-db-print').forEach(btn => {
    btn.addEventListener('click', () => {
      window.print();
    });
  });
  wrapper.querySelectorAll('.btn-db-refresh-manual').forEach(btn => {
    btn.addEventListener('click', () => {
      renderActiveView(true);
    });
  });

  // Doctor consultation redirection
  wrapper.querySelectorAll('.btn-call-consult').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-pid');
      activeView = 'emr-consultation';
      localStorage.setItem('ehos_active_view', 'emr-consultation');
      localStorage.setItem('ehos_selected_patient_id', pid);
      renderSidebarMenu();
      renderActiveView();
    });
  });

  // Doctor orders shortcuts
  wrapper.querySelectorAll('.btn-shortcut-rx').forEach(btn => {
    btn.addEventListener('click', () => {
      activeView = 'emr-prescriptions';
      localStorage.setItem('ehos_active_view', 'emr-prescriptions');
      renderSidebarMenu();
      renderActiveView();
    });
  });
  wrapper.querySelectorAll('.btn-shortcut-lab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeView = 'lis-result-entry';
      localStorage.setItem('ehos_active_view', 'lis-result-entry');
      renderSidebarMenu();
      renderActiveView();
    });
  });
  wrapper.querySelectorAll('.btn-shortcut-rad').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Order radiology scan: scan requisition ticket generated and sent to radiology department!');
    });
  });

  // Nurse triage redirection
  wrapper.querySelectorAll('.btn-run-triage').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-pid');
      activeView = 'patients-register';
      localStorage.setItem('ehos_active_view', 'patients-register');
      localStorage.setItem('ehos_selected_patient_id', pid);
      renderSidebarMenu();
      renderActiveView();
    });
  });

  // Lab process sample redirection
  wrapper.querySelectorAll('.btn-run-test').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-pid');
      const lid = btn.getAttribute('data-lid');
      activeView = 'lis-result-entry';
      localStorage.setItem('ehos_active_view', 'lis-result-entry');
      localStorage.setItem('ehos_selected_patient_id', pid);
      localStorage.setItem('ehos_selected_lab_id', lid);
      renderSidebarMenu();
      renderActiveView();
    });
  });

  // Pharmacy shortcuts
  wrapper.querySelectorAll('.btn-dispense-shortcut').forEach(btn => {
    btn.addEventListener('click', () => {
      activeView = 'pharmacy-dispensing';
      localStorage.setItem('ehos_active_view', 'pharmacy-dispensing');
      renderSidebarMenu();
      renderActiveView();
    });
  });
  wrapper.querySelectorAll('.btn-restock-shortcut').forEach(btn => {
    btn.addEventListener('click', () => {
      activeView = 'pharmacy-inventory';
      localStorage.setItem('ehos_active_view', 'pharmacy-inventory');
      renderSidebarMenu();
      renderActiveView();
    });
  });

  // HR approve leave
  wrapper.querySelectorAll('.btn-approve-leave').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Leave request approved!');
      renderRoleDashboard(container, viewId);
    });
  });

  // Accountant / Cashier invoice payment redirection
  wrapper.querySelectorAll('.btn-collect-payment').forEach(btn => {
    btn.addEventListener('click', () => {
      const invId = btn.getAttribute('data-inv');
      activeView = 'billing-cashier';
      localStorage.setItem('ehos_active_view', 'billing-cashier');
      localStorage.setItem('ehos_selected_invoice_id', invId);
      renderSidebarMenu();
      renderActiveView();
    });
  });

  // Sysadmin calibrate shortcut
  wrapper.querySelectorAll('.btn-run-calibration').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Asset autocalibration checklist successfully scheduled!');
    });
  });

  // Radiology process scan shortcut
  wrapper.querySelectorAll('.btn-process-scan').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('CT Chest Scan: loading slice sequence in primary PACS frame viewer...');
    });
  });

  container.appendChild(wrapper);
  if (window.lucide) window.lucide.createIcons();
}

// Global cross-department Share Patient File & Referral modal launcher
window.openShareModal = function(patientId) {
  const patients = db.getPatients();
  const patient = patients.find(p => p.id === patientId);
  if (!patient) return;

  const existing = document.getElementById('ehos-share-referral-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'ehos-share-referral-modal';
  modal.className = 'modal-container';
  modal.style = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(2, 6, 17, 0.75);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 99999;
    padding: 1rem;
    box-sizing: border-box;
    backdrop-filter: blur(12px);
  `;

  const roles = getRbacRoles();
  const targetRoles = Object.keys(roles).filter(r => r !== 'patient' && r !== 'admin');

  modal.innerHTML = `
    <div class="glass-card animate-slide-up" style="width: 500px; padding: 2rem; background: rgba(15, 23, 42, 0.95); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; box-shadow: var(--shadow-lg); text-align: left;">
      <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
        <h3 style="color:#fff; margin:0; font-size:1.1rem; display:flex; align-items:center; gap:0.5rem;"><i class="lucide-share-2" style="color:var(--brand-blue);"></i> Share File / Refer Patient</h3>
        <button id="btn-close-share-modal" style="background:none; border:none; color:var(--text-muted); cursor:pointer;"><i class="lucide-x"></i></button>
      </div>

      <div style="margin-bottom: 1rem; background: rgba(255,255,255,0.02); padding: 0.8rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.04);">
        <p style="margin: 0; font-size: 0.75rem; color: var(--text-muted);">Patient Record:</p>
        <strong style="font-size: 0.9rem; color: #fff;">${patient.name}</strong>
        <span style="font-size: 0.75rem; color: var(--brand-blue); margin-left: 0.5rem;">(${patient.id})</span>
      </div>

      <form id="ehos-share-form" class="medical-form" style="font-size: 0.85rem; display: flex; flex-direction: column; gap: 1rem;">
        <div class="form-group">
          <label style="color: #fff; font-weight: 600; display: block; margin-bottom: 0.3rem;">Target Department / Role *</label>
          <select id="share-target-role" class="form-control select-premium" required style="width: 100%;">
            <option value="" disabled selected>Select Destination Department</option>
            ${targetRoles.map(r => `<option value="${r}">${roles[r].name}</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label style="color: #fff; font-weight: 600; display: block; margin-bottom: 0.3rem;">Share Notes & Directives *</label>
          <textarea id="share-notes" rows="4" class="form-control" placeholder="Enter clinical instructions, diagnostic referral notes, or dispatch handovers..." required style="width: 100%; border-radius: 8px; background: rgba(0,0,0,0.2); border: 1px solid var(--border-color); color: #fff; padding: 0.5rem;"></textarea>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top: 1rem;">
          <button type="button" class="btn btn-outline" id="btn-cancel-share" style="padding:0.4rem 1rem;">Cancel</button>
          <button type="submit" class="btn btn-primary" style="padding:0.4rem 1rem; display:flex; align-items:center; gap:0.4rem;"><i class="lucide-send"></i> Send Referral</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
  if (window.lucide) window.lucide.createIcons();

  const closeModal = () => modal.remove();

  modal.querySelector('#btn-close-share-modal').addEventListener('click', closeModal);
  modal.querySelector('#btn-cancel-share').addEventListener('click', closeModal);

  modal.querySelector('#ehos-share-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const targetRole = modal.querySelector('#share-target-role').value;
    const notes = modal.querySelector('#share-notes').value.trim();

    const notifications = db.getNotifications();
    const newNotif = {
      id: `NTF-${Math.floor(1000 + Math.random() * 9000)}`,
      recipient: targetRole,
      channel: 'Internal Broadcast',
      type: 'Clinical Referral',
      content: `Patient ${patient.name} (${patient.id}) referred to you: "${notes}" (From: ${getRbacRoles()[currentRole]?.name || currentRole})`,
      status: 'Delivered',
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    notifications.unshift(newNotif);
    db.set('notifications', notifications);

    const operator = localStorage.getItem('ehos_username') || currentRole;
    db.log(operator, 'Referral Shared', `Shared patient file ${patient.id} with ${targetRole} department`);

    alert(`Successfully shared patient file!\nReferral routed to the ${roles[targetRole].name} department inbox.`);
    closeModal();

    window.dispatchEvent(new CustomEvent('ehos_state_change'));
  });
};

// Global event delegation for all patient share buttons
document.addEventListener('click', (e) => {
  const shareBtn = e.target.closest('.btn-share-patient');
  if (shareBtn) {
    e.preventDefault();
    const pid = shareBtn.getAttribute('data-pid');
    if (pid) window.openShareModal(pid);
  }
});
