/* ==========================================================================
   CarePulse - Core Application Engine & State Manager
   ========================================================================== */

// --- Default Mock Data ---
const DEFAULT_DOCTORS = [
  {
    id: "doc-1",
    name: "Dr. Sophia Bennett",
    specialty: "Cardiology",
    experience: 12,
    fee: 150,
    rating: 4.9,
    reviews: 142,
    bio: "Dr. Bennett is an Ivy League graduate specializing in advanced cardiovascular health, preventive cardiology, and arrhythmia management. She has over 12 years of clinical research experience.",
    avatar: "SB",
    availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    slots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    isOnline: true
  },
  {
    id: "doc-2",
    name: "Dr. Marcus Vance",
    specialty: "Pediatrics",
    experience: 9,
    fee: 120,
    rating: 4.8,
    reviews: 98,
    bio: "Dr. Vance is dedicated to providing warm, comprehensive care for children of all ages. He focuses on developmental milestone tracking, immunizations, and pediatric wellness.",
    avatar: "MV",
    availability: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    slots: ["08:30 AM", "09:30 AM", "10:30 AM", "11:30 AM", "01:30 PM", "02:30 PM", "03:30 PM"],
    isOnline: true
  },
  {
    id: "doc-3",
    name: "Dr. Elena Rostova",
    specialty: "Dermatology",
    experience: 8,
    fee: 130,
    rating: 4.75,
    reviews: 115,
    bio: "Dr. Rostova specializes in medical, surgical, and cosmetic dermatology. She provides expert care for chronic skin diseases, acne management, and regular skin cancer screenings.",
    avatar: "ER",
    availability: ["Tue", "Wed", "Thu", "Fri"],
    slots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"],
    isOnline: true
  },
  {
    id: "doc-4",
    name: "Dr. Devendra Patel",
    specialty: "Neurology",
    experience: 15,
    fee: 200,
    rating: 4.95,
    reviews: 204,
    bio: "Dr. Patel is a double board-certified neurologist specializing in chronic migraine management, sleep disorders, and complex neuromuscular diagnostic assessments.",
    avatar: "DP",
    availability: ["Mon", "Wed", "Fri"],
    slots: ["10:00 AM", "11:00 AM", "12:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"],
    isOnline: true
  },
  {
    id: "doc-5",
    name: "Dr. Chloe Tremblay",
    specialty: "Orthopedics",
    experience: 11,
    fee: 160,
    rating: 4.85,
    reviews: 87,
    bio: "Dr. Tremblay is an expert in orthopedic surgery, concentrating on joint replacement, sports medicine, arthritis therapies, and bone fracture rehabilitative care.",
    avatar: "CT",
    availability: ["Mon", "Tue", "Thu", "Fri"],
    slots: ["09:00 AM", "10:30 AM", "11:30 AM", "02:00 PM", "03:30 PM", "04:30 PM"],
    isOnline: true
  },
  {
    id: "doc-6",
    name: "Dr. Liam O'Connor",
    specialty: "General Medicine",
    experience: 6,
    fee: 90,
    rating: 4.65,
    reviews: 73,
    bio: "Dr. O'Connor focuses on primary preventative care, annual physical exams, chronic disease management plans, and general health consulting.",
    avatar: "LO",
    availability: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    slots: ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"],
    isOnline: true
  }
];

// --- State Engine ---
class AppState {
  constructor() {
    this.doctors = this.loadData("cp_doctors", DEFAULT_DOCTORS);
    this.appointments = this.loadData("cp_appointments", []);
    this.theme = localStorage.getItem("cp_theme") || "light";
    this.selectedDoctor = null;
    this.selectedDate = "";
    this.selectedSlot = "";
  }

  loadData(key, fallback) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  }

  saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  saveState() {
    this.saveData("cp_doctors", this.doctors);
    this.saveData("cp_appointments", this.appointments);
  }

  addAppointment(booking) {
    this.appointments.unshift(booking); // Newest first
    this.saveState();
  }

  updateAppointmentStatus(id, newStatus) {
    const apt = this.appointments.find(a => a.id === id);
    if (apt) {
      apt.status = newStatus;
      this.saveState();
      return true;
    }
    return false;
  }

  deleteAppointment(id) {
    this.appointments = this.appointments.filter(a => a.id !== id);
    this.saveState();
  }

  toggleDoctorStatus(id) {
    const doc = this.doctors.find(d => d.id === id);
    if (doc) {
      doc.isOnline = !doc.isOnline;
      this.saveState();
      return doc.isOnline;
    }
    return false;
  }
}

