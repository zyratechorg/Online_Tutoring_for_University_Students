document.addEventListener('DOMContentLoaded', () => {
  // Check if GSAP is loaded
  if (typeof gsap === 'undefined') return;

  // Hero section entry animations
  if (document.querySelector('.hero-title')) {
    gsap.from('.hero-title', {
      duration: 1,
      y: 40,
      ease: 'power3.out'
    });
  }

  if (document.querySelector('.hero-subtitle')) {
    gsap.from('.hero-subtitle', {
      duration: 1,
      y: 20,
      delay: 0.3,
      ease: 'power3.out'
    });
  }

  if (document.querySelector('.hero-search-container')) {
    gsap.from('.hero-search-container', {
      duration: 1,
      y: 30,
      delay: 0.5,
      ease: 'power3.out'
    });
  }

  // Staggered reveals for cards (using direct GSAP stagger)
  const cards = document.querySelectorAll('.reveal-card');
  if (cards.length > 0) {
    gsap.from(cards, {
      duration: 0.8,
      y: 30,
      stagger: 0.12,
      ease: 'power2.out',
      delay: 0.2
    });
  }

  // Dashboard stats numerical counter animation
  const counters = document.querySelectorAll('.dashboard-counter');
  counters.forEach(counter => {
    const targetVal = parseFloat(counter.getAttribute('data-target') || '0');
    if (isNaN(targetVal)) return;

    const isCurrency = counter.getAttribute('data-currency') === 'true';
    const isDecimal = counter.getAttribute('data-decimal') === 'true';
    const suffix = counter.getAttribute('data-suffix') || '';

    const counterObj = { value: 0 };
    gsap.to(counterObj, {
      value: targetVal,
      duration: 2.0,
      ease: 'power2.out',
      onUpdate: () => {
        let displayVal = '';
        if (isDecimal) {
          displayVal = counterObj.value.toFixed(1);
        } else {
          displayVal = Math.floor(counterObj.value);
        }

        if (isCurrency) {
          counter.textContent = `$${displayVal}`;
        } else {
          counter.textContent = `${displayVal}${suffix}`;
        }
      }
    });
  });
});
