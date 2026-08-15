document.addEventListener('DOMContentLoaded', () => {
  const filterForm = document.getElementById('tutorFiltersForm');
  const sortBySelect = document.getElementById('sortBySelect');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  const tutorsGrid = document.getElementById('tutorsGridContainer');

  if (!tutorsGrid) return;

  const getTutors = () => Array.from(tutorsGrid.querySelectorAll('.tutor-item-card'));

  const applyFilters = () => {
    const tutors = getTutors();
    
    // Read input values
    const searchVal = document.getElementById('filterSearch')?.value.toLowerCase() || '';
    const subject = document.getElementById('filterSubject')?.value || 'all';
    const maxPrice = parseInt(document.getElementById('filterPriceRange')?.value || '150');
    const minRating = parseFloat(document.getElementById('filterRating')?.value || '0');
    const experience = document.getElementById('filterExperience')?.value || 'all';
    const level = document.getElementById('filterLevel')?.value || 'all';
    const sessionType = document.getElementById('filterSessionType')?.value || 'all';

    // Update price label indicator if exists
    const priceIndicator = document.getElementById('priceIndicatorVal');
    if (priceIndicator) {
      priceIndicator.textContent = `$${maxPrice}`;
    }

    let visibleCount = 0;

    tutors.forEach(t => {
      const name = t.querySelector('.tutor-name')?.textContent.toLowerCase() || '';
      const tSubject = t.getAttribute('data-subject') || '';
      const price = parseInt(t.getAttribute('data-price') || '0');
      const rating = parseFloat(t.getAttribute('data-rating') || '0');
      const exp = parseInt(t.getAttribute('data-experience') || '0');
      const tLevel = t.getAttribute('data-level') || '';
      const tType = t.getAttribute('data-type') || '';

      let show = true;

      // Filter matches
      if (searchVal && !name.includes(searchVal)) show = false;
      if (subject !== 'all' && tSubject !== subject) show = false;
      if (price > maxPrice) show = false;
      if (rating < minRating) show = false;
      
      if (experience !== 'all') {
        if (experience === '1-3' && (exp < 1 || exp > 3)) show = false;
        if (experience === '4-7' && (exp < 4 || exp > 7)) show = false;
        if (experience === '8+' && exp < 8) show = false;
      }

      if (level !== 'all' && tLevel !== level) show = false;
      if (sessionType !== 'all' && tType !== sessionType) show = false;

      if (show) {
        t.style.display = 'block';
        visibleCount++;
      } else {
        t.style.display = 'none';
      }
    });

    // Update dynamic results counter
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
      resultsCount.textContent = `${visibleCount} tutor${visibleCount === 1 ? '' : 's'} found`;
    }

    sortTutors();
  };

  const sortTutors = () => {
    const tutors = getTutors().filter(t => t.style.display !== 'none');
    const sortBy = sortBySelect?.value || 'recommended';

    tutors.sort((a, b) => {
      if (sortBy === 'price-low') {
        return parseInt(a.getAttribute('data-price')) - parseInt(b.getAttribute('data-price'));
      }
      if (sortBy === 'price-high') {
        return parseInt(b.getAttribute('data-price')) - parseInt(a.getAttribute('data-price'));
      }
      if (sortBy === 'rating') {
        return parseFloat(b.getAttribute('data-rating')) - parseFloat(a.getAttribute('data-rating'));
      }
      if (sortBy === 'experience') {
        return parseInt(b.getAttribute('data-experience')) - parseInt(a.getAttribute('data-experience'));
      }
      return 0; // Default recommended
    });

    // Re-append to DOM in sorted order
    tutors.forEach(t => tutorsGrid.appendChild(t));
  };

  // Bind change and input events
  if (filterForm) {
    filterForm.addEventListener('change', applyFilters);
    const searchInput = document.getElementById('filterSearch');
    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
    const priceRangeInput = document.getElementById('filterPriceRange');
    if (priceRangeInput) {
      priceRangeInput.addEventListener('input', applyFilters);
    }
  }

  if (sortBySelect) {
    sortBySelect.addEventListener('change', sortTutors);
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (filterForm) {
        filterForm.reset();
      }
      // Re-trigger label text reset
      const priceIndicator = document.getElementById('priceIndicatorVal');
      if (priceIndicator) {
        priceIndicator.textContent = '$150';
      }
      applyFilters();
    });
  }

  // Initial trigger to configure labels and states
  applyFilters();
});
