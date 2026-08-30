/**
 * Main Application Controller & View Router
 */

const App = {
  currentView: "auth",

  init() {
    Auth.init();
    this.bindEvents();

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

  async startQuizFlow() {
    const selectElem = document.getElementById("lobbyCategorySelect");
    const category = selectElem ? selectElem.value : "All";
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
