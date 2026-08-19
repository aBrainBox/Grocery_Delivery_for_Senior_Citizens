/**
 * Caregiver Portal Dashboard Logic (caregiver-dashboard.js)
 * Manages Senior Profiles, saved grocery lists, active recurring order configurations,
 * and profile detail edits with persistent DOM feedback.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mock Senior Profiles state database
  const profiles = [
    {
      id: 'betty',
      name: 'Grandma Betty',
      avatar: 'B',
      address: '742 Evergreen Terrace, Springfield',
      instructions: 'Ring doorbell twice and leave on green bench. Betty moves slowly.',
      window: 'morning',
      notes: 'Loves fresh red apples. Needs lactose-free items.',
      savedLists: [
        {
          name: 'Grandma\'s Weekly Essentials',
          items: [
            { id: '2', name: 'Whole Milk (Lactose-Free)', price: 3.99, weight: 'half-gallon', quantity: 1 },
            { id: '3', name: 'Fresh Wheat Bread', price: 2.49, weight: 'loaf', quantity: 1 },
            { id: '1', name: 'Fresh Red Apples', price: 2.99, weight: '1 lb', quantity: 2 }
          ]
        },
        {
          name: 'Breakfast Staples',
          items: [
            { id: '4', name: 'Rolled Oats Oats', price: 4.29, weight: 'tub', quantity: 1 },
            { id: '7', name: 'Eggs Grade A Large', price: 2.99, weight: 'dozen', quantity: 1 }
          ]
        }
      ],
      activeOrders: [
        { number: '#SG-8041', value: '$12.46', date: 'Aug 18, 2026', status: 'Being Prepared' }
      ],
      recurring: [
        { id: 'rec-1', name: 'Weekly Essentials Box', schedule: 'Weekly', nextDelivery: 'Aug 20, 2026', total: '$12.46', status: 'Active' }
      ]
    },
    {
      id: 'frank',
      name: 'Grandfather Frank',
      avatar: 'F',
      address: '109 Pine Lane, Apartment 4B, Riverdale',
      instructions: 'Call on phone (555-0199) upon arrival. Dial 042 on building keypad.',
      window: 'afternoon',
      notes: 'Enjoys soft rolls and vegetable soups. Keep bags lightweight.',
      savedLists: [
        {
          name: 'Frank\'s Soft Bakery Essentials',
          items: [
            { id: '3', name: 'Fresh Wheat Bread', price: 2.49, weight: 'loaf', quantity: 2 },
            { id: '8', name: 'Fresh Bananas', price: 1.89, weight: 'bunch', quantity: 1 }
          ]
        }
      ],
      activeOrders: [],
      recurring: [
        { id: 'rec-2', name: 'Bakery Staples', schedule: 'Every 2 Weeks', nextDelivery: 'Aug 25, 2026', total: '$6.87', status: 'Active' }
      ]
    }
  ];

  let currentProfileId = 'betty';

  // DOM Elements
  const profilesContainer = document.getElementById('caregiver-profiles-list');
  const seniorDetailName = document.getElementById('senior-detail-name');
  const seniorAddress = document.getElementById('senior-address-text');
  const seniorInstructions = document.getElementById('senior-instructions-text');
  const seniorWindow = document.getElementById('senior-window-text');
  const seniorNotes = document.getElementById('senior-notes-text');
  
  // Tab panels containers
  const activeOrdersContainer = document.getElementById('caregiver-active-orders');
  const recurringOrdersContainer = document.getElementById('caregiver-recurring-orders');
  const savedListsContainer = document.getElementById('caregiver-saved-lists');

  // Edit Profile Form Inputs
  const editForm = document.getElementById('edit-profile-form');
  const editName = document.getElementById('edit-senior-name');
  const editAddress = document.getElementById('edit-senior-address');
  const editInstructions = document.getElementById('edit-senior-instructions');
  const editWindow = document.getElementById('edit-senior-window');
  const editNotes = document.getElementById('edit-senior-notes');

  // Initialize view
  if (profilesContainer) {
    renderProfiles();
    loadProfileDetails(currentProfileId);
    setupEventListeners();
  }

  function renderProfiles() {
    profilesContainer.innerHTML = '';
    profiles.forEach(p => {
      const card = document.createElement('div');
      card.className = `profile-card mb-3 ${p.id === currentProfileId ? 'active' : ''}`;
      card.setAttribute('data-id', p.id);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      
      const addressWords = p.address.split(' ');
      const displayAddress = addressWords.slice(0, 2).join(' ') + (addressWords.length > 2 ? '...' : '');

      card.innerHTML = `
        <div class="d-flex align-items-center gap-3 w-100">
          <div class="profile-avatar flex-shrink-0">${p.avatar}</div>
          <div class="flex-grow-1 min-w-0">
            <h3 class="h5 mb-1 text-truncate">${p.name}</h3>
            <p class="text-muted mb-0 text-truncate" style="max-width: 100%;">${displayAddress}</p>
          </div>
        </div>
      `;
      profilesContainer.appendChild(card);
    });
  }

  function loadProfileDetails(id) {
    const profile = profiles.find(p => p.id === id);
    if (!profile) return;
    
    currentProfileId = id;
    
    // Set UI labels
    if (seniorDetailName) seniorDetailName.textContent = profile.name;
    if (seniorAddress) seniorAddress.textContent = profile.address;
    if (seniorInstructions) seniorInstructions.textContent = profile.instructions;
    if (seniorWindow) {
      const displayWindows = { morning: 'Morning (8am - 12pm)', afternoon: 'Afternoon (12pm - 4pm)', evening: 'Evening (4pm - 8pm)' };
      seniorWindow.textContent = displayWindows[profile.window] || profile.window;
    }
    if (seniorNotes) seniorNotes.textContent = profile.notes || 'None';

    // Populate Edit Form if fields exist
    if (editName) editName.value = profile.name;
    if (editAddress) editAddress.value = profile.address;
    if (editInstructions) editInstructions.value = profile.instructions;
    if (editWindow) editWindow.value = profile.window;
    if (editNotes) editNotes.value = profile.notes || '';

    // Render Tab Panels
    renderActiveOrders(profile);
    renderRecurringOrders(profile);
    renderSavedLists(profile);
  }

  function renderActiveOrders(profile) {
    if (!activeOrdersContainer) return;
    if (profile.activeOrders.length === 0) {
      activeOrdersContainer.innerHTML = `
        <div class="text-center py-4">
          <p class="text-muted mb-0">No active grocery deliveries at the moment.</p>
          <a href="shop.html" class="btn-custom btn-primary-custom mt-3">Start New Order</a>
        </div>
      `;
    } else {
      activeOrdersContainer.innerHTML = '';
      profile.activeOrders.forEach(order => {
        const itemHtml = `
          <div class="border rounded p-3 mb-3 bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h4 class="h6 mb-1">Order ID: <strong>${order.number}</strong></h4>
              <p class="text-muted mb-0 text-sm">Delivery Target: ${order.date} | Value: ${order.value}</p>
            </div>
            <div class="d-flex align-items-center gap-3">
              <span class="badge bg-success px-3 py-2 text-white">${order.status}</span>
              <a href="checkout.html" class="btn btn-outline-success btn-sm">Track Order</a>
            </div>
          </div>
        `;
        activeOrdersContainer.innerHTML += itemHtml;
      });
    }
  }

  function renderRecurringOrders(profile) {
    if (!recurringOrdersContainer) return;
    if (profile.recurring.length === 0) {
      recurringOrdersContainer.innerHTML = `
        <div class="text-center py-4">
          <p class="text-muted">No scheduled recurring deliveries.</p>
        </div>
      `;
    } else {
      recurringOrdersContainer.innerHTML = '';
      profile.recurring.forEach(rec => {
        const isPaused = rec.status === 'Paused';
        const cardHtml = `
          <div class="border rounded p-3 mb-3 bg-light d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h4 class="h5 mb-1">${rec.name}</h4>
              <p class="text-muted mb-0 text-sm">Schedule: <strong>${rec.schedule}</strong> | Estimated Cost: ${rec.total}</p>
              <p class="text-muted mb-0 text-sm">Next Scheduled Delivery: <strong>${rec.nextDelivery}</strong></p>
            </div>
            <div class="d-flex align-items-center gap-2 rec-actions-group">
              <span class="badge ${isPaused ? 'bg-warning text-dark' : 'bg-primary text-white'} px-3 py-2">${rec.status}</span>
              <button class="btn btn-sm btn-outline-secondary btn-rec-toggle" data-id="${rec.id}">
                ${isPaused ? 'Resume' : 'Pause'}
              </button>
              <button class="btn btn-sm btn-outline-warning btn-rec-skip" data-id="${rec.id}">Skip Next</button>
              <button class="btn btn-sm btn-outline-danger btn-rec-cancel" data-id="${rec.id}">Cancel</button>
            </div>
          </div>
        `;
        recurringOrdersContainer.innerHTML += cardHtml;
      });
    }
  }

  function renderSavedLists(profile) {
    if (!savedListsContainer) return;
    if (profile.savedLists.length === 0) {
      savedListsContainer.innerHTML = `
        <p class="text-muted">No pre-assembled shopping lists found for this profile.</p>
      `;
    } else {
      savedListsContainer.innerHTML = '';
      profile.savedLists.forEach((list, idx) => {
        const itemsListHtml = list.items.map(item => `
          <li class="d-flex justify-content-between text-sm py-1 border-bottom">
            <span>${item.name} (${item.weight})</span>
            <span>Qty: ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</span>
          </li>
        `).join('');

        const totalCost = list.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);

        const cardHtml = `
          <div class="border rounded p-3 mb-3 bg-light">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h4 class="h6 mb-1 text-primary">${list.name}</h4>
                <p class="text-muted mb-0 text-xs">${list.items.length} items | Estimated Total: $${totalCost.toFixed(2)}</p>
              </div>
              <button class="btn-custom btn-primary-custom btn-sm btn-reorder-list" data-list-idx="${idx}">
                Reorder Entire List
              </button>
            </div>
            <ul class="list-unstyled mb-0 px-2">
              ${itemsListHtml}
            </ul>
          </div>
        `;
        savedListsContainer.innerHTML += cardHtml;
      });
    }
  }

  function setupEventListeners() {
    // Switching Senior Profile Click listener
    profilesContainer.addEventListener('click', (e) => {
      const card = e.target.closest('.profile-card');
      if (!card) return;
      const id = card.getAttribute('data-id');
      
      // Update UI active card
      document.querySelectorAll('.profile-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      
      loadProfileDetails(id);
    });

    // Profile Keyboard triggers (Enter / Space)
    profilesContainer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const card = e.target.closest('.profile-card');
        if (card) card.click();
      }
    });

    // Edit Profile Save Form handler
    if (editForm) {
      editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const profile = profiles.find(p => p.id === currentProfileId);
        if (!profile) return;

        // Apply input overrides
        profile.name = editName.value.trim();
        profile.address = editAddress.value.trim();
        profile.instructions = editInstructions.value.trim();
        profile.window = editWindow.value;
        profile.notes = editNotes.value.trim();

        // Save and update
        renderProfiles();
        loadProfileDetails(currentProfileId);

        if (window.SeniorGrocery && window.SeniorGrocery.showToast) {
          window.SeniorGrocery.showToast(`Saved changes for ${profile.name} successfully.`, 'success');
        }

        // Close bootstrap modal if open
        const modalEl = document.getElementById('editProfileModal');
        if (modalEl) {
          const bootstrapModalInstance = bootstrap.Modal.getInstance(modalEl);
          if (bootstrapModalInstance) bootstrapModalInstance.hide();
        }
      });
    }

    // Saved Lists Quick Reorder trigger
    if (savedListsContainer) {
      savedListsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-reorder-list');
        if (!btn) return;

        const profile = profiles.find(p => p.id === currentProfileId);
        const listIdx = parseInt(btn.getAttribute('data-list-idx'));
        if (!profile || isNaN(listIdx)) return;

        const list = profile.savedLists[listIdx];
        if (list && window.SeniorGrocery) {
          list.items.forEach(item => {
            window.SeniorGrocery.addToCart({
              id: item.id,
              name: item.name,
              price: item.price,
              weight: item.weight,
              image: `assets/images/products/product-${item.id}.svg`
            }, item.quantity);
          });
          window.SeniorGrocery.showToast(`Added all items from list "${list.name}" to Cart.`, 'success');
        }
      });
    }

    // Recurring Order Schedule modifiers
    if (recurringOrdersContainer) {
      recurringOrdersContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const id = btn.getAttribute('data-id');
        const profile = profiles.find(p => p.id === currentProfileId);
        if (!profile || !id) return;

        const rec = profile.recurring.find(r => r.id === id);
        if (!rec) return;

        if (btn.classList.contains('btn-rec-toggle')) {
          rec.status = rec.status === 'Active' ? 'Paused' : 'Active';
          window.SeniorGrocery.showToast(`Schedule status updated to: ${rec.status}`, 'success');
        } else if (btn.classList.contains('btn-rec-skip')) {
          window.SeniorGrocery.showToast(`Skipped next delivery on ${rec.nextDelivery} for "${rec.name}" box.`, 'success');
        } else if (btn.classList.contains('btn-rec-cancel')) {
          if (confirm(`Are you sure you want to cancel the recurring schedule "${rec.name}"?`)) {
            profile.recurring = profile.recurring.filter(r => r.id !== id);
            window.SeniorGrocery.showToast(`Cancelled recurring delivery.`, 'danger');
          }
        }
        
        renderRecurringOrders(profile);
      });
    }
  }
});