// Instantiate state
const State = new AppState();

// --- UI / DOM Bindings Coordinator ---
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  bindNavigation();
  initDateLimits();
  renderDoctors();
  renderPatientDashboard();
  renderStaffPortal();
  bindFilters();
  bindBookingForm();
  
  // Create icons once at start
  lucide.createIcons();

  // Reset/Clear app option
  document.querySelectorAll(".trigger-reset-app").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (confirm("Are you sure you want to clear all bookings and reset local database?")) {
        localStorage.clear();
        location.reload();
      }
    });
  });

  // Mock bookings shortcut button
  const mockBtn = document.getElementById("btn-mock-appointments");
  if (mockBtn) {
    mockBtn.addEventListener("click", generateMockBookings);
  }
});

// --- Theme Management ---
function initTheme() {
  const themeToggleBtn = document.getElementById("theme-toggle");
  document.documentElement.setAttribute("data-theme", State.theme);

  themeToggleBtn.addEventListener("click", () => {
    State.theme = State.theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", State.theme);
    localStorage.setItem("cp_theme", State.theme);
  });
}

// --- Dynamic Single Page App Router ---
function bindNavigation() {
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link, .trigger-nav, .btn-header-book, .trigger-booking-nav");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  // Router logic
  const navigateTo = (targetSectionId) => {
    // Hide all sections
    document.querySelectorAll(".app-section").forEach(sec => {
      sec.classList.remove("active");
    });
    
    // Show targeted section
    const targetSection = document.getElementById(targetSectionId);
    if (targetSection) {
      targetSection.classList.add("active");
      window.scrollTo(0, 0);
    }

    // Active state indicators
    const normalizedTarget = targetSectionId.replace("-section", "");
    
    document.querySelectorAll(".nav-link, .mobile-nav-link").forEach(link => {
      const href = link.getAttribute("href").substring(1);
      if (href === normalizedTarget) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });

    // Sub-renderers triggers
    if (targetSectionId === "doctors-section") renderDoctors();
    if (targetSectionId === "patient-dashboard-section") renderPatientDashboard();
    if (targetSectionId === "staff-portal-section") renderStaffPortal();
    
    // Close mobile drawer
    mobileNav.classList.remove("active");
  };

  // Bind clicks
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetSectionId = link.getAttribute("data-target");
      navigateTo(targetSectionId);
      
      // Update hash manually for clean URLs
      history.pushState(null, null, "#" + targetSectionId.replace("-section", ""));
    });
  });

  // Mobile menu button
  menuToggle.addEventListener("click", () => {
    mobileNav.classList.toggle("active");
  });

  // Intercept special scrolling buttons
  document.querySelectorAll(".scroll-to-doctors").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("doctors-section");
    });
  });

  // Deep links / initial route check
  const hash = window.location.hash.substring(1);
  if (hash) {
    const matchingSection = hash + "-section";
    if (document.getElementById(matchingSection)) {
      navigateTo(matchingSection);
    }
  }
}

// --- Date constraints setup ---
function initDateLimits() {
  const dateInput = document.getElementById("booking-date");
  if (!dateInput) return;

  const today = new Date();
  
  // Min date: Today
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;

  // Max date: 3 months out
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3);
  const maxY = maxDate.getFullYear();
  const maxM = String(maxDate.getMonth() + 1).padStart(2, '0');
  const maxD = String(maxDate.getDate()).padStart(2, '0');
  dateInput.max = `${maxY}-${maxM}-${maxD}`;

  // Listen to date changes
  dateInput.addEventListener("change", handleDateSelection);
}

// --- Filter Controls for Doctors Directory ---
function bindFilters() {
  const searchInput = document.getElementById("doctor-search");
  const specialtyFilter = document.getElementById("specialty-filter");
  const sortFilter = document.getElementById("sort-filter");

  if (searchInput) searchInput.addEventListener("input", renderDoctors);
  if (specialtyFilter) specialtyFilter.addEventListener("change", renderDoctors);
  if (sortFilter) sortFilter.addEventListener("change", renderDoctors);

  // Specialties grid clicks triggers filters and routes to doctor search
  document.querySelectorAll(".specialty-card").forEach(card => {
    card.addEventListener("click", () => {
      const specialty = card.getAttribute("data-specialty");
      if (specialtyFilter) {
        specialtyFilter.value = specialty === "General Medicine" ? "General Medicine" : specialty;
      }
      // Navigate
      document.querySelectorAll(".app-section").forEach(s => s.classList.remove("active"));
      document.getElementById("doctors-section").classList.add("active");
      renderDoctors();
      window.scrollTo(0, 0);
      history.pushState(null, null, "#doctors");
    });
  });
}

