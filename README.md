# Golden Care Groceries - Grocery Delivery for Senior Citizens HTML Template

A commercial-grade, senior-friendly eCommerce template designed for ThemeForest, caregiving agencies, grocery services, and community assisted-living platforms.

## Core Design Principles

- **Dignity & Simplicity**: Large touch targets (min 44px), clean structures, and warm, reassuring tones. Avoiding medical or demeaning senior imagery.
- **Typography & Theme switcher**: Atkinson Hyperlegible, Inter, and Poppins font stacks with persistent Dark Mode toggle saved in `localStorage`.
- **RTL Layout Switcher**: Circular switcher button toggles right-to-left layout alignment for languages like Arabic/Hebrew, preserving settings in `localStorage`.
- **Unified Cart System**: Fully functional shopping cart that maintains items across all pages using `localStorage`.
- **Interactive Caregiver Portal**: Toggle and edit Senior Profiles, manage automated recurring schedules (Pause/Skip/Cancel), save list selections, and reorder full bundles in one click.
- **Simulated Order Tracking**: Delivery timeline animation that advances automatically to give users real-time updates.

---

## File Structure

```text
/grocery-delivery-seniors/
│
├── index.html                   # Homepage 1 (Senior Focus)
├── home-2.html                  # Homepage 2 (Caregiver Focus)
├── shop.html                    # Catalog page (Filters, Search, Sort)
├── product-details.html         # Single product detailed sheet
├── household-essentials.html    # Custom category page (Essentials)
├── senior-favorites.html        # Custom favorites and quick repurchase boxes
├── cart.html                    # Cart list manager
├── checkout.html                # 5-step simplified checkout
├── blog.html                    # Blog list page
├── blog-details.html            # Article single reader
├── contact.html                 # Inquiry form and support helplines
├── dashboard.html               # Dedicated Caregiver & Family Dashboard
├── login.html                   # Clean, visible login
├── signup.html                  # Registration sheet
├── 404.html                     # Error sheet with integrated search
│
├── assets/
│   ├── css/
│   │   ├── bootstrap.min.css    # Bootstrap 5 layout-only copy
│   │   ├── style.css            # Base stylesheet & light variables
│   │   ├── dark.css             # Dark Mode variable overrides
│   │   └── animations.css       # Micro-interactions transitions
│   │
│   ├── js/
│   │   ├── main.js              # Header toggle, global Cart functions, shop search
│   │   ├── theme-toggle.js      # Light/Dark toggler
│   │   ├── accessibility.js     # RTL layout switcher toggle
│   │   ├── caregiver-dashboard.js # Portal state management
│   │   ├── order-tracking.js    # Delivery progress tracking
│   │   └── animations.js        # GSAP reveal animations trigger
│   │
│   ├── images/                  # Local assets
│   ├── icons/
│   └── fonts/
│
└── README.md                    # Documentation
```

---

## Integration and Customization

### Local Development / Running
1. Open any HTML page (e.g. `index.html`) in a modern browser.
2. Open the browser DevTools Console to verify there are zero script errors.
3. Toggle Light/Dark Mode or RTL alignment and reload to confirm persistence.
4. Add items to the cart, navigate to `cart.html` and confirm totals recalculate automatically. Proceed to checkout to test the multistep validation.
5. Visit `login.html` and click **Enter Caregiver Portal** (mock credentials pre-filled) to view the fully interactive caregiver dashboard.

### Adding New Products
Add a button element to any page with the following structure, and the global cart scripts in `main.js` will automatically hook it up:
```html
<button class="btn-buy-now" 
        data-product-id="10" 
        data-product-name="Peanut Butter" 
        data-product-price="3.99" 
        data-product-weight="16 oz Jar" 
        data-product-image="assets/images/products/product-10.svg">
  Add to Cart
</button>
```
