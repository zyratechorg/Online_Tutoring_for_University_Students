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
      const panelId = link.getAttribute('data-panel');
      if (panelId) {
        e.preventDefault();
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
  const attachmentInput = document.getElementById('chatAttachmentInput');
  const conversationLinks = document.querySelectorAll('#chatConversationsList .list-group-item');

  if (chatInput && chatGrid) {
    let activeTutor = 'jenkins';
    const conversations = {
      jenkins: [
        { text: "Hi Alex, please share the vectors file so I can review it before our class tomorrow.", isSent: false }
      ],
      vance: [
        { text: "Hello Alex, I've uploaded the algorithm practice set for week 3.", isSent: false },
        { text: "Excellent! Thank you professor, I will start reviewing it tonight.", isSent: true },
        { text: "Great. Let me know if you run into issues with the asymptotic analysis.", isSent: false }
      ]
    };

    const appendMessage = (text, isSent) => {
      const bubble = document.createElement('div');
      bubble.className = `message-bubble ${isSent ? 'message-sent' : 'message-received'}`;
      bubble.textContent = text;
      chatGrid.appendChild(bubble);
      chatGrid.scrollTop = chatGrid.scrollHeight;
    };

    const loadConversation = (tutorKey) => {
      chatGrid.innerHTML = '';
      const messages = conversations[tutorKey] || [];
      messages.forEach(msg => {
        appendMessage(msg.text, msg.isSent);
      });
    };

    // Initialize conversation
    loadConversation(activeTutor);

    // Swap conversations
    conversationLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        conversationLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        activeTutor = link.getAttribute('data-tutor');
        loadConversation(activeTutor);
      });
    });

    // Check URL parameters to auto-activate or dynamically add a tutor conversation
    const urlParams = new URLSearchParams(window.location.search);
    const tutorParam = urlParams.get('tutor');
    const tutorNames = {
      jenkins: "Dr. Sarah Jenkins",
      chang: "Michael Chang",
      emma: "Prof. Emma Watson",
      alan: "Dr. Alan Turing",
      jessica: "Jessica Miller",
      vance: "Prof. Marcus Vance"
    };

    if (tutorParam && tutorNames[tutorParam]) {
      if (!conversations[tutorParam]) {
        // Create conversation data structure
        conversations[tutorParam] = [
          { text: `Hi Alex! Thanks for reaching out. Let me know how I can assist you with your studies.`, isSent: false }
        ];

        // Create and append the navigation element in the inbox list
        const conversationsList = document.getElementById('chatConversationsList');
        if (conversationsList) {
          const itemLink = document.createElement('a');
          itemLink.href = '#';
          itemLink.className = 'list-group-item list-group-item-action border-0 px-2 py-3 rounded mt-2';
          itemLink.setAttribute('data-tutor', tutorParam);
          itemLink.innerHTML = `
            <h6 class="mb-1 small fw-bold">${tutorNames[tutorParam]}</h6>
            <p class="small text-muted mb-0 text-truncate">Hi Alex! Thanks for reaching out...</p>
          `;

          // Bind message click listener
          itemLink.addEventListener('click', (e) => {
            e.preventDefault();
            const allLinks = document.querySelectorAll('#chatConversationsList .list-group-item');
            allLinks.forEach(l => l.classList.remove('active'));
            itemLink.classList.add('active');

            activeTutor = tutorParam;
            loadConversation(activeTutor);
          });

          conversationsList.appendChild(itemLink);
        }
      }

      // Auto-activate the requested conversation
      activeTutor = tutorParam;
      setTimeout(() => {
        const targetLink = document.querySelector(`#chatConversationsList [data-tutor="${activeTutor}"]`);
        if (targetLink) {
          const allLinks = document.querySelectorAll('#chatConversationsList .list-group-item');
          allLinks.forEach(l => l.classList.remove('active'));
          targetLink.classList.add('active');
        }
        loadConversation(activeTutor);
      }, 50);
    }

    const handleSend = () => {
      const msgText = chatInput.value.trim();
      if (!msgText) return;
      
      // Save message to state
      conversations[activeTutor].push({ text: msgText, isSent: true });
      appendMessage(msgText, true);
      chatInput.value = '';

      // Update snippet in sidebar
      const activeLinkDesc = document.querySelector(`#chatConversationsList [data-tutor="${activeTutor}"] p`);
      if (activeLinkDesc) {
        activeLinkDesc.textContent = msgText;
      }

      // Auto reply mockup
      setTimeout(() => {
        let replyText = "Hi there! I have received your message. I look forward to working together in our next session.";
        if (activeTutor === 'jenkins') {
          replyText = "Hi Alex! I will review your equations and prep materials before our session tomorrow. See you then!";
        } else if (activeTutor === 'vance') {
          replyText = "Thanks for the update, Alex. I will look over your calculations and get back to you shortly.";
        }
        
        conversations[activeTutor].push({ text: replyText, isSent: false });
        appendMessage(replyText, false);
        
        if (activeLinkDesc) {
          activeLinkDesc.textContent = replyText;
        }
      }, 1000);
    };

    // Attach File Handling
    if (attachmentInput) {
      attachmentInput.addEventListener('change', () => {
        const file = attachmentInput.files[0];
        if (file) {
          const text = `📎 Attached: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
          conversations[activeTutor].push({ text: text, isSent: true });
          appendMessage(text, true);
          attachmentInput.value = ''; // clear input
          
          const activeLinkDesc = document.querySelector(`#chatConversationsList [data-tutor="${activeTutor}"] p`);
          if (activeLinkDesc) {
            activeLinkDesc.textContent = text;
          }

          // Auto reply mockup for files
          setTimeout(() => {
            const replyText = "Received the file. I will check the contents and discuss it during our class.";
            conversations[activeTutor].push({ text: replyText, isSent: false });
            appendMessage(replyText, false);
            if (activeLinkDesc) {
              activeLinkDesc.textContent = replyText;
            }
          }, 1000);
        }
      });
    }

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
