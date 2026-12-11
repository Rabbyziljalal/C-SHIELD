/* ==========================================================================
   C-SHIELD Navigation
   Sidebar, mobile menu, active state, smooth scrolling
   ========================================================================== */

const CShieldNav = (() => {
  const sidebar = document.querySelector('.sidebar');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const overlay = document.querySelector('.mobile-overlay');
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const navLinks = document.querySelectorAll('.nav-link');

  // Toggle sidebar on mobile
  const toggleSidebar = () => {
    const isOpen = sidebar.classList.contains('open');
    if (isOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  };

  const openSidebar = () => {
    sidebar.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeSidebar = () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  // Set active navigation based on current page
  const setActiveNav = () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const pageName = currentPage.replace('.html', '');

    // Sidebar links
    sidebarLinks.forEach(link => {
      const href = link.getAttribute('href');
      const linkPage = href ? href.split('/').pop().replace('.html', '') : '';
      if (linkPage === pageName || (pageName === '' && linkPage === 'index')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Top nav links (desktop)
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const linkPage = href ? href.split('/').pop().replace('.html', '') : '';
      if (linkPage === pageName || (pageName === '' && linkPage === 'index')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };

  // Close sidebar when clicking overlay
  const init = () => {
    if (mobileToggle) {
      mobileToggle.addEventListener('click', toggleSidebar);
    }
    if (overlay) {
      overlay.addEventListener('click', closeSidebar);
    }

    // Close sidebar when clicking a link (mobile)
    sidebarLinks.forEach(link => {
      link.addEventListener('click', closeSidebar);
    });

    // Set active nav on load
    setActiveNav();

    // Handle escape key to close sidebar
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSidebar();
      }
    });
  };

  return {
    init,
    openSidebar,
    closeSidebar,
    setActiveNav
  };
})();

// Initialize navigation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  CShieldNav.init();
});