// --- Doctors Rendering Logic ---
function renderDoctors() {
  const container = document.getElementById("doctors-container");
  if (!container) return;

  const searchQuery = document.getElementById("doctor-search").value.toLowerCase();
  const selectedSpecialty = document.getElementById("specialty-filter").value;
  const sortBy = document.getElementById("sort-filter").value;

  // Filter
  let filtered = State.doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery) || doc.bio.toLowerCase().includes(searchQuery);
    const matchesSpecialty = selectedSpecialty === "all" || doc.specialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  // Sort
  if (sortBy === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "experience") {
    filtered.sort((a, b) => b.experience - a.experience);
  } else if (sortBy === "fee-low") {
    filtered.sort((a, b) => a.fee - b.fee);
  }

  // Draw DOM
  container.innerHTML = "";
  
  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-dashboard-state" style="grid-column: 1 / -1;">
        <i data-lucide="search-code" class="empty-icon"></i>
        <h4>No Doctors Match Your Filters</h4>
        <p>Try clearing your search text or selecting a different specialty department.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filtered.forEach(doc => {
    const card = document.createElement("div");
    card.className = "doctor-card";
    card.innerHTML = `
      <div class="doctor-card-header">
        <div class="avatar-wrapper">
          <div class="doctor-avatar">${doc.avatar}</div>
          <span class="doctor-status ${doc.isOnline ? 'online' : 'offline'}"></span>
        </div>
        <div class="doctor-title-box">
          <h3>${doc.name}</h3>
          <span class="doctor-specialty-tag">${doc.specialty}</span>
        </div>
      </div>
      <div class="doctor-card-body">
        <p>${doc.bio}</p>
        <div class="doctor-info-grid">
          <div class="info-element">
            <i data-lucide="award"></i>
            <div>Exp: <span class="info-value">${doc.experience} Years</span></div>
          </div>
          <div class="info-element">
            <i data-lucide="star"></i>
            <div>Rating: <span class="info-value">${doc.rating} ★</span></div>
          </div>
          <div class="info-element">
            <i data-lucide="dollar-sign"></i>
            <div>Fee: <span class="info-value">$${doc.fee}</span></div>
          </div>
          <div class="info-element">
            <i data-lucide="clock"></i>
            <div>Consulting: <span class="info-value">${doc.availability.join(', ')}</span></div>
          </div>
        </div>
      </div>
      <div class="doctor-card-footer">
        <button class="btn btn-secondary btn-detail" data-id="${doc.id}">View Profile</button>
        <button class="btn btn-primary btn-book-now" data-id="${doc.id}" ${doc.isOnline ? '' : 'disabled'}>
          ${doc.isOnline ? 'Book Consultation' : 'Doctor Away'}
        </button>
      </div>
    `;

    // Bind Details
    card.querySelector(".btn-detail").addEventListener("click", () => showDoctorModal(doc));
    
    // Bind Booking redirect
    const bookBtn = card.querySelector(".btn-book-now");
    if (bookBtn) {
      bookBtn.addEventListener("click", () => {
        selectDoctorForBooking(doc);
      });
    }

    container.appendChild(card);
  });

  lucide.createIcons();
}

