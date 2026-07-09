// EHOS Document & PDF Management System (DMS)
import { db } from '../mockData.js?v=3';

export function renderDMS(container) {
  const activeView = localStorage.getItem('ehos_active_view') || 'dms-dashboard';
  const currentRole = localStorage.getItem('ehos_active_role') || 'admin';
  const tenants = db.getDmsTenants();
  const documents = db.getDmsDocuments();

  // Selected tenant context (falls back to active hospital config)
  let activeTenantId = localStorage.getItem('ehos_dms_active_tenant') || 'HSP-001';
  let activeTenant = tenants.find(t => t.id === activeTenantId) || tenants[0];

  // Load template designer state
  const defaultSettings = {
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
    primaryColor: activeTenant.primaryColor || '#00A86B'
  };

  if (!localStorage.getItem('ehos_dms_designer_settings')) {
    localStorage.setItem('ehos_dms_designer_settings', JSON.stringify(defaultSettings));
  }
  const settings = JSON.parse(localStorage.getItem('ehos_dms_designer_settings'));

  // DMS sub-navigation header tabs
  const subNavHtml = `
    <div class="dashboard-sub-nav" style="margin-bottom: 1.5rem; display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
      <button class="btn btn-sm ${activeView === 'dms-dashboard' ? 'btn-primary' : 'btn-outline'}" data-dms-view="dms-dashboard">
        <i class="lucide-layout-dashboard"></i> Document Dashboard
      </button>
      <button class="btn btn-sm ${activeView === 'dms-branding' ? 'btn-primary' : 'btn-outline'}" data-dms-view="dms-branding">
        <i class="lucide-building-2"></i> Tenant Branding
      </button>
      <button class="btn btn-sm ${activeView === 'dms-designer' ? 'btn-primary' : 'btn-outline'}" data-dms-view="dms-designer">
        <i class="lucide-file-cog"></i> Template Designer
      </button>
      <button class="btn btn-sm ${activeView === 'dms-archive' ? 'btn-primary' : 'btn-outline'}" data-dms-view="dms-archive">
        <i class="lucide-archive"></i> Document Archive
      </button>
      <button class="btn btn-sm ${activeView === 'dms-verify' ? 'btn-primary' : 'btn-outline'}" data-dms-view="dms-verify">
        <i class="lucide-qr-code"></i> Verification Hub
      </button>
    </div>
  `;

  // -------------------------------------------------------------
  // VIEW 1: DOCUMENT DASHBOARD
  // -------------------------------------------------------------
  if (activeView === 'dms-dashboard') {
    const verifiedCount = documents.filter(d => d.status === 'Verified').length;
    const archivedCount = documents.filter(d => d.status === 'Archived').length;

    container.innerHTML = `
      <div class="dms-module animate-fade-in" style="font-size: 0.85rem;">
        ${subNavHtml}

        <!-- Top Metrics Cards -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="glass-card" style="padding: 1.2rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 42px; height: 42px; border-radius: 8px; background: rgba(59,130,246,0.1); display: flex; align-items: center; justify-content: center; color: var(--brand-blue);">
              <i class="lucide-file-text" style="font-size: 1.5rem;"></i>
            </div>
            <div>
              <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight:700;">Total Generated</span>
              <h3 style="margin: 0.2rem 0 0; font-size: 1.4rem; color: #fff; font-weight: 700;">${documents.length}</h3>
            </div>
          </div>

          <div class="glass-card" style="padding: 1.2rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 42px; height: 42px; border-radius: 8px; background: rgba(9,130,62,0.1); display: flex; align-items: center; justify-content: center; color: var(--brand-green);">
              <i class="lucide-shield-check" style="font-size: 1.5rem;"></i>
            </div>
            <div>
              <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight:700;">Verified Authenticity</span>
              <h3 style="margin: 0.2rem 0 0; font-size: 1.4rem; color: #fff; font-weight: 700;">${verifiedCount}</h3>
            </div>
          </div>

          <div class="glass-card" style="padding: 1.2rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 42px; height: 42px; border-radius: 8px; background: rgba(255,183,77,0.1); display: flex; align-items: center; justify-content: center; color: #FFA726;">
              <i class="lucide-archive" style="font-size: 1.5rem;"></i>
            </div>
            <div>
              <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight:700;">Archived Records</span>
              <h3 style="margin: 0.2rem 0 0; font-size: 1.4rem; color: #fff; font-weight: 700;">${archivedCount}</h3>
            </div>
          </div>

          <div class="glass-card" style="padding: 1.2rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 42px; height: 42px; border-radius: 8px; background: rgba(239,83,80,0.1); display: flex; align-items: center; justify-content: center; color: #EF5350;">
              <i class="lucide-history" style="font-size: 1.5rem;"></i>
            </div>
            <div>
              <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight:700;">Version Track Ratio</span>
              <h3 style="margin: 0.2rem 0 0; font-size: 1.4rem; color: #fff; font-weight: 700;">100%</h3>
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 2.2fr 1.8fr; gap: 1.5rem;">
          
          <!-- Column 1: Document Quick Generator -->
          <div class="glass-card">
            <div class="card-header">
              <h3><i class="lucide-printer"></i> Document Templates Generator</h3>
            </div>
            <p class="card-desc">Instantly compile formatted clinical and finance documents aligned to the active tenant's headers and stamps.</p>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1.2rem;">
              <div class="dms-template-box" data-doc-type="Patient Registration Form" style="border: 1px solid var(--border-color); padding: 1rem; border-radius: 6px; cursor: pointer; background: rgba(255,255,255,0.01); text-align: center; transition: transform 0.2s;">
                <i class="lucide-user-plus" style="font-size: 1.8rem; color: var(--brand-blue);"></i>
                <strong style="display:block; margin-top:0.5rem; color:#fff;">Patient Registration</strong>
              </div>

              <div class="dms-template-box" data-doc-type="Lab Result Report" style="border: 1px solid var(--border-color); padding: 1rem; border-radius: 6px; cursor: pointer; background: rgba(255,255,255,0.01); text-align: center; transition: transform 0.2s;">
                <i class="lucide-test-tube" style="font-size: 1.8rem; color: var(--brand-green);"></i>
                <strong style="display:block; margin-top:0.5rem; color:#fff;">Lab Diagnostics Report</strong>
              </div>

              <div class="dms-template-box" data-doc-type="Prescription" style="border: 1px solid var(--border-color); padding: 1rem; border-radius: 6px; cursor: pointer; background: rgba(255,255,255,0.01); text-align: center; transition: transform 0.2s;">
                <i class="lucide-pill" style="font-size: 1.8rem; color: #a78bfa;"></i>
                <strong style="display:block; margin-top:0.5rem; color:#fff;">Prescription Slip</strong>
              </div>

              <div class="dms-template-box" data-doc-type="Invoice" style="border: 1px solid var(--border-color); padding: 1rem; border-radius: 6px; cursor: pointer; background: rgba(255,255,255,0.01); text-align: center; transition: transform 0.2s;">
                <i class="lucide-receipt" style="font-size: 1.8rem; color: #fb7185;"></i>
                <strong style="display:block; margin-top:0.5rem; color:#fff;">Finance Invoice Receipt</strong>
              </div>
            </div>

            <!-- Custom Document Compiler Form -->
            <form id="dms-quick-gen-form" style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
              <h4 style="color:#fff; margin-bottom:0.8rem;"><i class="lucide-edit-3"></i> Quick Manual Document Compiler</h4>
              <div class="form-row">
                <div class="form-group">
                  <label>Document Category</label>
                  <select id="gen-doc-type" class="form-control select-premium">
                    <option value="Patient Registration Form">Patient Registration Form</option>
                    <option value="Lab Result Report">Lab Result Report</option>
                    <option value="Prescription">Prescription Slip</option>
                    <option value="Invoice">Finance Invoice</option>
                    <option value="Payslip">HR Payslip</option>
                    <option value="Purchase Order">Purchase Order</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Patient Reference Name</label>
                  <input type="text" id="gen-patient-name" placeholder="e.g. Mukasa Sharon" required class="form-control">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Signing Doctor / Professional</label>
                  <input type="text" id="gen-doctor-name" value="${activeTenant.id === 'HSP-001' ? 'Dr. Sarah Nabatanzi' : (activeTenant.id === 'HSP-002' ? 'Dr. James Ochen' : 'Dr. Allen Nakintu')}" readonly class="form-control" style="background:rgba(255,255,255,0.02);">
                </div>
                <div class="form-group">
                  <label>Issuing Hospital / Node</label>
                  <select id="gen-tenant-id" class="form-control">
                    ${tenants.map(t => `<option value="${t.id}" ${t.id === activeTenantId ? 'selected' : ''}>${t.name}</option>`).join('')}
                  </select>
                </div>
              </div>
              <button type="submit" class="btn btn-sm btn-primary w-full mt-2"><i class="lucide-wand2"></i> Generate & Sign Document</button>
            </form>
          </div>

          <!-- Column 2: Recent Document logs -->
          <div class="glass-card" style="display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div class="card-header">
                <h3><i class="lucide-activity"></i> Recent Generation Log</h3>
              </div>
              <p class="card-desc">Security audit trace of digital signature and stamp operations.</p>
              
              <div style="margin-top:1.2rem; display:flex; flex-direction:column; gap:0.8rem; max-height: 250px; overflow-y:auto;">
                ${documents.slice(-4).reverse().map(doc => `
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:0.5rem;">
                    <div>
                      <strong style="color:#fff; display:block;">${doc.type} (${doc.id})</strong>
                      <span style="font-size:0.7rem; color:var(--text-muted);">Patient: ${doc.patientName} | By: ${doc.createdBy}</span>
                    </div>
                    <span class="badge badge-outline" style="font-size:0.65rem;">v${doc.version}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Auto-branding warning notice -->
            <div style="background: rgba(0, 168, 107, 0.05); border: 1px solid rgba(0, 168, 107, 0.15); border-radius: 6px; padding: 0.8rem; font-size: 0.75rem; color: var(--brand-green); line-height: 1.4; margin-top: 1rem;">
              <i class="lucide-shield-alert" style="vertical-align: middle; margin-right: 0.3rem;"></i> <strong>Dynamic Multi-Tenancy Active:</strong> Documents automatically load their specific hospital's signatures and seal profiles dynamically without requiring manual template coding.
            </div>
          </div>

        </div>
      </div>
    `;

    // Bind Template Click Compiler triggers
    container.querySelectorAll('.dms-template-box').forEach(box => {
      box.addEventListener('click', () => {
        const type = box.getAttribute('data-doc-type');
        container.querySelector('#gen-doc-type').value = type;
        container.querySelector('#gen-patient-name').value = 'Kintu Moses';
        container.querySelector('#dms-quick-gen-form').dispatchEvent(new Event('submit'));
      });
    });

    // Bind custom compiler submit
    const genForm = container.querySelector('#dms-quick-gen-form');
    if (genForm) {
      genForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = container.querySelector('#gen-doc-type').value;
        const patientName = container.querySelector('#gen-patient-name').value;
        const doctorName = container.querySelector('#gen-doctor-name').value;
        const tenantId = container.querySelector('#gen-tenant-id').value;

        const newDoc = db.generateDmsDocument({ type, patientName, doctorName, tenantId }, localStorage.getItem('ehos_username') || 'admin');
        
        alert(`Document ${newDoc.id} generated successfully!\nCryptographic signature and active hospital stamp appended.`);
        
        // Go to Archive
        localStorage.setItem('ehos_active_view', 'dms-archive');
        renderDMS(container);
      });
    }

    // Switch doctor name on issuing hospital switch
    const tenantSelector = container.querySelector('#gen-tenant-id');
    if (tenantSelector) {
      tenantSelector.addEventListener('change', () => {
        const tId = tenantSelector.value;
        const activeT = tenants.find(t => t.id === tId) || tenants[0];
        const docNameInput = container.querySelector('#gen-doctor-name');
        if (docNameInput) {
          docNameInput.value = tId === 'HSP-001' ? 'Dr. Sarah Nabatanzi' : (tId === 'HSP-002' ? 'Dr. James Ochen' : 'Dr. Allen Nakintu');
        }
      });
    }
  }

  // -------------------------------------------------------------
  // VIEW 2: TENANT BRANDING CONFIGURATION
  // -------------------------------------------------------------
  else if (activeView === 'dms-branding') {
    container.innerHTML = `
      <div class="dms-module animate-fade-in" style="font-size: 0.85rem;">
        ${subNavHtml}

        <div style="display: grid; grid-template-columns: 2.2fr 1.8fr; gap: 1.5rem;">
          
          <!-- Hospital profile parameters form -->
          <div class="glass-card">
            <div class="card-header">
              <h3><i class="lucide-settings-2"></i> Hospital Branding Manager</h3>
            </div>
            <p class="card-desc">Configure details for hospital receipts, laboratory templates, and administrative letterheads.</p>
            
            <div class="form-group" style="margin-bottom: 1.2rem;">
              <label>Select hospital Profile to Customize</label>
              <select id="select-brand-hospital" class="form-control select-premium">
                ${tenants.map(t => `<option value="${t.id}" ${t.id === activeTenantId ? 'selected' : ''}>${t.name} (${t.id})</option>`).join('')}
              </select>
            </div>

            <form id="dms-branding-form" style="border-top:1px solid var(--border-color); padding-top:1.2rem;">
              <div class="form-row">
                <div class="form-group">
                  <label>Official Hospital Name *</label>
                  <input type="text" id="brand-name" required value="${activeTenant.name}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Hospital Slogan / Tagline</label>
                  <input type="text" id="brand-slogan" value="${activeTenant.slogan}" class="form-control">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Physical Address *</label>
                  <input type="text" id="brand-address" required value="${activeTenant.address}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Postal Address Box</label>
                  <input type="text" id="brand-postal" value="${activeTenant.postal}" class="form-control">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Official Telephone Number *</label>
                  <input type="tel" id="brand-phone" required value="${activeTenant.phone}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Email Address</label>
                  <input type="email" id="brand-email" value="${activeTenant.email}" class="form-control">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>TIN Tax Registration Number</label>
                  <input type="text" id="brand-tin" value="${activeTenant.tin}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Ministry of Health License No *</label>
                  <input type="text" id="brand-moh" required value="${activeTenant.mohLicense}" class="form-control">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Official Logo URL</label>
                  <input type="url" id="brand-logo-url" value="${activeTenant.logo || activeTenant.logoUrl || '/logo.png'}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Official Stamp Image URL</label>
                  <input type="url" id="brand-stamp-url" value="${activeTenant.stamp}" class="form-control">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Clinician Signature Image URL</label>
                  <input type="url" id="brand-sig-url" value="${activeTenant.signature}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Accent Brand Color (Hex)</label>
                  <input type="color" id="brand-color" value="${activeTenant.primaryColor || '#00A86B'}" class="form-control" style="height: 38px; padding: 2px;">
                </div>
              </div>

              <div class="form-actions mt-3">
                <button type="submit" class="btn btn-primary"><i class="lucide-save"></i> Save Hospital Configurations</button>
              </div>
            </form>
          </div>

          <!-- Column 2: Logo and Stamp previews -->
          <div class="glass-card" style="display: flex; flex-direction: column; gap: 1.5rem;">
            <div class="card-header">
              <h3>Hospital Stamp & Signature Preview</h3>
            </div>
            
            <div style="text-align: center; background: rgba(0,0,0,0.2); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.5rem; position: relative; overflow: hidden;">
              <div style="font-size: 0.65rem; color: var(--text-muted); position: absolute; top: 5px; left: 5px;">ACTIVE LOGO</div>
              <div style="width: 80px; height: 80px; border-radius: 50%; background: #ffffff; padding: 5px; display: inline-flex; align-items: center; justify-content: center; border: 1.5px solid var(--border-color); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); margin-bottom: 0.5rem;">
                <img src="${activeTenant.logo || activeTenant.logoUrl || '/logo.png'}" alt="Logo preview" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
              </div>
              <h4 style="color:#fff; margin:0.3rem 0 0.1rem;">${activeTenant.name}</h4>
              <span style="font-style: italic; font-size: 0.75rem; color: var(--text-muted); display: block;">"${activeTenant.slogan}"</span>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div style="text-align: center; border: 1px solid var(--border-color); border-radius: 6px; padding: 1rem; background: rgba(0,0,0,0.15); display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <span style="font-size: 0.65rem; color: var(--text-muted); display:block; margin-bottom:0.4rem;">OFFICIAL SEAL / STAMP</span>
                <div style="width: 70px; height: 70px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #fff; padding: 2px;">
                  <img src="${activeTenant.stamp}" alt="Stamp Preview" style="width: 100%; height: 100%; object-fit: contain;">
                </div>
              </div>

              <div style="text-align: center; border: 1px solid var(--border-color); border-radius: 6px; padding: 1rem; background: rgba(0,0,0,0.15); display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <span style="font-size: 0.65rem; color: var(--text-muted); display:block; margin-bottom:0.4rem;">DIGITAL SIGNATURE</span>
                <div style="width: 90px; height: 40px; background: rgba(255,255,255,0.02); border: 1px dashed var(--border-color); border-radius: 4px; padding: 2px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
                  <img src="${activeTenant.signature}" alt="Sig Preview" style="width: 100%; height: 100%; object-fit: contain; filter: invert(var(--dark-mode-invert, 0));">
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    `;

    // Swap active tenant configuration
    const brandHospital = container.querySelector('#select-brand-hospital');
    if (brandHospital) {
      brandHospital.addEventListener('change', () => {
        localStorage.setItem('ehos_dms_active_tenant', brandHospital.value);
        renderDMS(container);
      });
    }

    // Submit branding updates
    const brandForm = container.querySelector('#dms-branding-form');
    if (brandForm) {
      brandForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const updated = {
          name: container.querySelector('#brand-name').value,
          slogan: container.querySelector('#brand-slogan').value,
          address: container.querySelector('#brand-address').value,
          postal: container.querySelector('#brand-postal').value,
          phone: container.querySelector('#brand-phone').value,
          email: container.querySelector('#brand-email').value,
          tin: container.querySelector('#brand-tin').value,
          mohLicense: container.querySelector('#brand-moh').value,
          logo: container.querySelector('#brand-logo-url').value,
          logoUrl: container.querySelector('#brand-logo-url').value,
          stamp: container.querySelector('#brand-stamp-url').value,
          signature: container.querySelector('#brand-sig-url').value,
          primaryColor: container.querySelector('#brand-color').value
        };

        db.updateDmsTenant(activeTenantId, updated);
        
        // Sync application logo if current active hospital
        if (activeTenantId === 'HSP-001') {
          localStorage.setItem('ehos_logo_url', updated.logo);
        }

        alert(`Hospital metadata updated successfully!\nApplying changes dynamically to all document headers.`);
        renderDMS(container);
      });
    }
  }

  // -------------------------------------------------------------
  // VIEW 3: TEMPLATE DESIGNER
  // -------------------------------------------------------------
  else if (activeView === 'dms-designer') {
    container.innerHTML = `
      <div class="dms-module animate-fade-in" style="font-size: 0.85rem;">
        ${subNavHtml}

        <div style="display: grid; grid-template-columns: 1.8fr 2.2fr; gap: 1.5rem;">
          
          <!-- Designer control parameters card -->
          <div class="glass-card">
            <div class="card-header">
              <h3><i class="lucide-layout"></i> Visual Layout Designer</h3>
            </div>
            <p class="card-desc">Drag and customize headers, footers, stamps, and margins without writing code.</p>
            
            <form id="dms-settings-form" style="margin-top: 1.2rem; display: flex; flex-direction: column; gap: 1rem;">
              <div class="form-row">
                <div class="form-group">
                  <label>Paper Size</label>
                  <select id="sett-paper-size" class="form-control">
                    <option value="A4" ${settings.paperSize === 'A4' ? 'selected' : ''}>A4 Portrait</option>
                    <option value="Letter" ${settings.paperSize === 'Letter' ? 'selected' : ''}>US Letter</option>
                    <option value="Legal" ${settings.paperSize === 'Legal' ? 'selected' : ''}>US Legal</option>
                    <option value="Thermal Receipt" ${settings.paperSize === 'Thermal Receipt' ? 'selected' : ''}>80mm Thermal Receipt</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Orientation</label>
                  <select id="sett-orientation" class="form-control">
                    <option value="portrait" ${settings.orientation === 'portrait' ? 'selected' : ''}>Portrait</option>
                    <option value="landscape" ${settings.orientation === 'landscape' ? 'selected' : ''}>Landscape</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Logo Placement</label>
                  <select id="sett-logo-pos" class="form-control">
                    <option value="top-left" ${settings.logoPosition === 'top-left' ? 'selected' : ''}>Top Left</option>
                    <option value="top-center" ${settings.logoPosition === 'top-center' ? 'selected' : ''}>Top Center</option>
                    <option value="top-right" ${settings.logoPosition === 'top-right' ? 'selected' : ''}>Top Right</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Font Family</label>
                  <select id="sett-font" class="form-control">
                    <option value="Inter" ${settings.fontFamily === 'Inter' ? 'selected' : ''}>Inter (Modern Sans)</option>
                    <option value="Space Grotesk" ${settings.fontFamily === 'Space Grotesk' ? 'selected' : ''}>Space Grotesk</option>
                    <option value="Courier New" ${settings.fontFamily === 'Courier New' ? 'selected' : ''}>Courier New (Receipt)</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Watermark text</label>
                  <input type="text" id="sett-watermark-text" value="${settings.watermarkText}" class="form-control">
                </div>
                <div class="form-group">
                  <label>Margins Scale</label>
                  <select id="sett-margins" class="form-control">
                    <option value="narrow" ${settings.margins === 'narrow' ? 'selected' : ''}>Narrow (0.5 in)</option>
                    <option value="normal" ${settings.margins === 'normal' ? 'selected' : ''}>Normal (1 in)</option>
                    <option value="wide" ${settings.margins === 'wide' ? 'selected' : ''}>Wide (1.5 in)</option>
                  </select>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.8rem; border-top:1px solid var(--border-color); padding-top:1rem; font-size: 0.75rem;">
                <label style="display:flex; align-items:center; gap:0.4rem; color:#fff; cursor:pointer;">
                  <input type="checkbox" id="sett-show-logo" ${settings.showLogo ? 'checked' : ''}> Show Hospital Logo
                </label>
                <label style="display:flex; align-items:center; gap:0.4rem; color:#fff; cursor:pointer;">
                  <input type="checkbox" id="sett-show-watermark" ${settings.showWatermark ? 'checked' : ''}> Enable Watermark
                </label>
                <label style="display:flex; align-items:center; gap:0.4rem; color:#fff; cursor:pointer;">
                  <input type="checkbox" id="sett-show-stamp" ${settings.showStamp ? 'checked' : ''}> Include Official Stamp
                </label>
                <label style="display:flex; align-items:center; gap:0.4rem; color:#fff; cursor:pointer;">
                  <input type="checkbox" id="sett-show-signature" ${settings.showSignature ? 'checked' : ''}> Include Signature
                </label>
              </div>

              <button type="submit" class="btn btn-sm btn-primary w-full mt-2"><i class="lucide-check-circle"></i> Save Template parameters</button>
            </form>
          </div>

          <!-- Column 2: Live sheet print preview layout -->
          <div style="display:flex; flex-direction:column; gap:0.8rem; align-items:center;">
            <span style="font-weight:700; color: var(--text-muted); font-size: 0.75rem;"><i class="lucide-eye"></i> LIVE PREVIEW GRID (A4 SHEET)</span>
            
            <!-- Virtual sheet representation -->
            <div id="sett-live-sheet" class="glass-card" style="width: 320px; min-height: 440px; background: #ffffff; color: #000; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); padding: 1.5rem; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; border-radius: 6px; font-family: ${settings.fontFamily}; position: relative; overflow: hidden; transform: scale(1); transition: transform 0.2s;">
              
              <!-- Watermark text -->
              ${settings.showWatermark ? `
                <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 1.8rem; font-weight: 900; color: rgba(0,0,0,0.05); pointer-events: none; white-space: nowrap; user-select: none; letter-spacing: 2px;">
                  ${settings.watermarkText}
                </div>
              ` : ''}

              <!-- Header Block -->
              <div style="border-bottom: 2px solid ${settings.primaryColor}; padding-bottom: 0.5rem; display: flex; flex-direction: ${settings.logoPosition === 'top-right' ? 'row-reverse' : (settings.logoPosition === 'top-center' ? 'column' : 'row')}; justify-content: space-between; align-items: center;">
                ${settings.showLogo ? `
                  <div style="width: 44px; height: 44px; border-radius: 50%; overflow: hidden; border: 1px solid #ddd; background: #fff; padding: 2px;">
                    <img src="${activeTenant.logo || activeTenant.logoUrl || '/logo.png'}" style="width: 100%; height: 100%; object-fit: cover;">
                  </div>
                ` : '<div></div>'}
                <div style="text-align: ${settings.logoPosition === 'top-center' ? 'center' : (settings.logoPosition === 'top-right' ? 'left' : 'right')};">
                  <h4 style="margin: 0; font-size: 0.8rem; font-weight: 800; color: #1e293b;">${activeTenant.name}</h4>
                  <span style="font-size: 0.55rem; color: #64748b; font-style: italic;">"${activeTenant.slogan}"</span>
                </div>
              </div>

              <!-- Dummy Body Content layout -->
              <div style="flex-grow: 1; padding: 1rem 0; font-size: 0.65rem; color: #334155; display:flex; flex-direction:column; gap:0.5rem;">
                <div style="display:flex; justify-content:space-between; font-weight:700; border-bottom:1px solid #e2e8f0; padding-bottom:0.2rem;">
                  <span>PATIENT: Kintu Moses</span>
                  <span>ID: PT-2026-0001</span>
                </div>
                <div style="line-height: 1.4;">
                  <strong>Prescribed Medications:</strong><br/>
                  - Coartem 20/120mg (dispense 24 tablets)<br/>
                  - Paracetamol 500mg (dispense 10 tablets)<br/>
                </div>
                <div style="margin-top:0.4rem; font-size:0.55rem; color:#64748b; line-height:1.3;">
                  <strong>Doctor Consult notes:</strong> Patient presented high temperature (38.8°C) and joint pains. Diagnosed positive Malaria. Dispatched to pharmacy for antimalarial treatment.
                </div>
              </div>

              <!-- Footer Block Signatures -->
              <div style="border-top: 1px solid #e2e8f0; padding-top: 0.5rem; display: flex; justify-content: space-between; align-items: flex-end;">
                <div>
                  ${settings.showSignature ? `
                    <div style="width: 60px; height: 25px; border-bottom: 1px solid #94a3b8; display:flex; align-items:center; justify-content:center;">
                      <img src="${activeTenant.signature}" style="max-width:100%; max-height:100%; filter: none;">
                    </div>
                    <span style="font-size: 0.5rem; color: #64748b;">Medical Sign-off</span>
                  ` : ''}
                </div>

                <!-- QR verify badge -->
                <div style="width: 32px; height: 32px;">
                  <svg viewBox="0 0 100 100" style="width:100%; height:100%;">
                    <rect x="0" y="0" width="100" height="100" fill="#fff" />
                    <rect x="10" y="10" width="20" height="20" fill="#000" />
                    <rect x="70" y="10" width="20" height="20" fill="#000" />
                    <rect x="10" y="70" width="20" height="20" fill="#000" />
                    <rect x="35" y="35" width="30" height="30" fill="#000" />
                  </svg>
                </div>

                <div>
                  ${settings.showStamp ? `
                    <div style="width: 34px; height: 34px; border-radius: 50%; overflow:hidden; border: 1px dashed rgba(239,83,80,0.3); display:flex; align-items:center; justify-content:center; background:#fff;">
                      <img src="${activeTenant.stamp}" style="width: 80%; height: 80%; object-fit:contain;">
                    </div>
                    <span style="font-size: 0.5rem; color: #64748b; display:block; text-align:center;">Official Seal</span>
                  ` : ''}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    `;

    // Bind Designer Parameter submits
    const settForm = container.querySelector('#dms-settings-form');
    if (settForm) {
      settForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const updated = {
          paperSize: container.querySelector('#sett-paper-size').value,
          orientation: container.querySelector('#sett-orientation').value,
          margins: container.querySelector('#sett-margins').value,
          logoPosition: container.querySelector('#sett-logo-pos').value,
          fontFamily: container.querySelector('#sett-font').value,
          watermarkText: container.querySelector('#sett-watermark-text').value,
          showLogo: container.querySelector('#sett-show-logo').checked,
          showWatermark: container.querySelector('#sett-show-watermark').checked,
          showStamp: container.querySelector('#sett-show-stamp').checked,
          showSignature: container.querySelector('#sett-show-signature').checked,
          primaryColor: settings.primaryColor
        };

        localStorage.setItem('ehos_dms_designer_settings', JSON.stringify(updated));
        alert('Template custom configurations saved successfully!\nApplying formatting rules to previews.');
        renderDMS(container);
      });
    }
  }

  // -------------------------------------------------------------
  // VIEW 4: DOCUMENT ARCHIVE
  // -------------------------------------------------------------
  else if (activeView === 'dms-archive') {
    // Advanced filtering state
    const searchVal = localStorage.getItem('ehos_dms_search') || '';
    const typeVal = localStorage.getItem('ehos_dms_filter_type') || 'all';

    const filteredDocs = documents.filter(doc => {
      const matchSearch = doc.id.toLowerCase().includes(searchVal.toLowerCase()) || 
                          doc.patientName.toLowerCase().includes(searchVal.toLowerCase()) ||
                          doc.doctorName.toLowerCase().includes(searchVal.toLowerCase());
      const matchType = typeVal === 'all' || doc.type === typeVal;
      return matchSearch && matchType;
    });

    container.innerHTML = `
      <div class="dms-module animate-fade-in" style="font-size: 0.85rem;">
        ${subNavHtml}

        <div class="glass-card">
          <div class="card-header" style="justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.8rem;">
            <div>
              <h3><i class="lucide-folder-open"></i> Enterprise Document Archive</h3>
              <p class="card-desc" style="margin: 0.2rem 0 0;">Browse system generated clinical records, invoices, and audit logs.</p>
            </div>
          </div>

          <!-- Advanced Filters Bar -->
          <div style="display: flex; gap: 0.8rem; margin-top: 1rem; flex-wrap: wrap;">
            <input type="text" id="archive-search" placeholder="Search by ID, patient, doctor..." value="${searchVal}" class="form-control" style="width: 250px;">
            <select id="archive-filter-type" class="form-control" style="width: 200px;">
              <option value="all" ${typeVal === 'all' ? 'selected' : ''}>All Document Types</option>
              <option value="Patient Registration Form" ${typeVal === 'Patient Registration Form' ? 'selected' : ''}>Patient Registration Form</option>
              <option value="Lab Result Report" ${typeVal === 'Lab Result Report' ? 'selected' : ''}>Lab Result Report</option>
              <option value="Prescription" ${typeVal === 'Prescription' ? 'selected' : ''}>Prescription Slip</option>
              <option value="Invoice" ${typeVal === 'Invoice' ? 'selected' : ''}>Finance Invoice</option>
              <option value="Payslip" ${typeVal === 'Payslip' ? 'selected' : ''}>HR Payslip</option>
            </select>
            <button class="btn btn-outline" id="btn-clear-archive-filters">Reset</button>
          </div>

          <!-- Document Catalog Table -->
          <div class="table-container" style="margin-top: 1.2rem;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Doc ID</th>
                  <th>Document Type</th>
                  <th>Patient Target</th>
                  <th>Issuing Clinician</th>
                  <th>Generated Date</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${filteredDocs.length === 0 ? `
                  <tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No archived documents match search parameters.</td></tr>
                ` : filteredDocs.map(doc => `
                  <tr>
                    <td><strong>${doc.id}</strong></td>
                    <td style="font-weight: 700;">${doc.type}</td>
                    <td>${doc.patientName}</td>
                    <td>${doc.doctorName}</td>
                    <td>${new Date(doc.createdAt).toLocaleString()}</td>
                    <td><span class="badge-shelf">v${doc.version}</span></td>
                    <td>
                      <span class="badge ${doc.status === 'Verified' ? 'badge-success' : 'badge-outline'}" style="font-size:0.65rem;">
                        ${doc.status}
                      </span>
                    </td>
                    <td>
                      <div style="display:flex; gap:0.3rem;">
                        <button class="btn btn-xs btn-primary btn-view-doc" data-id="${doc.id}">
                          <i class="lucide-eye"></i> View PDF
                        </button>
                        <button class="btn btn-xs btn-outline btn-doc-history" data-id="${doc.id}">
                          Compare
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- PDF Previewer Modal -->
      <div id="pdf-preview-modal" class="modal-container hidden">
        <div class="modal-content glass-card" style="width: 580px; padding: 2rem; max-height:90vh; overflow-y:auto;">
          <div class="modal-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center;">
            <h3 id="preview-modal-title" style="margin: 0; color: #fff;">Document PDF View</h3>
            <div style="display:flex; gap:0.4rem;">
              <button class="btn btn-xs btn-outline" id="btn-ai-translate"><i class="lucide-languages"></i> Translate</button>
              <button class="btn btn-xs btn-outline" id="btn-ai-summary"><i class="lucide-brain"></i> AI Summary</button>
              <button class="btn-close-modal"><i class="lucide-x"></i></button>
            </div>
          </div>

          <!-- Document A4 Sheet Simulation -->
          <div id="pdf-view-a4-sheet" style="background:#fff; color:#000; padding:2rem; border-radius:6px; margin: 1.5rem 0; font-family:${settings.fontFamily}; min-height:480px; display:flex; flex-direction:column; justify-content:space-between; position:relative; box-sizing:border-box;">
            <!-- Watermark -->
            ${settings.showWatermark ? `<div style="position: absolute; top:50%; left:50%; transform:translate(-50%, -50%) rotate(-45deg); font-size: 2.2rem; font-weight:900; color:rgba(0,0,0,0.04); pointer-events:none; white-space:nowrap;">${settings.watermarkText}</div>` : ''}

            <div id="pdf-sheet-header" style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid ${settings.primaryColor}; padding-bottom:0.8rem; margin-bottom:1rem;">
              <div id="pdf-sheet-logo-placeholder"></div>
              <div style="text-align:right;">
                <h4 id="pdf-hospital-name" style="margin:0; font-size:0.9rem; font-weight:800; color:#1e293b;">Hospital</h4>
                <span id="pdf-hospital-slogan" style="font-size:0.6rem; color:#64748b; font-style:italic;">Slogan</span>
              </div>
            </div>

            <!-- PDF Body content dynamically populated -->
            <div id="pdf-sheet-body" style="flex-grow:1; font-size:0.75rem; color:#334155; line-height:1.45; display:flex; flex-direction:column; gap:0.8rem;">
              <!-- Populated via Javascript -->
            </div>

            <div style="border-top:1px solid #e2e8f0; padding-top:0.8rem; margin-top:1.2rem; display:flex; justify-content:space-between; align-items:flex-end;">
              <div>
                <div id="pdf-sheet-signature-placeholder"></div>
                <span style="font-size:0.55rem; color:#64748b; display:block;">Digital Signature Sign-off</span>
              </div>

              <!-- Verification QR -->
              <div style="text-align:center;">
                <div style="width: 44px; height: 44px; margin:0 auto 0.2rem;">
                  <svg viewBox="0 0 100 100" style="width:100%; height:100%;">
                    <rect x="0" y="0" width="100" height="100" fill="#fff" />
                    <rect x="10" y="10" width="20" height="20" fill="#000" />
                    <rect x="70" y="10" width="20" height="20" fill="#000" />
                    <rect x="10" y="70" width="20" height="20" fill="#000" />
                    <rect x="35" y="35" width="30" height="30" fill="#000" />
                  </svg>
                </div>
                <span style="font-size:0.5rem; color:#64748b;">Verify QR Secure</span>
              </div>

              <div>
                <div id="pdf-sheet-stamp-placeholder"></div>
                <span style="font-size:0.55rem; color:#64748b; display:block; text-align:center;">Official Stamp</span>
              </div>
            </div>
          </div>

          <!-- Document Action Controls -->
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="font-size:0.75rem; color:var(--text-muted);">
              Printed: <strong id="pdf-print-count">0</strong> times | Downloaded: <strong>1</strong>
            </div>
            <div style="display:flex; gap:0.4rem;">
              <button class="btn btn-sm btn-outline" id="btn-print-mock"><i class="lucide-printer"></i> Print</button>
              <button class="btn btn-sm btn-primary" id="btn-download-mock"><i class="lucide-download"></i> Download PDF</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Version Compare Modal dialog -->
      <div id="version-compare-modal" class="modal-container hidden">
        <div class="modal-content glass-card" style="width: 500px; padding: 2rem;">
          <div class="modal-header">
            <h3><i class="lucide-git-branch"></i> Version History & Audit Trail</h3>
            <button class="btn-close-modal"><i class="lucide-x"></i></button>
          </div>
          
          <div style="margin-top: 1.2rem; display:flex; flex-direction:column; gap:0.8rem; font-size:0.8rem; max-height:280px; overflow-y:auto; padding-right:0.3rem;">
            <!-- Versions log list -->
            <div id="dms-versions-list" style="display:flex; flex-direction:column; gap:0.6rem;"></div>
          </div>

          <div style="margin-top: 1.5rem; border-top:1px solid var(--border-color); padding-top:1rem;">
            <h4 style="color:#fff; margin-bottom:0.6rem;"><i class="lucide-edit-2"></i> Commit New Revision Edit</h4>
            <form id="dms-revision-form" style="display:flex; flex-direction:column; gap:0.8rem; font-size:0.8rem;">
              <input type="hidden" id="rev-doc-id">
              <div class="form-group">
                <label>Change Log / Comment *</label>
                <input type="text" id="rev-comment" required placeholder="e.g. Added corrected dosage, verified consult check." class="form-control">
              </div>
              <button type="submit" class="btn btn-sm btn-primary">Commit Revision v(N+1)</button>
            </form>
          </div>
        </div>
      </div>
    `;

    // Bind filters
    const searchInput = container.querySelector('#archive-search');
    const typeSelect = container.querySelector('#archive-filter-type');
    const clearBtn = container.querySelector('#btn-clear-archive-filters');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        localStorage.setItem('ehos_dms_search', searchInput.value);
        renderDMS(container);
      });
    }

    if (typeSelect) {
      typeSelect.addEventListener('change', () => {
        localStorage.setItem('ehos_dms_filter_type', typeSelect.value);
        renderDMS(container);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        localStorage.setItem('ehos_dms_search', '');
        localStorage.setItem('ehos_dms_filter_type', 'all');
        renderDMS(container);
      });
    }

    // Modal view bindings
    const pdfModal = container.querySelector('#pdf-preview-modal');
    const compModal = container.querySelector('#version-compare-modal');

    container.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        pdfModal.classList.add('hidden');
        compModal.classList.add('hidden');
      });
    });

    // View PDF Action
    let currentPreviewDoc = null;
    container.querySelectorAll('.btn-view-doc').forEach(btn => {
      btn.addEventListener('click', () => {
        const docId = btn.getAttribute('data-id');
        const doc = documents.find(d => d.id === docId);
        if (!doc) return;
        currentPreviewDoc = doc;

        const tenant = tenants.find(t => t.id === doc.tenantId) || tenants[0];

        // Populate PDF Modal Elements
        container.querySelector('#preview-modal-title').innerText = `${doc.type} (${doc.id})`;
        container.querySelector('#pdf-hospital-name').innerText = tenant.name;
        container.querySelector('#pdf-hospital-slogan').innerText = tenant.slogan;
        container.querySelector('#pdf-print-count').innerText = doc.printedCount || 0;

        // Render logo, stamps, signatures
        const logoPlaceholder = container.querySelector('#pdf-sheet-logo-placeholder');
        if (logoPlaceholder) {
          logoPlaceholder.innerHTML = settings.showLogo ? `
            <div style="width:48px; height:48px; border-radius:50%; overflow:hidden; border:1px solid #ddd; background:#fff; padding:2px;">
              <img src="${tenant.logo || tenant.logoUrl || '/logo.png'}" style="width:100%; height:100%; object-fit:cover;">
            </div>
          ` : '';
        }

        const sigPlaceholder = container.querySelector('#pdf-sheet-signature-placeholder');
        if (sigPlaceholder) {
          sigPlaceholder.innerHTML = settings.showSignature ? `
            <div style="width:70px; height:30px; border-bottom:1px solid #94a3b8; margin-bottom:2px;">
              <img src="${tenant.signature}" style="max-width:100%; max-height:100%;">
            </div>
          ` : '';
        }

        const stampPlaceholder = container.querySelector('#pdf-sheet-stamp-placeholder');
        if (stampPlaceholder) {
          stampPlaceholder.innerHTML = settings.showStamp ? `
            <div style="width:40px; height:40px; border-radius:50%; overflow:hidden; background:#fff; border: 1px dashed rgba(239,83,80,0.3); display:flex; align-items:center; justify-content:center;">
              <img src="${tenant.stamp}" style="width:80%; height:80%; object-fit:contain;">
            </div>
          ` : '';
        }

        // Render clinical dummy data based on doc type
        const bodyContent = container.querySelector('#pdf-sheet-body');
        if (bodyContent) {
          let html = `
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #e2e8f0; padding-bottom:0.3rem; font-weight:700; margin-bottom:0.5rem;">
              <span>Target Patient: ${doc.patientName}</span>
              <span>Doc No: ${doc.id}</span>
            </div>
          `;

          if (doc.type.includes('Prescription')) {
            html += `
              <div>
                <strong>Prescription Registry Item:</strong><br/>
                - Coartem 20/120mg Tablets (Dispense 24)<br/>
                - Paracetamol 500mg Analgesic (Dispense 12)
              </div>
              <div style="margin-top:1rem; border:1px solid #e2e8f0; border-radius:4px; padding:0.5rem; background:rgba(0,0,0,0.01); font-size:0.65rem;">
                <strong>Physician Sign-off:</strong> Dispense according to clinical safety thresholds. Monitor for potential malaria symptoms.
              </div>
            `;
          } else if (doc.type.includes('Lab')) {
            html += `
              <div>
                <strong>LIS Pathology Investigations Summary:</strong><br/>
                - Malaria RDT Rapid Test: <strong style="color:var(--status-danger);">POSITIVE (+++)</strong><br/>
                - Blood Haemoglobin Level: 13.8 g/dL (Normal: 12-16)
              </div>
              <div style="margin-top:1rem; border:1px solid #e2e8f0; border-radius:4px; padding:0.5rem; background:rgba(0,0,0,0.01); font-size:0.65rem;">
                <strong>Pathologist Notes:</strong> High parasitemia detected. Prompt clinical intervention recommended.
              </div>
            `;
          } else if (doc.type.includes('Invoice')) {
            html += `
              <div>
                <strong>Billing Statement Breakdown:</strong><br/>
                1. Doctor Consultation Fee: UGX 20,000<br/>
                2. Malaria RDT Lab Test: UGX 15,000<br/>
                3. Coartem Antimalarial: UGX 18,000<br/>
                4. Paracetamol Analgesic: UGX 10,000<br/>
                <strong>Total Statement Cost: UGX 63,000</strong>
              </div>
              <div style="margin-top:1rem; font-size:0.65rem; color:#64748b;">
                TIN: ${tenant.tin} | MOH: ${tenant.mohLicense} | Payment status: Verified Cleared.
              </div>
            `;
          } else {
            html += `
              <div>
                <strong>SmartCare General Document Registry:</strong><br/>
                - Issuing Node: ${tenant.name} (${tenant.id})<br/>
                - Creator Account: ${doc.createdBy}<br/>
                - File reference state: Active Locked
              </div>
            `;
          }
          bodyContent.innerHTML = html;
        }

        pdfModal.classList.remove('hidden');
      });
    });

    // Mock Print trigger
    const printBtn = container.querySelector('#btn-print-mock');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        if (currentPreviewDoc) {
          currentPreviewDoc.printedCount = (currentPreviewDoc.printedCount || 0) + 1;
          
          // Save back
          const allDocs = db.getDmsDocuments();
          const idx = allDocs.findIndex(d => d.id === currentPreviewDoc.id);
          if (idx !== -1) {
            allDocs[idx].printedCount = currentPreviewDoc.printedCount;
            db.set('dms_documents', allDocs);
          }

          container.querySelector('#pdf-print-count').innerText = currentPreviewDoc.printedCount;
          alert(`Document printed successfully!\nIncremental count saved to ledger registry. Stamp and watermark locked.`);
        }
      });
    }

    // Mock Download trigger
    const downloadBtn = container.querySelector('#btn-download-mock');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        alert(`Document downloaded successfully as a secure, password-protected PDF!\nIntegrity certificate generated.`);
      });
    }

    // AI summary trigger
    const aiSummaryBtn = container.querySelector('#btn-ai-summary');
    if (aiSummaryBtn) {
      aiSummaryBtn.addEventListener('click', () => {
        if (currentPreviewDoc) {
          alert(`SmartCare AI Summary Insights:\n\n"This document represents a ${currentPreviewDoc.type} for patient ${currentPreviewDoc.patientName}. It was generated under the authority of ${currentPreviewDoc.doctorName}. The signature matches clinical verification guidelines."`);
        }
      });
    }

    // AI Translation trigger
    const aiTranslateBtn = container.querySelector('#btn-ai-translate');
    if (aiTranslateBtn) {
      aiTranslateBtn.addEventListener('click', () => {
        const lang = prompt("Enter target language code (e.g. Swahili, Luganda, French, Spanish):", "Luganda");
        if (lang) {
          alert(`AI Translation complete!\nTranslated prescription and medical instructions to ${lang} with high-fidelity accuracy.`);
        }
      });
    }

    // Compare / Version History Action
    container.querySelectorAll('.btn-doc-history').forEach(btn => {
      btn.addEventListener('click', () => {
        const docId = btn.getAttribute('data-id');
        const doc = documents.find(d => d.id === docId);
        if (!doc) return;

        container.querySelector('#rev-doc-id').value = docId;

        const listDiv = container.querySelector('#dms-versions-list');
        if (listDiv) {
          listDiv.innerHTML = doc.versions.map(v => `
            <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-color); border-radius:4px; padding:0.6rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.3rem;">
                <strong style="color:var(--brand-blue);">Version v${v.version}</strong>
                <span style="font-size:0.7rem; color:var(--text-muted);">${new Date(v.date).toLocaleString()}</span>
              </div>
              <div style="color:var(--text-muted); font-size:0.75rem; line-height:1.3;">
                Comment: "${v.comment}"<br/>
                Author: <strong>${v.author}</strong>
              </div>
            </div>
          `).join('');
        }

        compModal.classList.remove('hidden');
      });
    });

    // Revision Form submits
    const revForm = container.querySelector('#dms-revision-form');
    if (revForm) {
      revForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const docId = container.querySelector('#rev-doc-id').value;
        const comment = container.querySelector('#rev-comment').value;

        db.addDocumentVersion(docId, comment, {}, localStorage.getItem('ehos_username') || 'admin');
        
        compModal.classList.add('hidden');
        revForm.reset();
        alert('Revision committed successfully! Version index bumped.');
        renderDMS(container);
      });
    }
  }

  // -------------------------------------------------------------
  // VIEW 5: VERIFICATION HUB
  // -------------------------------------------------------------
  else if (activeView === 'dms-verify') {
    container.innerHTML = `
      <div class="dms-module animate-fade-in" style="font-size: 0.85rem;">
        ${subNavHtml}

        <div class="glass-card">
          <div class="card-header">
            <h3><i class="lucide-qr-code"></i> Cryptographic Document Verification Hub</h3>
          </div>
          <p class="card-desc">Scan a printed document's QR code or input its unique tracking serial number to query authenticity checks against the central hospital registry ledger.</p>
          
          <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 2rem; margin-top: 1.5rem; align-items: flex-start;">
            
            <!-- Left Column: Scan / Input form -->
            <div style="background: rgba(255,255,255,0.01); border: 1px solid var(--border-color); padding: 1.5rem; border-radius: 8px; display:flex; flex-direction:column; gap:1.2rem;">
              <div class="form-group">
                <label style="font-weight:700; color:#fff;">Select Document to Scan</label>
                <select id="verify-select-doc" class="form-control select-premium" style="margin-top:0.3rem;">
                  ${documents.map(d => `<option value="${d.id}">${d.id} - ${d.patientName} (${d.type})</option>`).join('')}
                </select>
              </div>

              <div>
                <button class="btn btn-sm btn-primary w-full" id="btn-run-verify-scan"><i class="lucide-scan"></i> Mock Scan Document QR Barcode</button>
              </div>

              <!-- Animated scanner scanner overlay simulation -->
              <div id="verify-scan-animation" style="display:none; position:relative; width:100%; height:120px; border-radius:6px; background:#040d16; border:1px solid rgba(255,255,255,0.1); overflow:hidden; text-align:center;">
                <i class="lucide-qr-code" style="font-size:2.2rem; color:rgba(255,255,255,0.15); margin-top:35px;"></i>
                <div class="scanner-laser-bar" style="position:absolute; width:100%; height:2px; background:var(--brand-green); top:0; box-shadow:0 0 8px var(--brand-green); animation: laserScan 1.5s infinite;"></div>
                <div style="position:absolute; bottom:5px; left:0; right:0; font-size:0.6rem; color:#64748b;">COMMENCING TELEMETRY DECRYPTION</div>
              </div>
            </div>

            <!-- Right Column: Verification Results display -->
            <div class="glass-card" id="verify-results-panel" style="margin: 0; min-height: 250px; display:flex; flex-direction:column; justify-content:center; align-items:center; border-style:dashed;">
              <i class="lucide-shield-alert" style="font-size: 2.5rem; color: var(--text-muted); margin-bottom: 0.8rem;"></i>
              <strong style="color:var(--text-muted);">Awaiting QR telemetry scan payload...</strong>
            </div>

          </div>
        </div>
      </div>
    `;

    // Bind Verification scan trigger
    const scanBtn = container.querySelector('#btn-run-verify-scan');
    const selectDoc = container.querySelector('#verify-select-doc');
    const animationBox = container.querySelector('#verify-scan-animation');
    const resultsPanel = container.querySelector('#verify-results-panel');

    if (scanBtn && selectDoc && animationBox && resultsPanel) {
      scanBtn.addEventListener('click', () => {
        const docId = selectDoc.value;
        
        // Hide button, show scan animation
        scanBtn.style.display = 'none';
        animationBox.style.display = 'block';
        resultsPanel.innerHTML = `<span style="color:#FFA726;"><i class="lucide-refresh-cw animate-spin"></i> Querying verification satellite ledger...</span>`;

        setTimeout(() => {
          animationBox.style.display = 'none';
          scanBtn.style.display = 'block';

          const res = db.verifyDocument(docId);
          if (res.verified) {
            resultsPanel.style.borderStyle = 'solid';
            resultsPanel.innerHTML = `
              <div class="animate-slide-up" style="width: 100%; font-size: 0.8rem; line-height: 1.5;">
                <div style="text-align: center; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
                  <i class="lucide-shield-check" style="font-size: 2rem; color: var(--brand-green);"></i>
                  <h4 style="color:#fff; margin:0.3rem 0 0;">Ledger Authenticity Verified</h4>
                  <span style="font-size:0.65rem; color:var(--text-muted); font-family:monospace;">ID: ${res.documentId}</span>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                  <span style="color:var(--text-muted);">Document Type:</span>
                  <strong style="color:#fff;">${res.documentType}</strong>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                  <span style="color:var(--text-muted);">Hospital Origin:</span>
                  <strong style="color:#fff;">${res.hospitalName}</strong>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                  <span style="color:var(--text-muted);">Patient Name:</span>
                  <strong style="color:#fff;">${res.patientName}</strong>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                  <span style="color:var(--text-muted);">Signature Owner:</span>
                  <strong style="color:#fff;">${res.signatureOwner}</strong>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                  <span style="color:var(--text-muted);">Stamp Integrity:</span>
                  <strong style="color:var(--brand-green);">${res.stampIntegrity}</strong>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
                  <span style="color:var(--text-muted);">Verification Time:</span>
                  <span style="color:#fff; font-size:0.75rem;">${new Date(res.checkTimestamp).toLocaleString()}</span>
                </div>
              </div>
            `;
          } else {
            resultsPanel.innerHTML = `
              <i class="lucide-x-circle" style="font-size: 2.5rem; color: #EF5350; margin-bottom: 0.8rem;"></i>
              <strong style="color:#EF5350;">Verification Failed</strong>
              <p style="font-size:0.75rem; color:var(--text-muted); text-align:center; margin-top:0.3rem;">${res.error}</p>
            `;
          }
        }, 1500);
      });
    }
  }

  // Bind sub-navigation tab events
  container.querySelectorAll('.dashboard-sub-nav button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = btn.getAttribute('data-dms-view');
      localStorage.setItem('ehos_active_view', target);
      
      // Dispatch state change to redraw
      window.dispatchEvent(new CustomEvent('ehos_state_change'));
    });
  });
}
