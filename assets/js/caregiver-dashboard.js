/**
 * Caregiver Portal Dashboard Logic (caregiver-dashboard.js)
 * Manages Side Menu Navigation, Senior Profiles, Live Delivery Tracking,
 * Recurring Schedules, Pantry Lists, and Modals.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mock Senior Profiles State Database
  const profiles = [
    {
      id: 'betty',
      name: 'Grandma Betty',
      relationship: 'Mother',
      avatar: 'B',
      address: '742 Evergreen Terrace, Springfield, IL 62704',
      instructions: 'Ring doorbell twice and leave on green bench. Betty moves slowly.',
      window: 'morning',
      notes: 'Loves fresh red apples. Needs lactose-free items. Mild arthritis, keep bags light.',
      savedLists: [
        {
          name: "Grandma's Weekly Essentials",
          items: [
            { id: '2', name: 'Whole Milk (Lactose-Free)', price: 3.99, weight: 'half-gallon', quantity: 1 },
            { id: '3', name: 'Fresh Wheat Bread', price: 2.49, weight: 'loaf', quantity: 1 },
            { id: '1', name: 'Fresh Red Apples', price: 2.99, weight: '1 lb', quantity: 2 },
            { id: '6', name: 'Fresh Spinach', price: 2.79, weight: 'bunch', quantity: 1 }
          ]
        },
        {
          name: 'Breakfast Staples',
          items: [
            { id: '4', name: 'Rolled Oats', price: 4.29, weight: 'tub', quantity: 1 },
            { id: '7', name: 'Eggs Grade A Large', price: 2.99, weight: 'dozen', quantity: 1 },
            { id: '8', name: 'Fresh Bananas', price: 1.89, weight: 'bunch', quantity: 1 }
          ]
        }
      ],
      activeOrders: [
        {
          number: '#SG-8041',
          value: '$15.25',
          date: 'Today, Aug 18, 2026',
          status: 'In Transit',
          driver: 'David Miller (Certified Golden Courier)',
          eta: '10:30 AM - 11:00 AM',
          itemsCount: 5,
          items: ['Lactose-Free Milk', 'Wheat Bread', 'Red Apples (2 lb)', 'Fresh Spinach']
        }
      ],
      recurring: [
        { id: 'rec-1', name: 'Weekly Essentials & Produce Box', schedule: 'Weekly', nextDelivery: 'Aug 25, 2026', total: '$15.25', status: 'Active' },
        { id: 'rec-2', name: 'Bi-Weekly Dairy & Pantry Restock', schedule: 'Every 2 Weeks', nextDelivery: 'Sep 01, 2026', total: '$22.80', status: 'Active' }
      ]
    },
    {
      id: 'frank',
      name: 'Grandfather Frank',
      relationship: 'Father',
      avatar: 'F',
      address: '109 Pine Lane, Apt 4B, Riverdale, IL 60827',
      instructions: 'Call on cell (555-0199) upon arrival. Dial 042 on building keypad.',
      window: 'afternoon',
      notes: 'Enjoys soft rolls and vegetable broths. Keep bags lightweight.',
      savedLists: [
        {
          name: "Frank's Soft Bakery & Soups",
          items: [
            { id: '3', name: 'Fresh Wheat Bread', price: 2.49, weight: 'loaf', quantity: 2 },
            { id: '8', name: 'Fresh Bananas', price: 1.89, weight: 'bunch', quantity: 2 },
            { id: '4', name: 'Rolled Oats', price: 4.29, weight: 'tub', quantity: 1 }
          ]
        }
      ],
      activeOrders: [],
      recurring: [
        { id: 'rec-3', name: 'Frank\'s Soft Bakery Staples', schedule: 'Every 2 Weeks', nextDelivery: 'Aug 26, 2026', total: '$11.65', status: 'Active' }
      ]
    }
  ];

  let currentProfileId = 'betty';

  // --- Core DOM Elements ---
  const sidebar = document.getElementById('dashboard-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const mobileToggle = document.getElementById('mobile-sidebar-toggle');
  const mobileClose = document.getElementById('mobile-sidebar-close');

  const navButtons = document.querySelectorAll('.sidebar-nav-btn[data-view]');
  const viewPanels = document.querySelectorAll('.dashboard-view-panel');

  const topbarActiveName = document.getElementById('topbar-active-name');
  const topbarActiveAvatar = document.getElementById('topbar-active-avatar');
  const topbarSeniorsMenu = document.getElementById('topbar-seniors-menu');

  // Overview Elements
  const overviewActiveSeniorName = document.getElementById('overview-active-senior-name');
  const statActiveOrders = document.getElementById('stat-active-orders');
  const statRecurringBoxes = document.getElementById('stat-recurring-boxes');
  const statSeniorsCount = document.getElementById('stat-seniors-count');
  const overviewAddressText = document.getElementById('overview-address-text');
  const overviewInstructionsText = document.getElementById('overview-instructions-text');
  const overviewWindowText = document.getElementById('overview-window-text');
  const overviewNotesText = document.getElementById('overview-notes-text');
  const trackingSeniorName = document.getElementById('tracking-senior-name');
  const trackingInstructionsText = document.getElementById('tracking-instructions-text');
  const overviewUpcomingDeliveries = document.getElementById('overview-upcoming-deliveries');
  const overviewSavedListsSnippet = document.getElementById('overview-saved-lists-snippet');

  // Grid / Sections Containers
  const seniorsGrid = document.getElementById('caregiver-seniors-grid');
  const allOrdersContainer = document.getElementById('caregiver-all-orders-container');
  const recurringListContainer = document.getElementById('caregiver-recurring-list-container');
  const savedListsContainer = document.getElementById('caregiver-saved-lists-container');

  // Modals Forms
  const editProfileForm = document.getElementById('edit-profile-form');
  const addSeniorForm = document.getElementById('add-senior-form');
  const newRecurringForm = document.getElementById('new-recurring-form');

  // Initialize
  initDashboard();

  function initDashboard() {
    setupSidebarNavigation();
    setupMobileDrawer();
    setupModalForms();
    refreshAllViews();
  }

  // =========================================================================
  // 1. SIDEBAR & VIEW SWITCHING
  // =========================================================================
  function setupSidebarNavigation() {
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetViewId = btn.getAttribute('data-view');
        switchView(targetViewId);
      });
    });
  }

  function switchView(viewName) {
    // Update sidebar buttons active state
    navButtons.forEach(b => {
      if (b.getAttribute('data-view') === viewName) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    // Update view panels
    viewPanels.forEach(panel => {
      if (panel.id === `view-${viewName}`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    // Auto-close mobile drawer if open
    closeMobileDrawer();

    // Scroll to top of main content
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // 2. MOBILE DRAWER HANDLING
  // =========================================================================
  function setupMobileDrawer() {
    if (mobileToggle) {
      mobileToggle.addEventListener('click', openMobileDrawer);
    }
    if (mobileClose) {
      mobileClose.addEventListener('click', closeMobileDrawer);
    }
    if (sidebarOverlay) {
      sidebarOverlay.addEventListener('click', closeMobileDrawer);
    }
  }

  function openMobileDrawer() {
    if (sidebar) sidebar.classList.add('show');
    if (sidebarOverlay) sidebarOverlay.classList.add('show');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMobileDrawer() {
    if (sidebar) sidebar.classList.remove('show');
    if (sidebarOverlay) sidebarOverlay.classList.remove('show');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
  }

  // =========================================================================
  // 3. GLOBAL STATE SYNCHRONIZATION
  // =========================================================================
  function getActiveProfile() {
    return profiles.find(p => p.id === currentProfileId) || profiles[0];
  }

  function setActiveProfile(id) {
    const profile = profiles.find(p => p.id === id);
    if (!profile) return;

    currentProfileId = id;
    refreshAllViews();

    if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
      window.SeniorGrocery.showToast(`Switched active profile to ${profile.name}`, 'info');
    }
  }

  function refreshAllViews() {
    const profile = getActiveProfile();

    // 1. Topbar updates
    if (topbarActiveName) topbarActiveName.textContent = profile.name;
    if (topbarActiveAvatar) topbarActiveAvatar.textContent = profile.avatar;
    renderTopbarDropdown();

    // 2. Sidebar Badges
    const seniorsBadge = document.getElementById('sidebar-seniors-badge');
    if (seniorsBadge) seniorsBadge.textContent = profiles.length;

    const totalActiveOrders = profiles.reduce((acc, p) => acc + p.activeOrders.length, 0);
    const ordersBadge = document.getElementById('sidebar-orders-badge');
    if (ordersBadge) {
      ordersBadge.textContent = totalActiveOrders > 0 ? `${totalActiveOrders} Live` : '0';
    }

    // 3. Overview View Refresh
    if (overviewActiveSeniorName) overviewActiveSeniorName.textContent = profile.name;
    if (statActiveOrders) statActiveOrders.textContent = profile.activeOrders.length;
    if (statRecurringBoxes) statRecurringBoxes.textContent = profile.recurring.length;
    if (statSeniorsCount) statSeniorsCount.textContent = profiles.length;
    if (overviewAddressText) overviewAddressText.textContent = profile.address;
    if (overviewInstructionsText) overviewInstructionsText.textContent = profile.instructions;
    if (overviewWindowText) {
      const windowLabels = { morning: 'Morning (8am - 12pm)', afternoon: 'Afternoon (12pm - 4pm)', evening: 'Evening (4pm - 8pm)' };
      overviewWindowText.textContent = windowLabels[profile.window] || profile.window;
    }
    if (overviewNotesText) overviewNotesText.textContent = profile.notes || 'None';

    // Live Tracking Card
    const liveTrackingCard = document.getElementById('overview-live-tracking-card');
    if (liveTrackingCard) {
      if (profile.activeOrders.length > 0) {
        liveTrackingCard.style.display = 'block';
        if (trackingSeniorName) trackingSeniorName.textContent = profile.name;
        if (trackingInstructionsText) trackingInstructionsText.textContent = profile.instructions;
      } else {
        liveTrackingCard.style.display = 'none';
      }
    }

    renderOverviewUpcoming(profile);
    renderOverviewSavedSnippet(profile);

    // 4. Section Views Refresh
    renderSeniorsGrid();
    renderOrdersSection(profile);
    renderRecurringSection(profile);
    renderSavedListsSection(profile);
    populateEditModalForm(profile);
  }

  function renderTopbarDropdown() {
    if (!topbarSeniorsMenu) return;
    topbarSeniorsMenu.innerHTML = '';

    profiles.forEach(p => {
      const isCurrent = p.id === currentProfileId;
      const li = document.createElement('li');
      li.innerHTML = `
        <button class="dropdown-item d-flex align-items-center justify-content-between gap-3 py-2 ${isCurrent ? 'active' : ''}" data-id="${p.id}">
          <div class="d-flex align-items-center gap-2">
            <span style="width: 24px; height: 24px; border-radius: 50%; background: ${isCurrent ? '#ffffff' : 'var(--primary)'}; color: ${isCurrent ? 'var(--primary)' : '#ffffff'}; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700;">${p.avatar}</span>
            <span class="font-weight-bold">${p.name}</span>
          </div>
          ${isCurrent ? '<span class="badge bg-light text-primary">Active</span>' : ''}
        </button>
      `;
      li.querySelector('button').addEventListener('click', () => {
        setActiveProfile(p.id);
      });
      topbarSeniorsMenu.appendChild(li);
    });

    // Divider and Add Senior
    const divider = document.createElement('li');
    divider.innerHTML = '<hr class="dropdown-divider">';
    topbarSeniorsMenu.appendChild(divider);

    const addLi = document.createElement('li');
    addLi.innerHTML = `
      <button class="dropdown-item text-success font-weight-bold d-flex align-items-center gap-2 py-2" data-bs-toggle="modal" data-bs-target="#addSeniorModal">
        <span>+ Add Senior Profile</span>
      </button>
    `;
    topbarSeniorsMenu.appendChild(addLi);
  }

  // =========================================================================
  // 4. OVERVIEW SUB-PANELS
  // =========================================================================
  function renderOverviewUpcoming(profile) {
    if (!overviewUpcomingDeliveries) return;
    if (profile.recurring.length === 0 && profile.activeOrders.length === 0) {
      overviewUpcomingDeliveries.innerHTML = `
        <div class="text-center py-3 text-muted">
          <p class="mb-0 text-sm">No scheduled deliveries for ${profile.name}.</p>
        </div>
      `;
      return;
    }

    let html = '<div class="d-flex flex-column gap-2">';
    profile.recurring.forEach(rec => {
      html += `
        <div class="d-flex justify-content-between align-items-center p-2 rounded bg-light border text-sm">
          <div>
            <strong>${rec.name}</strong>
            <p class="text-muted text-xs mb-0">Delivery: ${rec.nextDelivery} (${rec.schedule})</p>
          </div>
          <span class="badge ${rec.status === 'Active' ? 'bg-success' : 'bg-warning text-dark'} text-white">${rec.status}</span>
        </div>
      `;
    });
    html += '</div>';
    overviewUpcomingDeliveries.innerHTML = html;
  }

  function renderOverviewSavedSnippet(profile) {
    if (!overviewSavedListsSnippet) return;
    if (profile.savedLists.length === 0) {
      overviewSavedListsSnippet.innerHTML = `
        <div class="text-center py-3 text-muted">
          <p class="mb-0 text-sm">No saved bundles configured.</p>
        </div>
      `;
      return;
    }

    let html = '<div class="d-flex flex-column gap-2">';
    profile.savedLists.slice(0, 2).forEach((list, idx) => {
      const count = list.items.length;
      const total = list.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      html += `
        <div class="d-flex justify-content-between align-items-center p-2 rounded bg-light border text-sm">
          <div>
            <strong>${list.name}</strong>
            <p class="text-muted text-xs mb-0">${count} items • Est. $${total.toFixed(2)}</p>
          </div>
          <button class="btn btn-sm btn-outline-success font-weight-bold btn-quick-reorder" data-list-idx="${idx}">
            Reorder
          </button>
        </div>
      `;
    });
    html += '</div>';
    overviewSavedListsSnippet.innerHTML = html;

    overviewSavedListsSnippet.querySelectorAll('.btn-quick-reorder').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-list-idx'));
        reorderSavedList(profile, idx);
      });
    });
  }

  // =========================================================================
  // 5. SENIOR PROFILES SECTION (VIEW 2)
  // =========================================================================
  function renderSeniorsGrid() {
    if (!seniorsGrid) return;
    seniorsGrid.innerHTML = '';

    profiles.forEach(p => {
      const isSelected = p.id === currentProfileId;
      const col = document.createElement('div');
      col.className = 'col-md-6 col-xl-4';
      col.innerHTML = `
        <div class="senior-card-grid-item ${isSelected ? 'selected' : ''}">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="senior-card-avatar">${p.avatar}</div>
            <div class="flex-grow-1 min-w-0">
              <h3 class="h5 mb-0 font-weight-bold text-truncate text-primary">${p.name}</h3>
              <span class="badge ${isSelected ? 'bg-success text-white' : 'bg-light text-muted border'} text-xs font-weight-bold">
                ${isSelected ? 'Active Selection' : p.relationship || 'Family Member'}
              </span>
            </div>
          </div>

          <div class="text-xs text-muted mb-3 flex-grow-1">
            <p class="mb-1 text-truncate"><strong>📍 Address:</strong> ${p.address}</p>
            <p class="mb-1 text-truncate"><strong>🚪 Driver Notes:</strong> ${p.instructions}</p>
            <p class="mb-0 text-truncate"><strong>⏰ Preferred Window:</strong> ${p.window === 'morning' ? 'Morning (8am-12pm)' : (p.window === 'afternoon' ? 'Afternoon (12pm-4pm)' : 'Evening (4pm-8pm)')}</p>
          </div>

          <div class="d-flex gap-2 mt-auto pt-2 border-top">
            ${isSelected ? `
              <button class="btn btn-sm btn-primary-custom flex-grow-1" disabled>Active Profile</button>
            ` : `
              <button class="btn btn-sm btn-outline-success flex-grow-1 btn-select-senior" data-id="${p.id}">Select</button>
            `}
            <button class="btn btn-sm btn-outline-secondary btn-edit-senior" data-id="${p.id}" data-bs-toggle="modal" data-bs-target="#editProfileModal">
              Edit
            </button>
          </div>
        </div>
      `;

      const selectBtn = col.querySelector('.btn-select-senior');
      if (selectBtn) {
        selectBtn.addEventListener('click', () => {
          setActiveProfile(p.id);
        });
      }

      const editBtn = col.querySelector('.btn-edit-senior');
      if (editBtn) {
        editBtn.addEventListener('click', () => {
          setActiveProfile(p.id);
        });
      }

      seniorsGrid.appendChild(col);
    });

    // Add Profile Placeholder Card
    const addCol = document.createElement('div');
    addCol.className = 'col-md-6 col-xl-4';
    addCol.innerHTML = `
      <div class="senior-card-grid-item d-flex align-items-center justify-content-center text-center p-4" style="border: 2px dashed var(--border); background: transparent; cursor: pointer; min-height: 220px;" data-bs-toggle="modal" data-bs-target="#addSeniorModal">
        <div>
          <div style="width: 50px; height: 50px; border-radius: 50%; background: var(--surface-hover); color: var(--primary); display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-bottom: 12px;">+</div>
          <h3 class="h6 font-weight-bold text-primary mb-1">Add Another Senior</h3>
          <p class="text-muted text-xs mb-0">Manage grocery delivery for another parent or family member.</p>
        </div>
      </div>
    `;
    seniorsGrid.appendChild(addCol);
  }

  // =========================================================================
  // 6. ORDERS & LIVE TRACKING SECTION (VIEW 3)
  // =========================================================================
  function renderOrdersSection(profile) {
    if (!allOrdersContainer) return;
    allOrdersContainer.innerHTML = '';

    if (profile.activeOrders.length === 0) {
      allOrdersContainer.innerHTML = `
        <div class="card p-5 text-center border-2 shadow-sm" style="border-radius: var(--border-radius-md);">
          <div style="font-size: 3rem; margin-bottom: 12px;">📦</div>
          <h3 class="h5 font-weight-bold text-primary mb-2">No Active Deliveries for ${profile.name}</h3>
          <p class="text-muted text-sm mb-4">Would you like to assemble a fresh grocery care box or place a fast drop-off order?</p>
          <div>
            <a href="shop.html" class="btn-custom btn-primary-custom">Browse Grocery Catalog</a>
          </div>
        </div>
      `;
      return;
    }

    profile.activeOrders.forEach(order => {
      const card = document.createElement('div');
      card.className = 'card p-4 border-2 shadow-sm mb-4';
      card.style.borderRadius = 'var(--border-radius-md)';
      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 pb-3 border-bottom mb-3">
          <div>
            <span class="badge bg-success px-3 py-1 text-white font-weight-bold">IN TRANSIT</span>
            <h3 class="h5 font-weight-bold text-primary mb-0 mt-1">Order ${order.number}</h3>
            <p class="text-muted text-xs mb-0">Delivery Scheduled for: <strong>${order.date}</strong> | Target Window: <strong>${order.eta}</strong></p>
          </div>
          <div class="text-end">
            <div class="h4 font-weight-bold text-primary mb-0">${order.value}</div>
            <span class="text-xs text-muted">Paid via Caregiver Account</span>
          </div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-md-6">
            <h4 class="h6 text-primary mb-1">Fulfillment & Driver</h4>
            <p class="text-sm text-muted mb-0">Assigned Driver: <strong>${order.driver}</strong></p>
            <p class="text-sm text-muted mb-0">Drop-off Point: <strong>${profile.address}</strong></p>
          </div>
          <div class="col-md-6">
            <h4 class="h6 text-primary mb-1">Included Grocery Items (${order.itemsCount} Total)</h4>
            <p class="text-sm text-muted mb-0">${order.items.join(', ')}</p>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center pt-2 border-top flex-wrap gap-2">
          <span class="text-xs text-success font-weight-bold">✓ Doorstep verification photo will be sent via SMS</span>
          <div class="d-flex gap-2">
            <a href="tel:18004653227" class="btn btn-sm btn-outline-secondary">Support Desk</a>
            <a href="shop.html" class="btn btn-sm btn-outline-success">Reorder Items</a>
          </div>
        </div>
      `;
      allOrdersContainer.appendChild(card);
    });
  }

  // =========================================================================
  // 7. RECURRING SCHEDULES SECTION (VIEW 4)
  // =========================================================================
  function renderRecurringSection(profile) {
    if (!recurringListContainer) return;
    recurringListContainer.innerHTML = '';

    if (profile.recurring.length === 0) {
      recurringListContainer.innerHTML = `
        <div class="card p-5 text-center border-2 shadow-sm" style="border-radius: var(--border-radius-md);">
          <div style="font-size: 3rem; margin-bottom: 12px;">🔄</div>
          <h3 class="h5 font-weight-bold text-primary mb-2">No Recurring Schedules Set</h3>
          <p class="text-muted text-sm mb-4">Set up an automated weekly delivery box so ${profile.name} never runs low on fresh produce and pantry staples.</p>
          <div>
            <button class="btn-custom btn-primary-custom" data-bs-toggle="modal" data-bs-target="#newRecurringModal">+ Setup First Schedule</button>
          </div>
        </div>
      `;
      return;
    }

    profile.recurring.forEach(rec => {
      const isPaused = rec.status === 'Paused';
      const card = document.createElement('div');
      card.className = 'card p-4 border-2 shadow-sm mb-3';
      card.style.borderRadius = 'var(--border-radius-md)';
      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <h3 class="h5 font-weight-bold text-primary mb-0">${rec.name}</h3>
              <span class="badge ${isPaused ? 'bg-warning text-dark' : 'bg-success text-white'} px-3 py-1">${rec.status}</span>
            </div>
            <p class="text-muted text-sm mb-1">Frequency: <strong>${rec.schedule}</strong> • Estimated Total: <strong>${rec.total}</strong></p>
            <p class="text-muted text-xs mb-0">Next Automated Drop-off: <strong class="text-primary">${rec.nextDelivery}</strong></p>
          </div>

          <div class="d-flex align-items-center gap-2 flex-wrap">
            <button class="btn btn-sm ${isPaused ? 'btn-success' : 'btn-outline-secondary'} btn-rec-toggle" data-id="${rec.id}">
              ${isPaused ? '▶ Resume' : '⏸ Pause'}
            </button>
            <button class="btn btn-sm btn-outline-warning btn-rec-skip" data-id="${rec.id}">
              ⏭ Skip Next
            </button>
            <button class="btn btn-sm btn-outline-danger btn-rec-cancel" data-id="${rec.id}">
              ✕ Cancel
            </button>
          </div>
        </div>
      `;

      // Recurring Action Listeners
      card.querySelector('.btn-rec-toggle').addEventListener('click', () => {
        rec.status = rec.status === 'Active' ? 'Paused' : 'Active';
        refreshAllViews();
        if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
          window.SeniorGrocery.showToast(`Recurring schedule "${rec.name}" is now ${rec.status}.`, 'info');
        }
      });

      card.querySelector('.btn-rec-skip').addEventListener('click', () => {
        if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
          window.SeniorGrocery.showToast(`Skipped upcoming delivery for "${rec.name}". Next scheduled run updated.`, 'warning');
        }
      });

      card.querySelector('.btn-rec-cancel').addEventListener('click', () => {
        if (confirm(`Are you sure you want to cancel the recurring delivery plan "${rec.name}"?`)) {
          profile.recurring = profile.recurring.filter(r => r.id !== rec.id);
          refreshAllViews();
          if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
            window.SeniorGrocery.showToast(`Cancelled schedule "${rec.name}".`, 'danger');
          }
        }
      });

      recurringListContainer.appendChild(card);
    });
  }

  // =========================================================================
  // 8. SAVED LISTS & PANTRY (VIEW 5)
  // =========================================================================
  function renderSavedListsSection(profile) {
    if (!savedListsContainer) return;
    savedListsContainer.innerHTML = '';

    if (profile.savedLists.length === 0) {
      savedListsContainer.innerHTML = `
        <div class="card p-5 text-center border-2 shadow-sm" style="border-radius: var(--border-radius-md);">
          <div style="font-size: 3rem; margin-bottom: 12px;">🛒</div>
          <h3 class="h5 font-weight-bold text-primary mb-2">No Saved Bundles Yet</h3>
          <p class="text-muted text-sm mb-4">Browse our senior-friendly catalog to assemble custom grocery lists for ${profile.name}.</p>
          <div>
            <a href="shop.html" class="btn-custom btn-primary-custom">Explore Groceries</a>
          </div>
        </div>
      `;
      return;
    }

    profile.savedLists.forEach((list, idx) => {
      const card = document.createElement('div');
      card.className = 'card p-4 border-2 shadow-sm mb-4';
      card.style.borderRadius = 'var(--border-radius-md)';

      const totalCost = list.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
      const itemsListHtml = list.items.map(item => `
        <div class="d-flex justify-content-between align-items-center py-2 border-bottom text-sm">
          <div class="d-flex align-items-center gap-2">
            <span class="badge bg-light text-primary border px-2 py-1">Qty: ${item.quantity}</span>
            <span><strong>${item.name}</strong> <span class="text-muted text-xs">(${item.weight})</span></span>
          </div>
          <span class="font-weight-bold text-primary">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('');

      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
          <div>
            <h3 class="h5 font-weight-bold text-primary mb-1">${list.name}</h3>
            <p class="text-muted text-xs mb-0">${list.items.length} Essential Products • Estimated Total: <strong class="text-primary">$${totalCost.toFixed(2)}</strong></p>
          </div>
          <button class="btn-custom btn-primary-custom btn-sm btn-reorder-all" data-idx="${idx}">
            🛒 Reorder Entire Bundle
          </button>
        </div>

        <div class="mb-2">
          ${itemsListHtml}
        </div>
      `;

      card.querySelector('.btn-reorder-all').addEventListener('click', () => {
        reorderSavedList(profile, idx);
      });

      savedListsContainer.appendChild(card);
    });
  }

  function reorderSavedList(profile, listIdx) {
    const list = profile.savedLists[listIdx];
    if (!list) return;

    if (window.SeniorGrocery && window.SeniorGrocery.addToCart) {
      list.items.forEach(item => {
        window.SeniorGrocery.addToCart({
          id: item.id,
          name: item.name,
          price: item.price,
          weight: item.weight,
          image: `assets/images/products/product-${item.id}.svg`
        }, item.quantity);
      });

      if (window.SeniorGrocery.showToast) {
        window.SeniorGrocery.showToast(`Added ${list.items.length} items from "${list.name}" to cart for ${profile.name}!`, 'success');
      }
    }
  }

  // =========================================================================
  // 9. MODAL FORMS HANDLING (EDIT PROFILE, ADD SENIOR, NEW RECURRING)
  // =========================================================================
  function populateEditModalForm(profile) {
    const editName = document.getElementById('edit-senior-name');
    const editAddress = document.getElementById('edit-senior-address');
    const editInstructions = document.getElementById('edit-senior-instructions');
    const editWindow = document.getElementById('edit-senior-window');
    const editNotes = document.getElementById('edit-senior-notes');

    if (editName) editName.value = profile.name;
    if (editAddress) editAddress.value = profile.address;
    if (editInstructions) editInstructions.value = profile.instructions;
    if (editWindow) editWindow.value = profile.window;
    if (editNotes) editNotes.value = profile.notes || '';
  }

  function setupModalForms() {
    // 1. Edit Profile Form
    if (editProfileForm) {
      editProfileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const profile = getActiveProfile();
        profile.name = document.getElementById('edit-senior-name').value.trim();
        profile.address = document.getElementById('edit-senior-address').value.trim();
        profile.instructions = document.getElementById('edit-senior-instructions').value.trim();
        profile.window = document.getElementById('edit-senior-window').value;
        profile.notes = document.getElementById('edit-senior-notes').value.trim();

        refreshAllViews();

        const modalEl = document.getElementById('editProfileModal');
        if (modalEl && window.bootstrap) {
          const modalInstance = bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }

        if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
          window.SeniorGrocery.showToast(`Updated delivery specifications for ${profile.name}`, 'success');
        }
      });
    }

    // 2. Add Senior Form
    if (addSeniorForm) {
      addSeniorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('add-senior-name').value.trim();
        const address = document.getElementById('add-senior-address').value.trim();
        const instructions = document.getElementById('add-senior-instructions').value.trim();
        const windowVal = document.getElementById('add-senior-window').value;
        const notes = document.getElementById('add-senior-notes').value.trim();

        const newId = name.toLowerCase().replace(/[^a-z0-9]/g, '') || `senior-${Date.now()}`;
        const newAvatar = name.charAt(0).toUpperCase() || 'S';

        const newProfile = {
          id: newId,
          name: name,
          relationship: 'Family Member',
          avatar: newAvatar,
          address: address,
          instructions: instructions,
          window: windowVal,
          notes: notes,
          savedLists: [],
          activeOrders: [],
          recurring: []
        };

        profiles.push(newProfile);
        setActiveProfile(newId);
        addSeniorForm.reset();

        const modalEl = document.getElementById('addSeniorModal');
        if (modalEl && window.bootstrap) {
          const modalInstance = bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }

        if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
          window.SeniorGrocery.showToast(`Added new senior profile for ${name}!`, 'success');
        }
      });
    }

    // 3. New Recurring Schedule Form
    if (newRecurringForm) {
      newRecurringForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('rec-bundle-name').value.trim();
        const frequency = document.getElementById('rec-frequency').value;
        const startDate = document.getElementById('rec-start-date').value;
        const estimatedBudget = document.getElementById('rec-estimated-total').value.trim() || '$18.50';

        const profile = getActiveProfile();
        profile.recurring.push({
          id: `rec-${Date.now()}`,
          name: title,
          schedule: frequency,
          nextDelivery: startDate || 'Aug 25, 2026',
          total: estimatedBudget.startsWith('$') ? estimatedBudget : `$${estimatedBudget}`,
          status: 'Active'
        });

        refreshAllViews();
        newRecurringForm.reset();

        const modalEl = document.getElementById('newRecurringModal');
        if (modalEl && window.bootstrap) {
          const modalInstance = bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }

        if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
          window.SeniorGrocery.showToast(`Created new recurring schedule "${title}"!`, 'success');
        }
      });
    }
  }
});
