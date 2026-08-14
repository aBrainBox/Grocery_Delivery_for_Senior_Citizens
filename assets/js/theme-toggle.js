/**
 * Theme Toggle Functionality
 * Handles Light/Dark mode switching and persists preferences in localStorage.
 */

document.addEventListener('DOMContentLoaded', () => {
  const themeToggleButtons = document.querySelectorAll('[id^="theme-toggle-btn"]');
  
  // Set theme from localStorage or fallback to system preference
  const currentTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  
  applyTheme(currentTheme);

  // Bind event listeners to all theme toggles on the page
  themeToggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
      applyTheme(activeTheme);
    });
  });

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
      updateToggleIcons(true);
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
      updateToggleIcons(false);
    }
  }

  function updateToggleIcons(isDark) {
    themeToggleButtons.forEach(btn => {
      // Find text label and icon inside the button to update accessibility state
      const textSpan = btn.querySelector('.theme-text-label');
      if (textSpan) {
        textSpan.textContent = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
      }
      
      // Update SVG icons if present
      const darkIcon = btn.querySelector('.theme-icon-dark');
      const lightIcon = btn.querySelector('.theme-icon-light');
      if (darkIcon && lightIcon) {
        if (isDark) {
          darkIcon.style.display = 'none';
          lightIcon.style.display = 'inline-block';
        } else {
          darkIcon.style.display = 'inline-block';
          lightIcon.style.display = 'none';
        }
      }
    });
  }
});

// Run theme detection immediately to prevent FOUC (Flash of Unstyled Content)
(function() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark-mode-detected');
    // We add a listener to apply it to body once it compiles
    document.addEventListener('DOMContentLoaded', () => {
      document.body.classList.add('dark-mode');
    });
  }
})();