// --- Modal Popup handler ---
function showDoctorModal(doc) {
  const modal = document.getElementById("doctor-modal");
  const container = document.getElementById("modal-content-container");

  container.innerHTML = `
    <div class="modal-header-banner">
      <div class="modal-header-avatar">${doc.avatar}</div>
    </div>
    <div class="modal-body">
      <h3>${doc.name}</h3>
      <div class="modal-subtitle">${doc.specialty} Specialist</div>
      
      <div class="modal-stats">
        <div class="m-stat">
          <span>${doc.experience} Years</span>
          <p>Experience</p>
        </div>
        <div class="m-stat">
          <span>${doc.rating} ★</span>
          <p>Rating (${doc.reviews} reviews)</p>
        </div>
        <div class="m-stat">
          <span>$${doc.fee}</span>
          <p>Consultation Fee</p>
        </div>
      </div>

      <div class="modal-bio">
        <h4>About Doctor</h4>
        <p>${doc.bio}</p>
        <p style="margin-top: 1rem; font-size: 0.85rem; color: var(--text-secondary);">
          <strong>Consulting Days:</strong> ${doc.availability.join(', ')} <br>
          <strong>Consultation Hours:</strong> 9:00 AM - 5:00 PM (by scheduled slot)
        </p>
      </div>

      <div class="modal-actions">
        <button class="btn btn-secondary" id="modal-close-btn-bottom">Cancel</button>
        <button class="btn btn-primary" id="modal-book-btn" ${doc.isOnline ? '' : 'disabled'}>
          ${doc.isOnline ? 'Schedule Appointment' : 'Currently Offline'}
        </button>
      </div>
    </div>
  `;

  modal.classList.add("active");

  // Bind close buttons
  const closeModal = () => modal.classList.remove("active");
  document.getElementById("close-doctor-modal").addEventListener("click", closeModal);
  document.getElementById("modal-close-btn-bottom").addEventListener("click", closeModal);
  
  const bookBtn = document.getElementById("modal-book-btn");
  if (bookBtn) {
    bookBtn.addEventListener("click", () => {
      closeModal();
      selectDoctorForBooking(doc);
    });
  }
}

// --- Scheduler / Booking Process Flow ---
function selectDoctorForBooking(doc) {
  State.selectedDoctor = doc;
  
  // Populate hidden fields
  document.getElementById("selected-doctor-id").value = doc.id;

  // Render Doctor Sidebar preview
  const sidebarInfo = document.getElementById("booking-doctor-info");
  const sidebarEmpty = document.querySelector(".sidebar-empty-state");

  sidebarEmpty.classList.add("hide");
  sidebarInfo.classList.remove("hide");

  sidebarInfo.innerHTML = `
    <div class="doctor-avatar">${doc.avatar}</div>
    <h3>${doc.name}</h3>
    <span class="specialty-badge">${doc.specialty}</span>
    
    <div class="sidebar-stat-row">
      <div class="sidebar-stat-item">
        <span>$${doc.fee}</span>
        <p>Fee</p>
      </div>
      <div class="sidebar-stat-item">
        <span>${doc.experience} yrs</span>
        <p>Exp</p>
      </div>
      <div class="sidebar-stat-item">
        <span>${doc.rating} ★</span>
        <p>Rating</p>
      </div>
    </div>

    <div class="bio-card">
      <h4><i data-lucide="user"></i> Brief Profile</h4>
      <p>${doc.bio}</p>
    </div>

    <div class="detail-row">
      <span>Availability:</span>
      <p>${doc.availability.join(', ')}</p>
    </div>
    <div class="detail-row">
      <span>Duration:</span>
      <p>30-Min Consultation</p>
    </div>
  `;

  // Navigate to Booking tab
  document.querySelectorAll(".app-section").forEach(s => s.classList.remove("active"));
  document.getElementById("booking-section").classList.add("active");
  window.scrollTo(0, 0);
  history.pushState(null, null, "#book");

  // Reset DateTime inputs
  const dateInput = document.getElementById("booking-date");
  dateInput.value = "";
  
  const slotsGrid = document.getElementById("slots-grid");
  slotsGrid.innerHTML = `<p class="select-date-message">Please select a date to view available time slots for ${doc.name}.</p>`;

  // Lock step 2 patient details until date & slot are picked
  lockPatientStep(true);

  lucide.createIcons();
  showToast("Doctor Selected", `Consultation wizard initialized for ${doc.name}`, "info");
}

function handleDateSelection(e) {
  const dateStr = e.target.value;
  if (!dateStr || !State.selectedDoctor) return;

  const dateObj = new Date(dateStr);
  const dayIndex = dateObj.getDay(); // 0 = Sunday, 1 = Mon...
  const daysShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const selectedDayShort = daysShort[dayIndex];

  const slotsGrid = document.getElementById("slots-grid");

  // 1. Check if doctor operates on this day
  if (selectedDayShort === "Sun") {
    slotsGrid.innerHTML = `<p class="select-date-message" style="color: var(--danger);">Sunday is an offline rest day. Please pick a working day.</p>`;
    e.target.value = "";
    lockPatientStep(true);
    return;
  }

  if (!State.selectedDoctor.availability.includes(selectedDayShort)) {
    slotsGrid.innerHTML = `<p class="select-date-message" style="color: var(--danger);">${State.selectedDoctor.name} does not consult on ${selectedDayShort}s. Available days: ${State.selectedDoctor.availability.join(', ')}</p>`;
    lockPatientStep(true);
    return;
  }

  // Date is valid, compute available slots
  State.selectedDate = dateStr;
  updateAvailableSlots(dateStr);
}

