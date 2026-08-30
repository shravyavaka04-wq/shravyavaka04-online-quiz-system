/**
 * Main Application Controller, Navigation Router, and View Manager
 */

const App = {
  currentView: "auth",
  selectedCategory: "All",
  selectedDifficulty: "All",
  searchQuery: "",
  availableQuizzes: [],

  // Default Categories Catalog
  categories: [
    { name: "All", label: "All Topics", icon: "🌟" },
    { name: "Java", label: "Java", icon: "☕" },
    { name: "Python", label: "Python", icon: "🐍" },
    { name: "DBMS", label: "DBMS", icon: "💾" },
    { name: "Operating Systems", label: "Operating Systems", icon: "💻" },
    { name: "Computer Networks", label: "Computer Networks", icon: "🌐" },
    { name: "Data Structures", label: "Data Structures", icon: "🌲" },
    { name: "DevOps", label: "DevOps", icon: "⚡" },
    { name: "Web Development", label: "Web Dev", icon: "🌐" }
  ],

  async init() {
    Auth.init();
    this.bindEvents();
    await this.loadQuizzesCatalog();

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
        const department = document.getElementById("regDept") ? document.getElementById("regDept").value.trim() : "Computer Science";

        const res = await Auth.register({ name, email, password, confirmPassword, department, role: "student" });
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
          this.showAlert("authAlert", "This account does not have Admin privileges.", "danger");
        } else {
          this.showAlert("authAlert", res.error || "Invalid admin credentials.", "danger");
        }
      });
    }

    // Profile Form Submit
    const formProfile = document.getElementById("profileForm");
    if (formProfile) {
      formProfile.addEventListener("submit", async e => {
        e.preventDefault();
        const name = document.getElementById("profName").value.trim();
        const department = document.getElementById("profDept").value.trim();
        const studentId = document.getElementById("profStudentId").value.trim();
        const phone = document.getElementById("profPhone").value.trim();
        const bio = document.getElementById("profBio").value.trim();
        const newPassword = document.getElementById("profNewPassword").value;

        const payload = { name, department, studentId, phone, bio };
        if (newPassword && newPassword.trim().length > 0) {
          payload.newPassword = newPassword.trim();
        }

        const res = await Auth.updateProfile(payload);
        if (res.success) {
          this.updateHeaderUser();
          this.showAlert("profileAlert", "Profile updated successfully!", "success");
          if (document.getElementById("profNewPassword")) {
            document.getElementById("profNewPassword").value = "";
          }
        } else {
          this.showAlert("profileAlert", res.error || "Failed to update profile.", "danger");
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

  async showView(viewName) {
    this.currentView = viewName;
    const views = document.querySelectorAll(".view-section");
    views.forEach(v => v.classList.remove("active"));

    const target = document.getElementById(`view-${viewName}`);
    if (target) {
      target.classList.add("active");
    }

    // Update active state on nav buttons
    const navItems = document.querySelectorAll(".header-nav-btn");
    navItems.forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-nav-view") === viewName);
    });

    if (viewName === "lobby") {
      await this.loadQuizzesCatalog();
      this.renderQuizzesGrid();
    } else if (viewName === "profile") {
      this.loadProfileView();
    } else if (viewName === "history") {
      this.loadHistoryView();
    } else if (viewName === "leaderboard") {
      this.loadLeaderboardView();
    } else if (viewName === "admin") {
      Admin.init();
    }
  },

  updateHeaderUser() {
    const user = Auth.getCurrentUser();
    const pill = document.getElementById("headerUserPill");
    const nameElem = document.getElementById("headerUserName");
    const roleBadge = document.getElementById("headerRoleBadge");
    const logoutBtn = document.getElementById("btnLogout");
    const studentNavGroup = document.getElementById("studentNavGroup");
    const adminNavBtn = document.getElementById("btnNavAdmin");

    if (user) {
      if (pill) pill.style.display = "flex";
      if (logoutBtn) logoutBtn.style.display = "inline-flex";
      if (nameElem) nameElem.innerText = user.name || user.email;

      if (user.role === "admin") {
        if (roleBadge) {
          roleBadge.innerText = "ADMIN";
          roleBadge.className = "user-role-badge role-admin";
        }
        if (adminNavBtn) adminNavBtn.style.display = "inline-flex";
        if (studentNavGroup) studentNavGroup.style.display = "flex";
      } else {
        if (roleBadge) {
          roleBadge.innerText = "STUDENT";
          roleBadge.className = "user-role-badge role-student";
        }
        if (adminNavBtn) adminNavBtn.style.display = "none";
        if (studentNavGroup) studentNavGroup.style.display = "flex";
      }
    } else {
      if (pill) pill.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "none";
      if (adminNavBtn) adminNavBtn.style.display = "none";
      if (studentNavGroup) studentNavGroup.style.display = "none";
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

  // ==================== LOBBY & QUIZZES ====================

  async loadQuizzesCatalog() {
    try {
      const res = await fetch("/api/quiz/quizzes");
      const data = await res.json();
      if (data.success && data.quizzes) {
        this.availableQuizzes = data.quizzes;
      }
    } catch (e) {
      console.warn("Could not fetch remote quizzes catalog:", e);
    }
  },

  filterSearch(query) {
    this.searchQuery = query ? query.trim().toLowerCase() : "";
    this.renderQuizzesGrid();
  },

  filterCategory(cat, btnElem) {
    this.selectedCategory = cat || "All";
    const chips = document.querySelectorAll(".category-chip");
    chips.forEach(c => c.classList.remove("active"));
    if (btnElem) btnElem.classList.add("active");
    this.renderQuizzesGrid();
  },

  filterDifficulty(diff, btnElem) {
    this.selectedDifficulty = diff || "All";
    const chips = document.querySelectorAll(".diff-chip");
    chips.forEach(c => c.classList.remove("active"));
    if (btnElem) btnElem.classList.add("active");
    this.renderQuizzesGrid();
  },

  renderQuizzesGrid() {
    const container = document.getElementById("quizzesGridContainer");
    if (!container) return;

    container.innerHTML = "";

    const list = this.availableQuizzes.length > 0 ? this.availableQuizzes : [
      { id: "quiz-all", title: "Comprehensive CS Exam", category: "All", difficulty: "Medium", durationMinutes: 20, questionCount: 15, description: "Multi-subject comprehensive exam." },
      { id: "quiz-java", title: "Java Programming", category: "Java", difficulty: "Easy", durationMinutes: 5, questionCount: 4, description: "OOP, Exceptions, and Collections." },
      { id: "quiz-python", title: "Python Core Concepts", category: "Python", difficulty: "Medium", durationMinutes: 5, questionCount: 4, description: "Data types, comprehensions, and GIL." },
      { id: "quiz-dbms", title: "Database Systems (DBMS)", category: "DBMS", difficulty: "Medium", durationMinutes: 5, questionCount: 4, description: "ACID, SQL, and B+ Trees." },
      { id: "quiz-os", title: "Operating Systems", category: "Operating Systems", difficulty: "Hard", durationMinutes: 5, questionCount: 4, description: "Deadlocks and Virtual Memory." },
      { id: "quiz-networks", title: "Computer Networks", category: "Computer Networks", difficulty: "Easy", durationMinutes: 5, questionCount: 4, description: "OSI Layers and TCP Handshake." },
      { id: "quiz-dsa", title: "Data Structures & Algorithms", category: "Data Structures", difficulty: "Medium", durationMinutes: 5, questionCount: 4, description: "Binary search and BST." },
      { id: "quiz-devops", title: "DevOps & CI/CD", category: "DevOps", difficulty: "Easy", durationMinutes: 5, questionCount: 4, description: "Jenkins, Docker, and Git." },
      { id: "quiz-web", title: "Web & JavaScript", category: "Web Development", difficulty: "Medium", durationMinutes: 5, questionCount: 4, description: "Closures and Event Loop." }
    ];

    const filtered = list.filter(q => {
      // Category check
      const matchCat = this.selectedCategory === "All" || q.category.toLowerCase() === this.selectedCategory.toLowerCase();
      if (!matchCat) return false;

      // Difficulty check
      const matchDiff = this.selectedDifficulty === "All" || q.difficulty.toLowerCase() === this.selectedDifficulty.toLowerCase();
      if (!matchDiff) return false;

      // Search query
      if (!this.searchQuery) return true;
      const title = (q.title || "").toLowerCase();
      const cat = (q.category || "").toLowerCase();
      const desc = (q.description || "").toLowerCase();
      return title.includes(this.searchQuery) || cat.includes(this.searchQuery) || desc.includes(this.searchQuery);
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--white); border-radius: var(--radius-lg); border: 1px dashed var(--slate-300);">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🔍</div>
          <h3>No matching quizzes found</h3>
          <p style="color: var(--slate-600); margin-top: 0.25rem;">Try adjusting your search or resetting category & difficulty filters.</p>
        </div>
      `;
      return;
    }

    const categoryIcons = {
      "All": "🌟",
      "Java": "☕",
      "Python": "🐍",
      "DBMS": "💾",
      "Operating Systems": "💻",
      "Computer Networks": "🌐",
      "Data Structures": "🌲",
      "DevOps": "⚡",
      "Web Development": "🌐"
    };

    filtered.forEach(quiz => {
      const icon = categoryIcons[quiz.category] || "📝";
      const card = document.createElement("div");
      card.className = "topic-quiz-card";

      card.innerHTML = `
        <div>
          <div class="topic-card-top">
            <div class="topic-card-icon" style="background: var(--primary-light); color: var(--primary);">
              ${icon}
            </div>
            <div>
              <div class="topic-card-title">${quiz.title}</div>
              <div style="display: flex; gap: 0.35rem; margin-top: 0.2rem;">
                <span class="question-badge">${quiz.category}</span>
                <span class="ci-badge">${quiz.difficulty}</span>
              </div>
            </div>
          </div>
          <p class="topic-card-desc">${quiz.description || "Computer science timed test."}</p>
        </div>

        <div>
          <div class="topic-card-meta">
            <span>📝 ${quiz.questionCount || 4} Questions</span>
            <span>⏱️ ${quiz.durationMinutes || 5} Mins</span>
            <span>🎯 60% Pass</span>
          </div>
          <button class="btn btn-primary" style="width: 100%;" onclick="App.startQuizSession('${quiz.category}', '${quiz.difficulty}', '${quiz.id}')">
            🚀 Start Quiz
          </button>
        </div>
      `;

      container.appendChild(card);
    });
  },

  async startQuizSession(category, difficulty, quizId = null) {
    const customQuiz = this.availableQuizzes.find(q => q.id === quizId);
    await Quiz.loadQuestions(category, difficulty, customQuiz);
    this.showView("quiz");
    Quiz.start(category, difficulty);
  },

  // ==================== PROFILE VIEW ====================

  async loadProfileView() {
    const user = await Auth.fetchProfile();
    if (!user) return;

    document.getElementById("profName").value = user.name || "";
    document.getElementById("profEmail").value = user.email || "";
    document.getElementById("profRole").value = (user.role || "student").toUpperCase();
    document.getElementById("profDept").value = user.department || "Computer Science";
    document.getElementById("profStudentId").value = user.studentId || "STU-1001";
    document.getElementById("profPhone").value = user.phone || "";
    document.getElementById("profBio").value = user.bio || "";
    document.getElementById("profCreatedAt").innerText = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Active Member";
  },

  // ==================== ATTEMPT HISTORY VIEW ====================

  async loadHistoryView() {
    const user = Auth.getCurrentUser();
    const tbody = document.getElementById("historyTableTbody");
    if (!tbody) return;

    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem;">Loading quiz attempts history...</td></tr>`;

    try {
      const email = user ? user.email : "student@quiz.com";
      const res = await fetch(`/api/quiz/history?email=${encodeURIComponent(email)}`);
      const data = await res.json();

      if (data.success && data.attempts) {
        tbody.innerHTML = "";
        if (data.attempts.length === 0) {
          tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2.5rem; color: var(--slate-600);">No quiz attempts found yet. Take a quiz to see your history!</td></tr>`;
          return;
        }

        data.attempts.forEach((att, idx) => {
          const dateStr = new Date(att.timestamp).toLocaleString();
          const tr = document.createElement("tr");

          tr.innerHTML = `
            <td><strong>#${att.attemptId.substring(4, 10)}</strong></td>
            <td>
              <div style="font-weight: 700;">${att.quizTitle || att.category}</div>
              <small class="question-badge" style="font-size: 0.7rem;">${att.category}</small>
            </td>
            <td><strong>${att.summary.score} / ${att.summary.maxScore}</strong></td>
            <td>${att.summary.percentage}% (${att.summary.grade})</td>
            <td><span class="result-status-badge badge-${att.summary.badgeColor}" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;">${att.summary.isPassed ? "Passed" : "Failed"}</span></td>
            <td>⏱️ ${att.summary.timeSpentFormatted}</td>
            <td>
              <button class="btn btn-sm btn-primary" onclick="App.startQuizSession('${att.category}', 'All')">🔄 Retake</button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      }
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--danger);">Error loading history: ${e.message}</td></tr>`;
    }
  },

  // ==================== LEADERBOARD VIEW ====================

  async loadLeaderboardView() {
    const tbody = document.getElementById("leaderboardTableTbody");
    if (!tbody) return;

    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem;">Loading leaderboard rankings...</td></tr>`;

    try {
      const res = await fetch("/api/quiz/leaderboard?limit=15");
      const data = await res.json();

      if (data.success && data.leaderboard) {
        tbody.innerHTML = "";
        if (data.leaderboard.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2.5rem; color: var(--slate-600);">No scores recorded on the leaderboard yet. Be the first to take a quiz!</td></tr>`;
          return;
        }

        const medalIcons = ["🥇 1st", "🥈 2nd", "🥉 3rd"];

        data.leaderboard.forEach((item, idx) => {
          const rankText = idx < 3 ? medalIcons[idx] : `#${idx + 1}`;
          const rankClass = idx === 0 ? "rank-gold" : idx === 1 ? "rank-silver" : idx === 2 ? "rank-bronze" : "";

          const tr = document.createElement("tr");
          tr.className = rankClass;

          tr.innerHTML = `
            <td><strong style="font-size: 1.05rem;">${rankText}</strong></td>
            <td>
              <div style="font-weight: 700;">${item.student ? item.student.name : "Student"}</div>
              <small style="color: var(--slate-600);">${item.student ? item.student.email : ""}</small>
            </td>
            <td>${item.quizTitle || item.category || "Quiz"}</td>
            <td><strong style="color: var(--primary); font-size: 1.1rem;">${item.summary.percentage}%</strong> (${item.summary.score}/${item.summary.maxScore})</td>
            <td><span class="result-status-badge badge-${item.summary.badgeColor}" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;">${item.summary.grade}</span></td>
            <td>⏱️ ${item.summary.timeSpentFormatted}</td>
          `;
          tbody.appendChild(tr);
        });
      }
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--danger);">Error loading leaderboard: ${e.message}</td></tr>`;
    }
  },

  // ==================== FAST DEMO LOGINS ====================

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
