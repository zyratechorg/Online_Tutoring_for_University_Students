document.addEventListener('DOMContentLoaded', () => {
  // Navigation Tabs for Tutor Dashboard
  const sidebarLinks = document.querySelectorAll('.tutor-sidebar-link');
  const contentPanels = document.querySelectorAll('.tutor-panel');

  if (!sidebarLinks.length || !contentPanels.length) return;

  const switchTab = (tabId) => {
    sidebarLinks.forEach(link => {
      if (link.getAttribute('data-panel') === tabId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    contentPanels.forEach(panel => {
      if (panel.id === tabId) {
        panel.style.display = 'block';
      } else {
        panel.style.display = 'none';
      }
    });
  };

  sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const panelId = link.getAttribute('data-panel');
      if (panelId) {
        switchTab(panelId);
        
        // Update URL hash/query parameter without page reload
        const url = new URL(window.location);
        url.searchParams.set('panel', panelId);
        window.history.pushState({}, '', url);
      }
    });
  });

  // Handle URL Panel parameters
  const urlParams = new URLSearchParams(window.location.search);
  const activePanel = urlParams.get('panel') || 'overview';
  switchTab(activePanel);

  // Availability Grid Interactive slot toggling
  const availabilitySlots = document.querySelectorAll('.availability-toggle-slot');
  availabilitySlots.forEach(slot => {
    slot.addEventListener('click', () => {
      slot.classList.toggle('active');
      const isActive = slot.classList.contains('active');
      const badge = slot.querySelector('.badge');
      if (badge) {
        if (isActive) {
          badge.className = 'badge bg-success';
          badge.textContent = 'Available';
        } else {
          badge.className = 'badge bg-secondary';
          badge.textContent = 'Unavailable';
        }
      }
    });
  });

  // Add student note mockup
  const noteInput = document.getElementById('newStudentNoteText');
  const addNoteBtn = document.getElementById('addStudentNoteBtn');
  const notesContainer = document.getElementById('studentNotesContainer');

  if (noteInput && addNoteBtn && notesContainer) {
    addNoteBtn.addEventListener('click', () => {
      const noteText = noteInput.value.trim();
      if (!noteText) return;

      const dateStr = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      const noteLi = document.createElement('div');
      noteLi.className = 'border-bottom pb-2 mb-2';
      noteLi.innerHTML = `
        <div class="d-flex justify-content-between text-muted small mb-1">
          <span>${dateStr}</span>
          <span class="badge bg-info-bg text-info">General Note</span>
        </div>
        <p class="mb-0 text-dark small">${noteText}</p>
      `;

      notesContainer.insertBefore(noteLi, notesContainer.firstChild);
      noteInput.value = '';
    });
  }

  // Profile Edit form handling
  const profileForm = document.getElementById('tutorProfileEditForm');
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Tutor profile settings updated successfully!');
    });
  }
});
