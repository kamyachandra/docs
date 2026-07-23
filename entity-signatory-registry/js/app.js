/**
 * Entity Authorised Signatory Lookup Application
 * Main application logic and state management
 */

const App = {
  // State Management
  state: {
    currentTab: 'mission',
    registrationStep: 0,
    registrationData: {
      entityType: null,
      documents: [],
      signatories: [],
      identity: null,
      limits: {},
      review: {}
    },
    demoStep: 0,
    demoPhoneMessage: ''
  },

  // Sample Entities Data
  entities: [
    {
      id: 'tcs001',
      name: 'Tata Consultancy Services Ltd.',
      type: 'company',
      cin: 'L72200MH1995PLC084446',
      pan: 'AAACT0055K',
      registered: '1995-06-06',
      signatories: 3,
      status: 'active'
    },
    {
      id: 'kb002',
      name: 'Kumar Brothers Trading',
      type: 'partnership',
      pan: 'AAFPK1234F',
      registered: '2010-03-15',
      signatories: 2,
      status: 'active'
    },
    {
      id: 'ph003',
      name: 'Priya Handloom Enterprises',
      type: 'sole_proprietorship',
      pan: 'AAHPK2000M',
      registered: '2015-08-22',
      signatories: 1,
      status: 'active'
    },
    {
      id: 'gt004',
      name: 'GreenTech Solutions LLP',
      type: 'llp',
      llpin: 'AAL-0123',
      pan: 'AAECG5500K',
      registered: '2018-11-10',
      signatories: 2,
      status: 'active'
    }
  ],

  // Entity Functions List
  entityFunctions: [
    { id: 1, name: 'auth_payment', label: 'Authorize Payments', type: 'financial' },
    { id: 2, name: 'open_account', label: 'Open Bank Account', type: 'administrative' },
    { id: 3, name: 'modify_signatories', label: 'Modify Signatories', type: 'administrative' },
    { id: 4, name: 'file_returns', label: 'File Tax Returns', type: 'compliance' },
    { id: 5, name: 'apply_loan', label: 'Apply for Loans', type: 'financial' },
    { id: 6, name: 'manage_contracts', label: 'Manage Contracts', type: 'administrative' },
    { id: 7, name: 'procure_goods', label: 'Procure Goods/Services', type: 'procurement' },
    { id: 8, name: 'sign_undertaking', label: 'Sign Undertakings', type: 'legal' }
  ],

  // Document Requirements by Entity Type
  documentRequirements: {
    company: [
      'Certificate of Incorporation',
      'PAN Certificate',
      'Memorandum of Association',
      'Articles of Association',
      'Board Resolution',
      'Certificate of Board Resolution'
    ],
    partnership: [
      'Partnership Deed',
      'PAN Certificate',
      'GST Certificate',
      'Bank Account Statement (3 months)',
      'Letter from Utility Provider'
    ],
    llp: [
      'LLP Registration Certificate',
      'PAN Certificate',
      'LLP Agreement',
      'Board Resolution',
      'Certificate of Registered Office'
    ],
    sole_proprietorship: [
      'PAN Certificate',
      'Business Registration',
      'GST Certificate',
      'Bank Account Statement (3 months)',
      'Identity Proof'
    ]
  },

  // Initialize Application
  init: function() {
    this.bindNavTabs();
    this.bindFormEvents();
    this.bindAccordions();
    this.bindDecisionCards();
    this.renderSampleEntities();
    this.startCounterAnimation();
  },

  // Tab Management
  bindNavTabs: function() {
    const navButtons = document.querySelectorAll('.nav-tabs button');
    navButtons.forEach(button => {
      button.addEventListener('click', () => {
        const tabName = button.getAttribute('data-tab');
        this.showTab(tabName);
      });
    });
  },

  showTab: function(tabName) {
    // Hide all tab panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.remove('active');
    });

    // Deactivate all nav buttons
    document.querySelectorAll('.nav-tabs button').forEach(button => {
      button.classList.remove('active');
    });

    // Show selected tab
    const selectedPanel = document.getElementById('tab-' + tabName);
    if (selectedPanel) {
      selectedPanel.classList.add('active');
    }

    // Activate selected nav button
    const selectedButton = document.querySelector(`.nav-tabs button[data-tab="${tabName}"]`);
    if (selectedButton) {
      selectedButton.classList.add('active');
    }

    this.state.currentTab = tabName;
  },

  // Registration Flow
  setEntityType: function(type) {
    this.state.registrationData.entityType = type;
    this.renderRegistrationStep(1);
    this.nextRegistrationStep();
  },

  renderRegistrationStep: function(step) {
    const formContainer = document.getElementById('registration-form');
    if (!formContainer) return;

    switch(step) {
      case 0: // Entity Type Selection
        formContainer.innerHTML = `
          <div class="form-group text-center">
            <h3 class="mb-lg">Select Your Entity Type</h3>
            <div class="row grid-4">
              ${['company', 'partnership', 'llp', 'sole_proprietorship'].map(type => `
                <div class="card" style="cursor: pointer;" onclick="App.setEntityType('${type}')">
                  <div style="font-size: 2rem; margin-bottom: 1rem;">
                    ${type === 'company' ? '🏢' : type === 'partnership' ? '🤝' : type === 'llp' ? '⚖️' : '👤'}
                  </div>
                  <strong>${type === 'company' ? 'Company' : type === 'partnership' ? 'Partnership' : type === 'llp' ? 'LLP' : 'Sole Proprietorship'}</strong>
                </div>
              `).join('')}
            </div>
          </div>
        `;
        break;

      case 1: // Documents
        const docs = this.documentRequirements[this.state.registrationData.entityType] || [];
        formContainer.innerHTML = `
          <div class="form-group">
            <h3>Step 2: Required Documents</h3>
            <p class="text-muted">Upload the following documents:</p>
            <div class="checkbox-group mt-lg">
              ${docs.map((doc, idx) => `
                <div class="checkbox-item">
                  <input type="checkbox" id="doc-${idx}" class="doc-checkbox" value="${doc}">
                  <label for="doc-${idx}">${doc}</label>
                </div>
              `).join('')}
            </div>
          </div>
        `;
        break;

      case 2: // Signatories
        formContainer.innerHTML = `
          <div class="form-group">
            <h3>Step 3: Authorized Signatories</h3>
            <p class="text-muted">Add authorized signatories for your entity:</p>
            <div id="signatories-container" class="mt-lg"></div>
            <button type="button" class="btn btn-secondary mt-lg" onclick="App.addSignatoryField()">+ Add Signatory</button>
          </div>
        `;
        this.addSignatoryField();
        break;

      case 3: // Identity Verification
        formContainer.innerHTML = `
          <div class="form-group">
            <h3>Step 4: Identity Verification</h3>
            <div class="alert alert-primary">
              <div class="alert-icon">ℹ️</div>
              <div class="alert-content">
                <div class="alert-title">Entity Locker Integration</div>
                <p>Click below to verify identity through Entity Locker with OAuth 2.0 + PKCE</p>
              </div>
            </div>
            <button type="button" class="btn btn-primary mt-lg" onclick="App.simulateEntityLockerFetch()">Verify with Entity Locker</button>
            <div id="entity-locker-status" class="mt-lg"></div>
          </div>
        `;
        break;

      case 4: // Limits
        formContainer.innerHTML = `
          <div class="form-group">
            <h3>Step 5: Transaction Limits</h3>
            <div class="form-row grid-2">
              <div class="form-group">
                <label>Daily Transaction Limit (₹)</label>
                <input type="number" class="limit-input" data-limit="daily" placeholder="e.g., 500000" min="0">
              </div>
              <div class="form-group">
                <label>Monthly Transaction Limit (₹)</label>
                <input type="number" class="limit-input" data-limit="monthly" placeholder="e.g., 5000000" min="0">
              </div>
            </div>
            <div class="alert alert-info mt-lg">
              <div class="alert-icon">ℹ️</div>
              <div class="alert-content">Transaction limits can be modified later through your dashboard.</div>
            </div>
          </div>
        `;
        break;

      case 5: // Review
        const entityType = this.state.registrationData.entityType;
        formContainer.innerHTML = `
          <div class="form-group">
            <h3>Step 6: Review & Submit</h3>
            <div class="card info mt-lg">
              <div class="card-header">Registration Summary</div>
              <div class="card-body">
                <p><strong>Entity Type:</strong> ${entityType.replace(/_/g, ' ').toUpperCase()}</p>
                <p><strong>Signatories:</strong> ${this.state.registrationData.signatories.length}</p>
                <p class="text-muted mt-lg">By submitting, you agree to our terms and conditions.</p>
              </div>
            </div>
            <button type="button" class="btn btn-success btn-large mt-lg btn-block" onclick="App.submitRegistration()">Submit Registration</button>
          </div>
        `;
        break;
    }
  },

  nextRegistrationStep: function() {
    if (this.state.registrationStep < 5) {
      this.state.registrationStep++;
      this.renderRegistrationStep(this.state.registrationStep);
      this.updateStepper();
    }
  },

  prevRegistrationStep: function() {
    if (this.state.registrationStep > 0) {
      this.state.registrationStep--;
      this.renderRegistrationStep(this.state.registrationStep);
      this.updateStepper();
    }
  },

  addSignatoryField: function() {
    const container = document.getElementById('signatories-container');
    const index = this.state.registrationData.signatories.length;
    const field = document.createElement('div');
    field.className = 'card mb-lg outlined';
    field.innerHTML = `
      <div class="form-row grid-2">
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" placeholder="Signatory name" data-signatory="name" data-index="${index}">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" placeholder="email@example.com" data-signatory="email" data-index="${index}">
        </div>
        <div class="form-group">
          <label>Mobile Number</label>
          <input type="tel" placeholder="+91 XXXXX XXXXX" data-signatory="phone" data-index="${index}">
        </div>
        <div class="form-group">
          <label>Aadhaar (Last 4 digits)</label>
          <input type="text" placeholder="XXXX" maxlength="4" data-signatory="aadhaar" data-index="${index}">
        </div>
      </div>
      ${index > 0 ? `<button type="button" class="btn btn-danger btn-small" onclick="App.removeSignatoryField(${index})">Remove</button>` : ''}
    `;
    container.appendChild(field);
    this.state.registrationData.signatories.push({});
  },

  removeSignatoryField: function(index) {
    this.state.registrationData.signatories.splice(index, 1);
    const container = document.getElementById('signatories-container');
    if (container) {
      container.removeChild(container.children[index]);
    }
  },

  updateStepper: function() {
    const steps = document.querySelectorAll('.step');
    steps.forEach((step, idx) => {
      step.classList.remove('active', 'completed');
      if (idx < this.state.registrationStep) {
        step.classList.add('completed');
      } else if (idx === this.state.registrationStep) {
        step.classList.add('active');
      }
    });
  },

  submitRegistration: function() {
    alert('Registration submitted successfully! Your entity has been registered.');
    this.state.registrationStep = 0;
    this.state.registrationData = {
      entityType: null,
      documents: [],
      signatories: [],
      identity: null,
      limits: {},
      review: {}
    };
    this.renderRegistrationStep(0);
    this.updateStepper();
  },

  // Entity Locker Simulation
  simulateEntityLockerFetch: function() {
    const statusDiv = document.getElementById('entity-locker-status');
    statusDiv.innerHTML = '<div class="alert alert-primary"><div class="alert-icon">🔄</div><div class="alert-content"><strong>Initiating OAuth 2.0 + PKCE flow...</strong><p>Redirecting to Entity Locker...</p></div></div>';

    setTimeout(() => {
      statusDiv.innerHTML = `
        <div class="alert alert-success">
          <div class="alert-icon">✅</div>
          <div class="alert-content">
            <strong>Identity Verified Successfully</strong>
            <p>Entity details confirmed through Entity Locker</p>
            <p><small>OAuth 2.0 Authorization Code received. PKCE challenge verified.</small></p>
          </div>
        </div>
        <button type="button" class="btn btn-primary mt-lg" onclick="App.nextRegistrationStep()">Continue to Step 5</button>
      `;
      this.state.registrationData.identity = 'verified';
    }, 2000);
  },

  // Aadhaar eKYC Simulation
  simulateAadhaarEkyc: function() {
    const statusDiv = document.getElementById('aadhaar-status');
    if (!statusDiv) return;

    statusDiv.innerHTML = '<div class="alert alert-primary"><div class="alert-icon">🔄</div><div class="alert-content"><strong>Verifying Aadhaar...</strong></div></div>';

    setTimeout(() => {
      statusDiv.innerHTML = `
        <div class="alert alert-success">
          <div class="alert-icon">✅</div>
          <div class="alert-content">
            <strong>Aadhaar Verification Complete</strong>
            <p>Name: Raj Kumar | Aadhaar: ****5678</p>
          </div>
        </div>
      `;
    }, 1500);
  },

  // Search/Lookup Functionality
  simulateLookup: function() {
    const searchInput = document.getElementById('entity-search');
    const resultsDiv = document.getElementById('lookup-results');
    const query = searchInput.value.toLowerCase().trim();

    if (!query) {
      resultsDiv.innerHTML = '<div class="alert alert-warning"><div class="alert-icon">⚠️</div><div class="alert-content">Please enter a search query</div></div>';
      return;
    }

    resultsDiv.innerHTML = '<div class="alert alert-primary"><div class="alert-icon">🔄</div><div class="alert-content">Searching...</div></div>';

    setTimeout(() => {
      const results = this.entities.filter(entity =>
        entity.name.toLowerCase().includes(query) ||
        entity.id.includes(query) ||
        entity.pan.includes(query)
      );

      if (results.length === 0) {
        resultsDiv.innerHTML = '<div class="alert alert-warning"><div class="alert-icon">ℹ️</div><div class="alert-content">No entities found matching your search.</div></div>';
      } else {
        resultsDiv.innerHTML = '<div class="search-results">' +
          results.map(entity => this.renderEntityLookupResult(entity)).join('') +
          '</div>';
      }
    }, 800);
  },

  renderEntityLookupResult: function(entity) {
    const typeLabel = {
      company: 'Company',
      partnership: 'Partnership',
      llp: 'LLP',
      sole_proprietorship: 'Sole Proprietorship'
    }[entity.type];

    return `
      <div class="search-result-item">
        <div class="result-header">
          <div>
            <div class="result-name">${entity.name}</div>
            <div class="result-type">
              <span class="badge badge-primary">${typeLabel}</span>
              <span class="badge badge-success">Active</span>
            </div>
          </div>
        </div>
        <div class="result-details">
          <div class="result-detail">
            <div class="result-label">PAN</div>
            <div class="result-value">${entity.pan}</div>
          </div>
          <div class="result-detail">
            <div class="result-label">Registered</div>
            <div class="result-value">${entity.registered}</div>
          </div>
          <div class="result-detail">
            <div class="result-label">Signatories</div>
            <div class="result-value">${entity.signatories}</div>
          </div>
          ${entity.cin ? `
            <div class="result-detail">
              <div class="result-label">CIN</div>
              <div class="result-value">${entity.cin}</div>
            </div>
          ` : ''}
        </div>
        <button class="btn btn-primary btn-small mt-lg" onclick="App.viewEntityDetails('${entity.id}')">View Details</button>
      </div>
    `;
  },

  viewEntityDetails: function(entityId) {
    const entity = this.entities.find(e => e.id === entityId);
    if (entity) {
      alert(`Entity: ${entity.name}\nType: ${entity.type}\nPAN: ${entity.pan}\nStatus: ${entity.status}`);
    }
  },

  // Sample Entities Display
  renderSampleEntities: function() {
    const container = document.getElementById('sample-entities');
    if (!container) return;

    container.innerHTML = this.entities.map(entity => `
      <div class="card">
        <div class="card-header">
          <span>${entity.name}</span>
          <span class="badge badge-success">${entity.status}</span>
        </div>
        <div class="card-body">
          <p><strong>Type:</strong> ${entity.type}</p>
          <p><strong>PAN:</strong> ${entity.pan}</p>
          <p><strong>Signatories:</strong> ${entity.signatories}</p>
        </div>
      </div>
    `).join('');
  },

  // Demo Flow Management
  resetDemoFlow: function(flowType) {
    this.state.demoStep = 0;
    this.state.demoPhoneMessage = '';
    this.advanceDemoStep(flowType);
  },

  advanceDemoStep: function(flowType) {
    const timeline = document.getElementById(`${flowType}-timeline`);
    const phone = document.getElementById(`${flowType}-phone`);

    if (!timeline || !phone) return;

    const demoSteps = {
      bank: [
        { message: 'Initiating bank account opening...', status: 'pending' },
        { message: 'Verifying entity details...', status: 'pending' },
        { message: 'Collecting KYC documents...', status: 'in-progress' },
        { message: 'Verifying signatory identity via Aadhaar...', status: 'pending' },
        { message: 'Account approval confirmed', status: 'completed' }
      ],
      upi: [
        { message: 'Initiating UPI merchant onboarding...', status: 'pending' },
        { message: 'Verifying business details...', status: 'in-progress' },
        { message: 'Authorizing signatory...', status: 'pending' },
        { message: 'UPI ID activation complete', status: 'completed' }
      ],
      undertaking: [
        { message: 'Preparing undertaking document...', status: 'pending' },
        { message: 'Verifying authorized signatories...', status: 'in-progress' },
        { message: 'Signatory review pending...', status: 'pending' },
        { message: 'Undertaking signed and filed', status: 'completed' }
      ]
    };

    const steps = demoSteps[flowType] || [];
    if (this.state.demoStep < steps.length) {
      const step = steps[this.state.demoStep];
      this.state.demoPhoneMessage = step.message;

      // Update timeline
      timeline.innerHTML = steps.map((s, idx) => `
        <div class="timeline-item ${idx < this.state.demoStep ? 'completed' : idx === this.state.demoStep ? 'active current' : ''}">
          <div class="timeline-content">
            <div class="timeline-title">Step ${idx + 1}</div>
            <div class="timeline-description">${s.message}</div>
          </div>
        </div>
      `).join('');

      // Update phone
      phone.querySelector('.phone-content').innerHTML =
        `<div class="phone-content-item">${step.message}</div>`;

      this.state.demoStep++;
      setTimeout(() => this.advanceDemoStep(flowType), 2000);
    }
  },

  // Demo Bank Account Simulation
  simulateBankDemo: function() {
    alert('Bank Account Opening Demo:\n1. Entity verification via Entity Locker\n2. Signatory KYC\n3. Account activation');
  },

  // Demo UPI Simulation
  simulateUpiDemo: function() {
    alert('UPI Payment Gateway Demo:\n1. Merchant registration\n2. Signatory authorization\n3. UPI ID provisioning');
  },

  // Demo Undertaking Simulation
  simulateUndertakingDemo: function() {
    alert('Digital Undertaking Demo:\n1. Document preparation\n2. Multi-signatory approval\n3. File and archive');
  },

  // Form Event Binding
  bindFormEvents: function() {
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
      searchBtn.addEventListener('click', () => this.simulateLookup());
    }

    const searchInput = document.getElementById('entity-search');
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.simulateLookup();
      });
    }
  },

  // Accordion Binding
  bindAccordions: function() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const body = header.nextElementSibling;
        const isActive = body.classList.contains('active');

        // Close other accordion items
        document.querySelectorAll('.accordion-body').forEach(b => {
          b.classList.remove('active');
        });
        document.querySelectorAll('.accordion-header').forEach(h => {
          h.classList.remove('active');
        });

        // Toggle current item
        if (!isActive) {
          body.classList.add('active');
          header.classList.add('active');
        }
      });
    });
  },

  // Decision Cards
  bindDecisionCards: function() {
    const cards = document.querySelectorAll('.decision-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        card.classList.toggle('expanded');
      });
    });
  },

  // Counter Animation
  startCounterAnimation: function() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-count')) || 0;
      let current = 0;
      const increment = Math.ceil(target / 50);

      const updateCounter = () => {
        current += increment;
        if (current > target) current = target;
        counter.textContent = current.toLocaleString();
        if (current < target) {
          setTimeout(updateCounter, 30);
        }
      };

      updateCounter();
    });
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
  // Show first tab by default
  App.showTab('mission');
});
