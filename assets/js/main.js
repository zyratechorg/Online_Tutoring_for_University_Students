document.addEventListener('DOMContentLoaded', () => {
  // Bugfix: Remove 'theme-toggle-btn' class from hamburger toggle to prevent it toggling theme instead of menu
  const menuToggle = document.getElementById('mobileMenuToggle');
  if (menuToggle) {
    menuToggle.classList.remove('theme-toggle-btn');
  }

  // Theme toggle visual sync
  const updateToggleButtons = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const icons = document.querySelectorAll('.theme-toggle-btn svg');
    icons.forEach(icon => {
      if (currentTheme === 'dark') {
        // Sun icon
        icon.innerHTML = '<path d="M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" stroke="currentColor" fill="none" stroke-width="2"/><path d="M3 12h1M20 12h1M12 3v1M12 20v1M5.6 5.6l.7.7M17.7 17.7l.7.7M5.6 17.7l.7-.7M17.7 5.6l-.7.7" stroke="currentColor" stroke-width="2"/>';
      } else {
        // Moon icon
        icon.innerHTML = '<path d="M12 3c.132 0 .263 0 .393.007a7.5 7.5 0 0 0 7.92 12.446A9 9 0 1 1 12 2.999z" stroke="currentColor" fill="none" stroke-width="2"/>';
      }
    });
  };

  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateToggleButtons();
    });
  });

  updateToggleButtons();

  // RTL Toggle listener
  const rtlToggleBtns = document.querySelectorAll('.rtl-toggle-btn');
  rtlToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentRTL = document.documentElement.getAttribute('dir') === 'rtl';
      const newRTL = !currentRTL;
      document.documentElement.setAttribute('dir', newRTL ? 'rtl' : 'ltr');
      localStorage.setItem('rtl', newRTL.toString());
    });
  });

  // Mobile menu control with backdrop overlay & close button
  const mobileNav = document.getElementById('mobileNavbarContent');
  
  if (mobileNav) {
    // Reposition Theme/RTL toggles from the drawer header to the drawer bottom for better UX
    const togglesContainer = mobileNav.querySelector('.border-bottom .d-flex.gap-2.align-items-center');
    const signInContainer = mobileNav.querySelector('.mt-4.d-grid');
    if (togglesContainer && signInContainer) {
      togglesContainer.className = 'd-flex justify-content-center gap-3 mb-3';
      signInContainer.parentNode.insertBefore(togglesContainer, signInContainer);
    }

    // 1. Dynamically inject and append drawer backdrop to body
    const backdrop = document.createElement('div');
    backdrop.className = 'mobile-drawer-backdrop';
    document.body.appendChild(backdrop);
    
    // 2. Dynamically inject a Close button ('X') in the mobile drawer header
    const drawerHeader = mobileNav.querySelector('.border-bottom');
    if (drawerHeader) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'btn p-1 text-secondary border-0';
      closeBtn.id = 'mobileMenuClose';
      closeBtn.setAttribute('aria-label', 'Close menu');
      closeBtn.style.cssText = 'width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; background: none;';
      closeBtn.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      `;
      drawerHeader.appendChild(closeBtn);
      
      // Close tap event
      closeBtn.addEventListener('click', () => {
        mobileNav.classList.remove('show');
        backdrop.classList.remove('show');
        if (menuToggle) {
          menuToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
    
    // Hamburger menu toggle event
    if (menuToggle) {
      menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        mobileNav.classList.toggle('show');
        const show = mobileNav.classList.contains('show');
        backdrop.classList.toggle('show', show);
        menuToggle.setAttribute('aria-expanded', show);
      });
    }
    
    // Close drawer when clicking backdrop
    backdrop.addEventListener('click', () => {
      mobileNav.classList.remove('show');
      backdrop.classList.remove('show');
      if (menuToggle) {
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Mobile drawer nested dropdowns (like Home sub-menu option)
  const mobileDropdowns = document.querySelectorAll('.mobile-navbar-drawer .nav-item');
  mobileDropdowns.forEach(item => {
    const link = item.querySelector('.nav-link-custom');
    const submenu = item.querySelector('div');
    if (link && submenu) {
      // Setup flex layout and append chevron arrow indicator
      link.style.display = 'flex';
      link.style.justifyContent = 'space-between';
      link.style.alignItems = 'center';
      
      const chevron = document.createElement('span');
      chevron.innerHTML = '▾';
      chevron.className = 'ms-2';
      chevron.style.transition = 'transform 0.3s ease';
      link.appendChild(chevron);
      
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const isOpen = item.classList.toggle('active');
        chevron.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0)';
      });
    }
  });

  // Password fields visibility toggle
  const passwordToggles = document.querySelectorAll('.password-toggle-icon');
  passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      const parent = toggle.closest('.form-floating-custom');
      const input = parent.querySelector('input');
      if (input) {
        const isPassword = input.getAttribute('type') === 'password';
        input.setAttribute('type', isPassword ? 'text' : 'password');
        
        // Update eye icon state
        const svg = toggle.querySelector('svg');
        if (isPassword) {
          // Open eye
          svg.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" fill="none" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" fill="none" stroke-width="2"/>';
        } else {
          // Slash eye
          svg.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" fill="none" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" fill="none" stroke-width="2"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2"/>';
        }
      }
    });
  });

  // Smooth back to top link or other internal link scrolls
  const localScrollLinks = document.querySelectorAll('a[href^="#"]:not([href="#"]):not(.carousel-control-prev):not(.carousel-control-next)');
  localScrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Newsletter form submission overlay (Mock)
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input[type="email"]').value;
      if (email) {
        alert(`Thank you for subscribing with ${email}! You will now receive academic tips and platform updates.`);
        newsletterForm.reset();
      }
    });
  }

  // Favorite Heart Buttons (Global setup)
  const favoriteButtons = document.querySelectorAll('.favorite-btn');
  favoriteButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('active');
      const isFav = btn.classList.contains('active');
      const svg = btn.querySelector('svg');
      if (isFav) {
        svg.setAttribute('fill', '#EF4444');
        svg.setAttribute('stroke', '#EF4444');
      } else {
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
      }
    });
  });

  // Dynamic active navigation class sync
  const path = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link-custom');
  const subjectPages = ['subjects.html', 'engineering.html', 'commerce.html', 'science.html', 'computer-science.html', 'mathematics.html', 'statistics.html'];
  const coursePages = ['courses.html', 'course-details.html'];
  const blogPages = ['blog.html', 'blog-details.html'];
  const tutorPages = ['tutors.html', 'tutor-details.html'];

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    let isCurrent = false;

    if (href === 'index.html' && (path === 'index.html' || path === 'home-2.html')) {
      isCurrent = true;
    } else if (href === 'tutors.html' && tutorPages.includes(path)) {
      isCurrent = true;
    } else if (href === 'subjects.html' && subjectPages.includes(path)) {
      isCurrent = true;
    } else if (href === 'courses.html' && coursePages.includes(path)) {
      isCurrent = true;
    } else if (href === 'blog.html' && blogPages.includes(path)) {
      isCurrent = true;
    } else if (href === 'contact.html' && path === 'contact.html') {
      isCurrent = true;
    }

    if (isCurrent) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Dashboard sidebar responsive drawer toggling logic
  const sidebar = document.querySelector('.dashboard-sidebar');
  const navContainer = document.querySelector('.navbar-custom .container');
  const brandLogo = document.querySelector('.navbar-custom .brand-logo');
  
  if (sidebar && brandLogo && navContainer) {
    // 1. Create and inject sidebar menu hamburger toggler button next to brand logo
    const sidebarToggle = document.createElement('button');
    sidebarToggle.className = 'btn p-1 text-primary border-0 sidebar-toggle-btn me-2';
    sidebarToggle.id = 'sidebarMenuToggle';
    sidebarToggle.setAttribute('aria-label', 'Toggle Dashboard Sidebar');
    sidebarToggle.style.cssText = 'background: none; display: flex; align-items: center; justify-content: center;';
    sidebarToggle.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
    `;
    
    // Wrap logo and toggle button in a d-flex container for alignment
    const logoWrapper = document.createElement('div');
    logoWrapper.className = 'd-flex align-items-center';
    brandLogo.parentNode.insertBefore(logoWrapper, brandLogo);
    logoWrapper.appendChild(sidebarToggle);
    logoWrapper.appendChild(brandLogo);
    
    // 2. Create sidebar overlay backdrop
    const sidebarBackdrop = document.createElement('div');
    sidebarBackdrop.className = 'mobile-drawer-backdrop';
    document.body.appendChild(sidebarBackdrop);
    
    // 3. Create Close button ("X") in the sidebar top
    const sidebarHeader = document.createElement('div');
    sidebarHeader.className = 'justify-content-between align-items-center mb-4 sidebar-header-custom border-bottom pb-3';
    sidebarHeader.innerHTML = `
      <span class="fw-bold small text-secondary">Dashboard Menu</span>
      <button class="btn p-1 text-secondary border-0" id="sidebarMenuClose" style="background: none; display: flex; align-items: center; justify-content: center;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;
    sidebar.insertBefore(sidebarHeader, sidebar.firstChild);
    
    const closeBtn = document.getElementById('sidebarMenuClose');
    
    // Toggle Event listeners
    sidebarToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('show');
      const show = sidebar.classList.contains('show');
      sidebarBackdrop.classList.toggle('show', show);
    });
    
    const closeSidebar = () => {
      sidebar.classList.remove('show');
      sidebarBackdrop.classList.remove('show');
    };
    
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    sidebarBackdrop.addEventListener('click', closeSidebar);
    
    // Close sidebar drawer when clicking sidebar links (dashboard and tutor dashboards)
    const sidebarLinks = sidebar.querySelectorAll('.dashboard-sidebar-link, .tutor-sidebar-link');
    sidebarLinks.forEach(link => {
      link.addEventListener('click', closeSidebar);
    });
  }

  // Create back to top button dynamically
  const backToTopBtn = document.createElement('button');
  backToTopBtn.id = 'backToTop';
  backToTopBtn.className = 'back-to-top-btn';
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  backToTopBtn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="18 15 12 9 6 15"></polyline>
    </svg>
  `;
  document.body.appendChild(backToTopBtn);

  // Show/hide on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  });

  // Scroll to top on click
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
});
