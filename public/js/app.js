/**
 * Main Application Controller & View Router
 */

const App = {
  currentView: "auth",
  selectedChipCategory: "All",
  searchQuery: "",

  topics: [
    {
      id: "all",
      title: "All Computer Science Topics",
      category: "All",
      icon: "🌟",
      iconBg: "#e0e7ff",
      iconColor: "#4f46e5",
      description: "Comprehensive exam covering DevOps, DBMS, Operating Systems, Networks, DSA, and Web Development.",
      questionCount: "32+ Questions",
      durationMinutes: "30 Mins",
      difficulty: "Mixed Levels"
    },
    {
      id: "devops",
      title: "DevOps & CI/CD Pipelines",
      category: "DevOps",
      icon: "⚡",
      iconBg: "#fee2e2",
      iconColor: "#ef4444",
      description: "Jenkins automation, Declarative Pipelines, Docker containers, Kubernetes Pods, and Git branching.",
      questionCount: "6 Questions",
      durationMinutes: "6 Mins",
      difficulty: "Easy - Medium"
    },
    {
      id: "dbms",
      title: "Database Systems (DBMS)",
      category: "DBMS",
      icon: "💾",
      iconBg: "#dbeafe",
      iconColor: "#2563eb",
      description: "ACID transaction guarantees, SQL queries, Normalization (1NF-BCNF), and B+ Tree indexing.",
      questionCount: "5 Questions",
      durationMinutes: "5 Mins",
      difficulty: "Medium - Hard"
    },
    {
      id: "os",
      title: "Operating Systems (OS)",
      category: "Operating Systems",
      icon: "💻",
      iconBg: "#fef3c7",
      iconColor: "#d97706",
      description: "Process vs Threads, Deadlock Coffman conditions, Virtual Memory, Paging, and CPU scheduling.",
      questionCount: "5 Questions",
      durationMinutes: "5 Mins",
      difficulty: "Medium - Hard"
    },
    {
      id: "networks",
      title: "Computer Networks (CN)",
      category: "Computer Networks",
      icon: "🌐",
      iconBg: "#d1fae5",
      iconColor: "#059669",
      description: "OSI 7 Layers, TCP 3-way handshake, UDP, DNS resolution, IP ports, and HTTP/HTTPS security.",
      questionCount: "5 Questions",
      durationMinutes: "5 Mins",
      difficulty: "Easy - Medium"
    },
    {
      id: "dsa",
      title: "Data Structures & Algorithms",
      category: "Data Structures",
      icon: "🌲",
      iconBg: "#ede9fe",
      iconColor: "#7c3aed",
      description: "Binary search complexities, Stacks/Queues, QuickSort worst-case, BST traversals, and BFS/DFS.",
      questionCount: "5 Questions",
      durationMinutes: "5 Mins",
      difficulty: "Easy - Medium"
    },
    {
      id: "web",
      title: "Web Development & JavaScript",
      category: "Web Development",
      icon: "⚡",
      iconBg: "#fce7f3",
      iconColor: "#db2777",
      description: "JavaScript Event Loop, Closures, Array higher-order methods, HTTP status codes, and CSS Grid.",
      questionCount: "6 Questions",
      durationMinutes: "6 Mins",
      difficulty: "Easy - Hard"
    }
  ],

  init() {
    Auth.init();
    this.bindEvents();
    this.renderTopicCards();

    if (Auth.isLoggedIn()) {
      this.updateHeaderUser();
      if (Auth.isAdmin()) {
        this.showView("admin");
      } else {
        this.showView("lobby");
      }
    } else {
      this.showView("auth");
    }
  },

  bindEvents() {
    // Auth Tab Switching
    const tabBtns = document.querySelectorAll(".auth-tab-btn");
    tabBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        tabBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        const target = btn.getAttribute("data-tab");
        const studentLoginForm = document.getElementById("studentLoginForm");
        const studentRegisterForm = document.getElementById("studentRegisterForm");
        const adminLoginForm = document.getElementById("adminLoginForm");

        if (studentLoginForm) studentLoginForm.style.display = target === "student-login" ? "block" : "none";
        if (studentRegisterForm) studentRegisterForm.style.display = target === "student-register" ? "block" : "none";
        if (adminLoginForm) adminLoginForm.style.display = target === "admin-login" ? "block" : "none";
      });
    });

    // Student Login Submit
    const formStudentLogin = document.getElementById("studentLoginForm");
    if (formStudentLogin) {
      formStudentLogin.addEventListener("submit", async e => {
        e.preventDefault();
        const email = document.getElementById("studentLoginEmail").value.trim();
        const password = document.getElementById("studentLoginPassword").value.trim();
        const res = await Auth.login(email, password);
        if (res.success) {
          this.updateHeaderUser();
          this.showView("lobby");
        } else {
          this.showAlert("authAlert", res.error || "Login failed.", "danger");
        }
      });
    }

    // Student Register Submit
    const formStudentReg = document.getElementById("studentRegisterForm");
    if (formStudentReg) {
      formStudentReg.addEventListener("submit", async e => {
        e.preventDefault();
        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const password = document.getElementById("regPassword").value.trim();
        const confirmPassword = document.getElementById("regConfirmPassword").value.trim();

        const res = await Auth.register({ name, email, password, confirmPassword, role: "student" });
        if (res.success) {
          this.updateHeaderUser();
          this.showView("lobby");
        } else {
          this.showAlert("authAlert", res.error || "Registration failed.", "danger");
        }
      });
    }

    // Admin Login Submit
    const formAdminLogin = document.getElementById("adminLoginForm");
    if (formAdminLogin) {
      formAdminLogin.addEventListener("submit", async e => {
        e.preventDefault();
        const email = document.getElementById("adminLoginEmail").value.trim();
        const password = document.getElementById("adminLoginPassword").value.trim();
        const res = await Auth.login(email, password);
        if (res.success && Auth.isAdmin()) {
          this.updateHeaderUser();
          this.showView("admin");
        } else if (res.success) {
          this.showAlert("authAlert", "This account does not have Admin privileges. Please use an Admin account.", "danger");
        } else {
          this.showAlert("authAlert", res.error || "Invalid admin credentials.", "danger");
        }
      });
    }

    // Logout
    const btnLogout = document.getElementById("btnLogout");
    if (btnLogout) {
      btnLogout.addEventListener("click", () => {
        Auth.logout();
        Quiz.stopTimer();
        this.updateHeaderUser();
        this.showView("auth");
      });
    }
  },

  showView(viewName) {
    this.currentView = viewName;
    const views = document.querySelectorAll(".view-section");
    views.forEach(v => v.classList.remove("active"));

    const target = document.getElementById(`view-${viewName}`);
    if (target) {
      target.classList.add("active");
    }

    const btnNavLobby = document.getElementById("btnNavLobby");
    const btnNavAdmin = document.getElementById("btnNavAdmin");

    if (btnNavLobby) {
      btnNavLobby.style.display = (viewName === "admin" || viewName === "result" || viewName === "quiz") ? "inline-flex" : "none";
    }

    if (btnNavAdmin) {
      btnNavAdmin.style.display = (Auth.isAdmin() && viewName !== "admin") ? "inline-flex" : "none";
    }

    if (viewName === "lobby") {
      this.renderTopicCards();
    }

    if (viewName === "admin") {
      Admin.init();
    }
  },

  updateHeaderUser() {
    const user = Auth.getCurrentUser();
    const pill = document.getElementById("headerUserPill");
    const nameElem = document.getElementById("headerUserName");
    const roleBadge = document.getElementById("headerRoleBadge");
    const logoutBtn = document.getElementById("btnLogout");
    const navAdminBtn = document.getElementById("btnNavAdmin");
    const navLobbyBtn = document.getElementById("btnNavLobby");

    if (user) {
      if (pill) pill.style.display = "flex";
      if (logoutBtn) logoutBtn.style.display = "inline-flex";
      if (nameElem) nameElem.innerText = user.name || user.email;

      if (user.role === "admin") {
        if (roleBadge) {
          roleBadge.innerText = "ADMIN";
          roleBadge.className = "user-role-badge role-admin";
        }
        if (navAdminBtn) navAdminBtn.style.display = "inline-flex";
      } else {
        if (roleBadge) {
          roleBadge.innerText = "STUDENT";
          roleBadge.className = "user-role-badge role-student";
        }
        if (navAdminBtn) navAdminBtn.style.display = "none";
      }
    } else {
      if (pill) pill.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "none";
      if (navAdminBtn) navAdminBtn.style.display = "none";
      if (navLobbyBtn) navLobbyBtn.style.display = "none";
    }
  },

  showAlert(containerId, message, type = "info") {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
      container.innerHTML = "";
    }, 5000);
  },

  async quickLoginStudent() {
    const res = await Auth.login("student@quiz.com", "password123");
    if (res.success) {
      this.updateHeaderUser();
      this.showView("lobby");
    } else {
      this.showAlert("authAlert", res.error, "danger");
    }
  },

  async quickLoginAdmin() {
    const res = await Auth.login("admin@quiz.com", "adminpassword");
    if (res.success) {
      this.updateHeaderUser();
      this.showView("admin");
    } else {
      this.showAlert("authAlert", res.error, "danger");
    }
  },

  filterTopicCards(query) {
    this.searchQuery = query ? query.trim().toLowerCase() : "";
    this.renderTopicCards();
  },

  filterByChip(category, btnElem) {
    this.selectedChipCategory = category;
    const chips = document.querySelectorAll(".topic-chip");
    chips.forEach(c => c.classList.remove("active"));
    if (btnElem) btnElem.classList.add("active");
    this.renderTopicCards();
  },

  renderTopicCards() {
    const container = document.getElementById("topicCardsContainer");
    if (!container) return;

    container.innerHTML = "";

    const filtered = this.topics.filter(t => {
      const matchChip = this.selectedChipCategory === "All" || t.category.toLowerCase() === this.selectedChipCategory.toLowerCase() || t.id === "all";
      if (!matchChip) return false;

      if (!this.searchQuery) return true;
      return (
        t.title.toLowerCase().includes(this.searchQuery) ||
        t.category.toLowerCase().includes(this.searchQuery) ||
        t.description.toLowerCase().includes(this.searchQuery)
      );
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--white); border-radius: var(--radius-lg); border: 1px dashed var(--slate-300);">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🔍</div>
          <h3>No matching topics found</h3>
          <p style="color: var(--slate-600); margin-top: 0.25rem;">Try searching for DevOps, DBMS, Operating Systems, Networks, or Data Structures.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(topic => {
      const card = document.createElement("div");
      card.className = "topic-quiz-card";

      card.innerHTML = `
        <div>
          <div class="topic-card-top">
            <div class="topic-card-icon" style="background: ${topic.iconBg}; color: ${topic.iconColor};">
              ${topic.icon}
            </div>
            <div>
              <div class="topic-card-title">${topic.title}</div>
              <span class="question-badge">${topic.category}</span>
            </div>
          </div>
          <p class="topic-card-desc">${topic.description}</p>
        </div>

        <div>
          <div class="topic-card-meta">
            <span>📝 ${topic.questionCount}</span>
            <span>⏱️ ${topic.durationMinutes}</span>
            <span>🎯 ${topic.difficulty}</span>
          </div>
          <button class="btn btn-primary" style="width: 100%;" onclick="App.startQuizWithCategory('${topic.category}')">
            🚀 Start ${topic.category === "All" ? "Full Exam" : topic.category + " Quiz"}
          </button>
        </div>
      `;

      container.appendChild(card);
    });
  },

  async startQuizWithCategory(category) {
    await Quiz.loadQuestions(category);
    this.showView("quiz");
    Quiz.start(category);
  },

  showSubmitConfirmation() {
    const stats = Quiz.getSubmissionStats();
    document.getElementById("modalSubmitAnswered").innerText = stats.answered;
    document.getElementById("modalSubmitUnanswered").innerText = stats.unanswered;
    document.getElementById("modalSubmitReview").innerText = stats.reviewed;
    document.getElementById("confirmSubmitModal").classList.add("active");
  },

  closeSubmitConfirmation() {
    document.getElementById("confirmSubmitModal").classList.remove("active");
  },

  confirmFinalSubmit() {
    this.closeSubmitConfirmation();
    Quiz.submit(false);
  }
};

window.App = App;

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
