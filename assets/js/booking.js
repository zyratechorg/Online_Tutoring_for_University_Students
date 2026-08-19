document.addEventListener('DOMContentLoaded', () => {
  // Booking Wizard State
  const state = {
    step: 1,
    tutorName: 'Dr. Sarah Jenkins',
    hourlyRate: 50,
    subject: '',
    date: '',
    time: '',
    duration: 60, // minutes
    details: {
      topic: '',
      course: '',
      level: 'undergraduate',
      goal: '',
      notes: ''
    }
  };

  const stepsElements = document.querySelectorAll('.booking-step-panel');
  const progressBar = document.getElementById('bookingProgressBar');
  const prevBtn = document.getElementById('bookingPrevBtn');
  const nextBtn = document.getElementById('bookingNextBtn');

  // Initialize Tutor Details if loaded on a specific tutor profile
  const tutorProfileName = document.getElementById('tutorProfileName')?.textContent;
  const tutorProfileRate = document.getElementById('tutorProfileRate')?.textContent;
  if (tutorProfileName) {
    state.tutorName = tutorProfileName.trim();
  }
  if (tutorProfileRate) {
    const parsedRate = parseInt(tutorProfileRate.replace(/[^0-9]/g, ''));
    if (!isNaN(parsedRate)) {
      state.hourlyRate = parsedRate;
    }
  }

  // Generate Booking Calendar Days
  const calendarContainer = document.getElementById('bookingCalendarGrid');
  if (calendarContainer) {
    const daysInMonth = 31; // Representing August 2026
    const startOffset = 5; // August 2026 starts on Saturday
    calendarContainer.innerHTML = '';
    
    // Day Headers
    const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    daysOfWeek.forEach(day => {
      const header = document.createElement('div');
      header.className = 'text-center fw-bold text-muted small py-1';
      header.textContent = day;
      calendarContainer.appendChild(header);
    });

    // Padding Offset
    for (let i = 0; i < startOffset; i++) {
      const emptyCell = document.createElement('div');
      calendarContainer.appendChild(emptyCell);
    }

    // Days list
    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day';
      cell.textContent = d;
      
      // Disable past days (for visual realism, e.g. mock days before current)
      if (d < 15) {
        cell.classList.add('disabled');
      } else {
        cell.addEventListener('click', () => {
          document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('active'));
          cell.classList.add('active');
          state.date = `2026-08-${d.toString().padStart(2, '0')}`;
          validateStep();
        });
      }
      calendarContainer.appendChild(cell);
    }
  }

  // Time Slots selection
  const timeSlots = document.querySelectorAll('.time-slot');
  timeSlots.forEach(slot => {
    slot.addEventListener('click', () => {
      timeSlots.forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      state.time = slot.getAttribute('data-time') || slot.textContent.trim();
      validateStep();
    });
  });

  // Duration selection
  const durationBtns = document.querySelectorAll('.duration-select-btn');
  durationBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      durationBtns.forEach(b => b.classList.remove('active', 'btn-primary-custom'));
      durationBtns.forEach(b => b.classList.add('btn-secondary-custom'));
      btn.classList.remove('btn-secondary-custom');
      btn.classList.add('active', 'btn-primary-custom');
      state.duration = parseInt(btn.getAttribute('data-duration') || '60');
      validateStep();
    });
  });

  // Subject Selection
  const subjectSelect = document.getElementById('bookingSubjectSelect');
  if (subjectSelect) {
    subjectSelect.addEventListener('change', () => {
      state.subject = subjectSelect.value;
      validateStep();
    });
  }

  const validateStep = () => {
    if (!stepsElements.length) return false;
    let isValid = false;
    
    switch (state.step) {
      case 1:
        isValid = state.subject !== '';
        break;
      case 2:
        isValid = state.date !== '';
        break;
      case 3:
        isValid = state.time !== '';
        break;
      case 4:
        isValid = state.duration > 0;
        break;
      case 5:
        // Details validation (optional but nice)
        const topic = document.getElementById('bookingTopic')?.value || '';
        state.details.topic = topic;
        state.details.course = document.getElementById('bookingCourse')?.value || '';
        state.details.level = document.getElementById('bookingLevel')?.value || 'undergraduate';
        state.details.goal = document.getElementById('bookingGoal')?.value || '';
        state.details.notes = document.getElementById('bookingNotes')?.value || '';
        isValid = topic.trim() !== '';
        break;
      case 6:
        isValid = true;
        break;
    }

    if (nextBtn) {
      nextBtn.disabled = !isValid;
    }
    return isValid;
  };

  const updateWizard = () => {
    if (!stepsElements.length) return;
    // Show/Hide steps panels
    stepsElements.forEach(panel => {
      const panelStep = parseInt(panel.getAttribute('data-step') || '0');
      if (panelStep === state.step) {
        panel.style.display = 'block';
      } else {
        panel.style.display = 'none';
      }
    });

    // Update Progress bar percentage
    if (progressBar) {
      const pct = ((state.step - 1) / (stepsElements.length - 1)) * 100;
      progressBar.style.width = `${pct}%`;
    }

    // Prev button state
    if (prevBtn) {
      prevBtn.style.visibility = state.step === 1 ? 'hidden' : 'visible';
    }

    // Next / Submit button state
    if (nextBtn) {
      if (state.step === stepsElements.length) {
        nextBtn.textContent = 'Confirm Booking';
      } else {
        nextBtn.textContent = 'Next Step';
      }
    }

    // Step 6 Render Review content
    if (state.step === 6) {
      renderReviewSummary();
    }

    validateStep();
  };

  const renderReviewSummary = () => {
    const summaryTutorName = document.getElementById('summaryTutorName');
    const summarySubject = document.getElementById('summarySubject');
    const summaryDate = document.getElementById('summaryDate');
    const summaryTime = document.getElementById('summaryTime');
    const summaryDuration = document.getElementById('summaryDuration');
    const summaryPrice = document.getElementById('summaryPrice');

    if (summaryTutorName) summaryTutorName.textContent = state.tutorName;
    if (summarySubject) summarySubject.textContent = state.subject.toUpperCase();
    if (summaryDate) summaryDate.textContent = state.date;
    if (summaryTime) summaryTime.textContent = state.time;
    if (summaryDuration) summaryDuration.textContent = `${state.duration} minutes`;
    
    if (summaryPrice) {
      const totalPrice = (state.hourlyRate * (state.duration / 60)).toFixed(2);
      summaryPrice.textContent = `$${totalPrice}`;
      // Save details to localStorage so Booking Confirmation page can load them
      localStorage.setItem('last_booking', JSON.stringify({
        tutor: state.tutorName,
        subject: state.subject,
        date: state.date,
        time: state.time,
        duration: state.duration,
        price: totalPrice,
        reference: 'TUT-' + Math.floor(100000 + Math.random() * 900000)
      }));
    }
  };

  // Navigations click
  if (stepsElements.length > 0) {
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (state.step > 1) {
          state.step--;
          updateWizard();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.step < stepsElements.length) {
          state.step++;
          updateWizard();
        } else {
          // Confirmation redirection
          window.location.href = 'student-dashboard.html?booked=true';
        }
      });
    }

    // Set initial trigger state
    updateWizard();
  }
});