function updateAvailableSlots(dateStr) {
  const slotsGrid = document.getElementById("slots-grid");
  const doc = State.selectedDoctor;
  if (!doc) return;

  slotsGrid.innerHTML = "";

  // Get list of booked slots for this doctor on this day
  const bookedSlotsForDay = State.appointments
    .filter(apt => apt.doctorId === doc.id && apt.date === dateStr && apt.status !== "Cancelled")
    .map(apt => apt.time);

  doc.slots.forEach(slot => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot-button";
    btn.innerText = slot;

    // Check if slot is already booked
    const isBooked = bookedSlotsForDay.includes(slot);
    if (isBooked) {
      btn.disabled = true;
      btn.title = "Time slot already reserved by another patient";
    }

    // Bind selection
    btn.addEventListener("click", () => {
      document.querySelectorAll(".slot-button").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      State.selectedSlot = slot;
      document.getElementById("selected-time-slot").value = slot;

      // Unlock Patient Details Form Step
      lockPatientStep(false);
    });

    slotsGrid.appendChild(btn);
  });
}

function lockPatientStep(shouldLock) {
  const step = document.getElementById("step-patient-info");
  const inputs = step.querySelectorAll("input, textarea, select, button");

  if (shouldLock) {
    step.classList.add("disabled");
    inputs.forEach(el => el.setAttribute("disabled", "true"));
    State.selectedSlot = "";
    document.getElementById("selected-time-slot").value = "";
  } else {
    step.classList.remove("disabled");
    inputs.forEach(el => el.removeAttribute("disabled"));
  }
}

// --- Submit Booking Request ---
function bindBookingForm() {
  const form = document.getElementById("booking-form");
  const resetBtn = document.getElementById("reset-booking-btn");

  resetBtn.addEventListener("click", () => {
    form.reset();
    selectDoctorForBooking(State.selectedDoctor);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!State.selectedDoctor || !State.selectedDate || !State.selectedSlot) {
      showToast("Submission Error", "Please pick a doctor, date, and time slot first.", "error");
      return;
    }

    const patientName = document.getElementById("patient-name").value.trim();
    const patientEmail = document.getElementById("patient-email").value.trim();
    const patientPhone = document.getElementById("patient-phone").value.trim();
    const patientGender = document.getElementById("patient-gender").value;
    const patientComplaint = document.getElementById("patient-complaint").value.trim();

    if (!patientName || !patientEmail || !patientPhone || !patientGender || !patientComplaint) {
      showToast("Incomplete Form", "Please fill in all clinical questionnaire details.", "warning");
      return;
    }

    // Lock booking entry
    const booking = {
      id: "apt-" + Date.now(),
      patientName,
      patientEmail,
      patientPhone,
      patientGender,
      patientComplaint,
      doctorId: State.selectedDoctor.id,
      doctorName: State.selectedDoctor.name,
      doctorSpecialty: State.selectedDoctor.specialty,
      doctorAvatar: State.selectedDoctor.avatar,
      date: State.selectedDate,
      time: State.selectedSlot,
      status: "Pending", // Default review status
      timestamp: new Date().toISOString()
    };

    State.addAppointment(booking);

    // Save default session patient for convenience
    localStorage.setItem("cp_active_patient_email", patientEmail);

    // Reset Form
    form.reset();
    
    // Clear sidebar preview
    document.getElementById("booking-doctor-info").classList.add("hide");
    document.querySelector(".sidebar-empty-state").classList.remove("hide");

    // Success Notification & Redirect
    showToast("Booking Successful!", "Your appointment is scheduled and pending review.", "success");
    
    // Redirect to Patient Dashboard Section
    document.querySelectorAll(".app-section").forEach(s => s.classList.remove("active"));
    document.getElementById("patient-dashboard-section").classList.add("active");
    renderPatientDashboard();
    window.scrollTo(0, 0);
    history.pushState(null, null, "#dashboard");
  });
}

