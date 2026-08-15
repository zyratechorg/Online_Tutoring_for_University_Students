document.addEventListener('DOMContentLoaded', () => {
  // Navigation Tabs for Dashboard
  const sidebarLinks = document.querySelectorAll('.dashboard-sidebar-link');
  const contentPanels = document.querySelectorAll('.dashboard-panel');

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

  // Load last booked session dynamically if present
  const bookedSuccessAlert = document.getElementById('bookedSuccessAlert');
  if (urlParams.get('booked') === 'true' && bookedSuccessAlert) {
    const lastBooking = JSON.parse(localStorage.getItem('last_booking'));
    if (lastBooking) {
      bookedSuccessAlert.style.display = 'block';
      const textSpan = bookedSuccessAlert.querySelector('.booking-detail-text');
      if (textSpan) {
        textSpan.innerHTML = `Your session with <strong>${lastBooking.tutor}</strong> in <strong>${lastBooking.subject.toUpperCase()}</strong> has been booked for <strong>${lastBooking.date}</strong> at <strong>${lastBooking.time}</strong> (Reference: ${lastBooking.reference}).`;
      }
      
      // Inject into Upcoming Sessions Table or List
      const upcomingSessionsContainer = document.getElementById('dashboardUpcomingList');
      if (upcomingSessionsContainer) {
        const sessionCard = document.createElement('div');
        sessionCard.className = 'dashboard-widget p-3 mb-3 border-primary';
        sessionCard.style.borderLeft = '4px solid var(--primary)';
        sessionCard.innerHTML = `
          <div class="row align-items-center">
            <div class="col-md-4">
              <h5 class="mb-1">${lastBooking.tutor}</h5>
              <p class="text-muted small mb-0">${lastBooking.subject.toUpperCase()}</p>
            </div>
            <div class="col-md-4">
              <p class="mb-1 font-semibold">${lastBooking.date}</p>
              <p class="text-muted small mb-0">${lastBooking.time} (${lastBooking.duration} mins)</p>
            </div>
            <div class="col-md-4 text-md-end mt-2 mt-md-0">
              <span class="badge bg-success-bg text-success mb-2 d-inline-block">Scheduled</span>
              <div>
                <button class="btn btn-secondary-custom py-1 px-2 btn-sm me-2 reschedule-btn">Reschedule</button>
                <button class="btn btn-danger-custom py-1 px-2 btn-sm cancel-btn">Cancel</button>
              </div>
            </div>
          </div>
        `;
        // Insert as first item
        upcomingSessionsContainer.insertBefore(sessionCard, upcomingSessionsContainer.firstChild);
      }
    }
  }

  // Handle Cancel & Reschedule buttons
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('cancel-btn')) {
      if (confirm('Are you sure you want to cancel this tutoring session?')) {
        const row = e.target.closest('.dashboard-widget') || e.target.closest('tr');
        if (row) {
          row.style.opacity = '0.4';
          e.target.disabled = true;
          const statusBadge = row.querySelector('.badge');
          if (statusBadge) {
            statusBadge.className = 'badge bg-danger-bg text-danger';
            statusBadge.textContent = 'Cancelled';
          }
        }
      }
    }
    if (e.target.classList.contains('reschedule-btn')) {
      alert('Reschedule request sent to tutor. They will propose alternative times.');
    }
  });

  // Messaging Panel Interactivity
  const chatInput = document.getElementById('chatInputField');
  const chatSendBtn = document.getElementById('chatSendBtn');
  const chatGrid = document.getElementById('chatMessagesGrid');

  if (chatInput && chatGrid) {
    const appendMessage = (text, isSent) => {
      const bubble = document.createElement('div');
      bubble.className = `message-bubble ${isSent ? 'message-sent' : 'message-received'}`;
      bubble.textContent = text;
      chatGrid.appendChild(bubble);
      chatGrid.scrollTop = chatGrid.scrollHeight;
    };

    const handleSend = () => {
      const msgText = chatInput.value.trim();
      if (!msgText) return;
      appendMessage(msgText, true);
      chatInput.value = '';

      // Auto reply mockup
      setTimeout(() => {
        appendMessage("Hi there! I have received your request and the course materials. I look forward to working together in our next session.", false);
      }, 1000);
    };

    if (chatSendBtn) {
      chatSendBtn.addEventListener('click', handleSend);
    }
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleSend();
      }
    });
  }

  // Saved Tutors - Unfavorite handling
  const removeFavBtns = document.querySelectorAll('.remove-fav-btn');
  removeFavBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.col-md-6') || btn.closest('.tutor-item-card');
      if (card) {
        card.style.transform = 'scale(0.9)';
        card.style.opacity = '0';
        setTimeout(() => {
          card.remove();
        }, 300);
      }
    });
  });
});
