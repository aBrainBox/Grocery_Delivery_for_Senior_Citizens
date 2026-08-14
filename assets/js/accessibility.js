/**
 * RTL Layout Switcher Module
 * Handles right-to-left layout toggling.
 * Persists selection in localStorage.
 */

document.addEventListener('DOMContentLoaded', () => {
  const rtlBtn = document.getElementById('a11y-rtl-btn-nav');
  if (rtlBtn) {
    rtlBtn.addEventListener('click', () => {
      const isRTL = document.documentElement.getAttribute('dir') === 'rtl';
      applyRTL(!isRTL);
    });
  }

  function applyRTL(enable) {
    if (enable) {
      document.documentElement.setAttribute('dir', 'rtl');
      localStorage.setItem('a11y-rtl-layout', 'true');
      if (rtlBtn) {
        rtlBtn.classList.add('active');
        rtlBtn.setAttribute('aria-pressed', 'true');
      }
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
      localStorage.setItem('a11y-rtl-layout', 'false');
      if (rtlBtn) {
        rtlBtn.classList.remove('active');
        rtlBtn.setAttribute('aria-pressed', 'false');
      }
    }
    window.dispatchEvent(new Event('resize'));
  }

  // Set default state on load
  const savedRTL = localStorage.getItem('a11y-rtl-layout') === 'true';
  applyRTL(savedRTL);
});

// Run RTL detection immediately to prevent FOUC (Flash of Unstyled Content)
(function() {
  const savedRTL = localStorage.getItem('a11y-rtl-layout') === 'true';
  if (savedRTL) {
    document.documentElement.setAttribute('dir', 'rtl');
  }
})();