// --- Patient Dashboard Render logic ---
function renderPatientDashboard() {
  const container = document.getElementById("patient-appointments-container");
  if (!container) return;

  const activeEmail = localStorage.getItem("cp_active_patient_email");
  
  // Filter user's bookings. For UX, if no active patient email is saved (no booking yet), show all simulated appointments
  let userAppointments = State.appointments;
  
  if (activeEmail) {
    userAppointments = State.appointments.filter(a => a.patientEmail.toLowerCase() === activeEmail.toLowerCase());
  }

  // Update profile cards
  if (userAppointments.length > 0) {
    const latest = userAppointments[0];
    document.getElementById("patient-profile-name").innerText = latest.patientName;
    document.getElementById("patient-profile-email").innerText = latest.patientEmail;
    document.getElementById("patient-info-phone").innerText = latest.patientPhone;
    document.getElementById("patient-info-gender").innerText = latest.patientGender;
    
    // Set avatar characters
    const initials = latest.patientName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
    document.getElementById("patient-avatar-letter").innerText = initials;
  } else {
    document.getElementById("patient-profile-name").innerText = "Patient Portal";
    document.getElementById("patient-profile-email").innerText = "No bookings found";
    document.getElementById("patient-info-phone").innerText = "No phone recorded";
    document.getElementById("patient-info-gender").innerText = "Not set";
    document.getElementById("patient-avatar-letter").innerText = "JD";
  }

  // Draw Counts
  const upcomingCount = userAppointments.filter(a => a.status === "Pending" || a.status === "Confirmed").length;
  const completedCount = userAppointments.filter(a => a.status === "Completed").length;

  document.getElementById("patient-stat-upcoming").innerText = upcomingCount;
  document.getElementById("patient-stat-completed").innerText = completedCount;

  // Clear list
  container.innerHTML = "";

  if (userAppointments.length === 0) {
    container.innerHTML = `
      <div class="empty-dashboard-state">
        <i data-lucide="calendar-x" class="empty-icon"></i>
        <h4>No Appointments Recorded</h4>
        <p>You haven't scheduled any medical consultations yet in this browser session.</p>
        <button class="btn btn-primary trigger-nav" data-target="booking-section" onclick="document.querySelector('.btn-header-book').click()">Schedule Appointment</button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  userAppointments.forEach(apt => {
    // Format date blocks
    const d = new Date(apt.date);
    const day = d.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthStr = months[d.getMonth()];

    const item = document.createElement("div");
    item.className = "appointment-item";
    item.innerHTML = `
      <div class="apt-calendar-block">
        <div class="apt-month">${monthStr}</div>
        <div class="apt-day">${day}</div>
      </div>
      <div class="apt-doctor-info">
        <h4>${apt.doctorName}</h4>
        <p>
          <span><i data-lucide="heart"></i> ${apt.doctorSpecialty}</span>
          <span><i data-lucide="clock"></i> ${apt.time}</span>
        </p>
        <p style="margin-top: 0.35rem; font-size: 0.8rem; color: var(--text-secondary);">
          <strong>Symptom:</strong> ${apt.patientComplaint}
        </p>
      </div>
      <div class="apt-actions">
        <span class="status-badge ${apt.status.toLowerCase()}">${apt.status}</span>
        ${(apt.status === 'Pending' || apt.status === 'Confirmed') 
          ? `<button class="btn btn-secondary btn-cancel-apt" data-id="${apt.id}" style="color: var(--danger); border-color: var(--danger-light); padding: 0.4rem 0.8rem; font-size: 0.8rem;">Cancel</button>` 
          : ''}
      </div>
    `;

    // Bind cancellation
    const cancelBtn = item.querySelector(".btn-cancel-apt");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (confirm("Are you sure you want to cancel this consultation? This action cannot be undone.")) {
          State.updateAppointmentStatus(apt.id, "Cancelled");
          showToast("Appointment Cancelled", "The appointment slot has been released.", "warning");
          renderPatientDashboard();
        }
      });
    }

    container.appendChild(item);
  });

  lucide.createIcons();
}

// --- Admin / Staff Panel Controller ---
function renderStaffPortal() {
  const queueContainer = document.getElementById("admin-appointments-queue");
  const rosterContainer = document.getElementById("admin-doctor-roster");
  if (!queueContainer || !rosterContainer) return;

  // 1. Calculate and update counters
  const totalBookings = State.appointments.length;
  const pendingCount = State.appointments.filter(a => a.status === "Pending").length;
  
  // Calculate unique patient emails
  const uniquePatients = new Set(State.appointments.map(a => a.patientEmail.toLowerCase())).size;
  
  // Revenue calculation: Consult fee of all Confirmed or Completed clinics
  let totalRevenue = 0;
  State.appointments.forEach(apt => {
    if (apt.status === "Confirmed" || apt.status === "Completed") {
      const doc = State.doctors.find(d => d.id === apt.doctorId);
      if (doc) totalRevenue += doc.fee;
    }
  });

  document.getElementById("admin-stat-patients").innerText = uniquePatients;
  document.getElementById("admin-stat-bookings").innerText = totalBookings;
  document.getElementById("admin-stat-pending").innerText = pendingCount;
  document.getElementById("admin-stat-revenue").innerText = `$${totalRevenue}`;

  // 2. Render Doctors Roster Controls
  rosterContainer.innerHTML = "";
  State.doctors.forEach(doc => {
    const item = document.createElement("div");
    item.className = "roster-doctor-item";
    item.innerHTML = `
      <div class="roster-left">
        <div class="roster-avatar">${doc.avatar}</div>
        <div class="roster-info">
          <h4>${doc.name}</h4>
          <p>${doc.specialty} • $${doc.fee}/hr</p>
        </div>
      </div>
      <label class="switch">
        <input type="checkbox" class="roster-toggle" data-id="${doc.id}" ${doc.isOnline ? 'checked' : ''}>
        <span class="slider"></span>
      </label>
    `;

    // Bind Online/Offline toggle
    item.querySelector(".roster-toggle").addEventListener("change", (e) => {
      const isOnline = State.toggleDoctorStatus(doc.id);
      showToast(
        isOnline ? "Doctor Active" : "Doctor Away", 
        `${doc.name} status updated to ${isOnline ? 'Active Consultation' : 'Away'}`, 
        isOnline ? "success" : "warning"
      );
      renderDoctors(); // Re-render doctors listing to reflect availability changes
    });

    rosterContainer.appendChild(item);
  });

  // 3. Render Bookings Queue
  const activeFilterTab = document.querySelector(".queue-filters .filter-tab.active");
  const filterVal = activeFilterTab ? activeFilterTab.getAttribute("data-filter") : "all";

  // Filter local listings
  let queueList = State.appointments;
  if (filterVal !== "all") {
    queueList = State.appointments.filter(a => a.status === filterVal);
  }

  queueContainer.innerHTML = "";

  if (queueList.length === 0) {
    queueContainer.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
          <p>No appointments match the criteria "${filterVal}".</p>
        </td>
      </tr>
    `;
    return;
  }

  queueList.forEach(apt => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div style="font-weight: 600;">${apt.patientName}</div>
        <div style="font-size: 0.75rem; color: var(--text-secondary);">${apt.patientEmail}</div>
      </td>
      <td>
        <div style="font-weight: 500;">${apt.doctorName}</div>
        <div style="font-size: 0.75rem; color: var(--text-secondary);">${apt.doctorSpecialty}</div>
      </td>
      <td>
        <div style="font-weight: 500;">${apt.date}</div>
        <div style="font-size: 0.75rem; color: var(--text-secondary);">${apt.time}</div>
      </td>
      <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${apt.patientComplaint}">
        ${apt.patientComplaint}
      </td>
      <td>
        <span class="status-badge ${apt.status.toLowerCase()}">${apt.status}</span>
      </td>
      <td style="text-align: right;">
        <div class="actions-cell">
          ${apt.status === 'Pending' 
            ? `<button class="btn btn-action-small btn-approve" data-id="${apt.id}">Approve</button>` 
            : ''}
          ${(apt.status === 'Confirmed' || apt.status === 'Pending') 
            ? `<button class="btn btn-action-small btn-complete" data-id="${apt.id}">Complete</button>` 
            : ''}
          ${apt.status !== 'Cancelled' && apt.status !== 'Completed'
            ? `<button class="btn btn-action-small btn-cancel" data-id="${apt.id}">Cancel</button>` 
            : ''}
          ${(apt.status === 'Cancelled' || apt.status === 'Completed') 
            ? `<button class="btn btn-action-small btn-secondary" data-id="${apt.id}" style="color:var(--danger); border:none;" onclick="if(confirm('Delete booking?')){State.deleteAppointment('${apt.id}'); renderStaffPortal();}">Delete</button>` 
            : ''}
        </div>
      </td>
    `;

    // Bind Approve
    const approveBtn = tr.querySelector(".btn-approve");
    if (approveBtn) {
      approveBtn.addEventListener("click", () => {
        State.updateAppointmentStatus(apt.id, "Confirmed");
        showToast("Booking Confirmed", `Approved appointment for ${apt.patientName}`, "success");
        renderStaffPortal();
      });
    }

    // Bind Complete
    const completeBtn = tr.querySelector(".btn-complete");
    if (completeBtn) {
      completeBtn.addEventListener("click", () => {
        State.updateAppointmentStatus(apt.id, "Completed");
        showToast("Consultation Finished", `Marked appointment for ${apt.patientName} as completed.`, "success");
        renderStaffPortal();
      });
    }

    // Bind Cancel
    const cancelBtn = tr.querySelector(".btn-cancel");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (confirm(`Are you sure you want to CANCEL appointment for ${apt.patientName}?`)) {
          State.updateAppointmentStatus(apt.id, "Cancelled");
          showToast("Booking Cancelled", "Consultation released.", "warning");
          renderStaffPortal();
        }
      });
    }

    queueContainer.appendChild(tr);
  });

  // Bind Queue filters tabs clicks
  document.querySelectorAll(".queue-filters .filter-tab").forEach(tab => {
    // Avoid double binding
    tab.onclick = (e) => {
      document.querySelectorAll(".queue-filters .filter-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      renderStaffPortal();
    };
  });
}

// --- Dynamic Toast System ---
function showToast(title, message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  let iconName = "info";
  if (type === "success") iconName = "check-circle-2";
  if (type === "warning") iconName = "alert-triangle";
  if (type === "error") iconName = "x-circle";

  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon"></i>
    <div class="toast-message">
      <h4>${title}</h4>
      <p>${message}</p>
    </div>
    <i data-lucide="x" class="toast-close"></i>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  // Bind manual close
  toast.querySelector(".toast-close").addEventListener("click", () => {
    toast.remove();
  });

  // Auto vanish after 4s
  setTimeout(() => {
    toast.style.animation = "fadeIn 0.3s ease reverse forwards";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// --- Dev Mock Bookings Generator helper ---
function generateMockBookings() {
  const mockNames = ["Alex Rivera", "Brenda Patel", "Charlie Smith", "Danielle Vance", "Ethan Hunt", "Fiona Gallagher", "George Costanza", "Hannah Abbott"];
  const mockGenders = ["Male", "Female", "Other"];
  const mockComplaints = [
    "Recurring sharp chest pain after running",
    "High fever and dry cough for past 3 days",
    "Strange skin rash spreading on left arm",
    "Migraine headache with visual aura sensitivity",
    "Severe ankle sprain from basketball match",
    "General medical clearance physical inspection"
  ];

  // Helper date utility: get tomorrow to +5 days in YYYY-MM-DD
  const getRandomDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + Math.floor(Math.random() * 5) + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  };

  const statuses = ["Pending", "Confirmed", "Completed", "Cancelled"];

  // Populate 6 random entries
  for (let i = 0; i < 6; i++) {
    const doc = State.doctors[Math.floor(Math.random() * State.doctors.length)];
    const name = mockNames[Math.floor(Math.random() * mockNames.length)];
    const email = name.toLowerCase().replace(" ", "") + "@gmail.com";
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    const mockApt = {
      id: "apt-mock-" + Math.floor(Math.random() * 1000000),
      patientName: name,
      patientEmail: email,
      patientPhone: "(555) " + Math.floor(100 + Math.random() * 900) + "-" + Math.floor(1000 + Math.random() * 9000),
      patientGender: mockGenders[Math.floor(Math.random() * mockGenders.length)],
      patientComplaint: mockComplaints[Math.floor(Math.random() * mockComplaints.length)],
      doctorId: doc.id,
      doctorName: doc.name,
      doctorSpecialty: doc.specialty,
      doctorAvatar: doc.avatar,
      date: getRandomDate(),
      time: doc.slots[Math.floor(Math.random() * doc.slots.length)],
      status: status,
      timestamp: new Date().toISOString()
    };
    
    State.appointments.push(mockApt);
  }

  State.saveState();
  showToast("Mock Data Loaded", "6 appointments successfully populated in queue.", "success");
  
  // Refresh views
  renderPatientDashboard();
  renderStaffPortal();
}
