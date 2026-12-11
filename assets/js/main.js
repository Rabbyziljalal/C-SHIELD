/* ==========================================================================
   C-SHIELD Main
   Initializes all modules and handles page-specific logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize navigation
  CShieldNav.init();

  // Initialize charts module
  CShieldCharts.init();

  // Back to top button
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        CShieldUtils.scrollToElement(target.id);
      }
    });
  });
});