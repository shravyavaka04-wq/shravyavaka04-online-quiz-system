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
        document.getElementById("studentLoginForm").style.display = target === "student-login" ? "block" : "none";
        document.getElementById("studentRegisterForm").style.display = target === "student-register" ? "block" : "none";
        document.getElementById("adminLoginForm").style.display = target === "admin-login" ? "block" : "none";
      });
    });

    // Student Login Submit
    const formStudentLogin = document.getElementById("studentLoginForm");
    if (formStudentLogin) {
      formStudentLogin.addEventListener("submit", async e => {
        e.preventDefault();
        const email = document.getElementById("studentLoginEmail").value;
        const password = document.getElementById("studentLoginPassword").value;
        const res = await Auth.login(email, password);
        if (res.success) {
          this.updateHeaderUser();
          this.showView("lobby");
        } else {
          this.showAlert("authAlert", res.error, "danger");
        }
      });
    }

    // Student Register Submit
    const formStudentReg = document.getElementById("studentRegisterForm");
    if (formStudentReg) {
      formStudentReg.addEventListener("submit", async e => {
        e.preventDefault();
        const name = document.getElementById("regName").value;
        const email = document.getElementById("regEmail").value;
        const password = document.getElementById("regPassword").value;
        const confirmPassword = document.getElementById("regConfirmPassword").value;

        const res = await Auth.register({ name, email, password, confirmPassword, role: "student" });
        if (res.success) {
          this.updateHeaderUser();
          this.showView("lobby");
        } else {
          this.showAlert("authAlert", res.error, "danger");
        }
      });
    }

    // Admin Login Submit
    const formAdminLogin = document.getElementById("adminLoginForm");
    if (formAdminLogin) {
      formAdminLogin.addEventListener("submit", async e => {
        e.preventDefault();
        const email = document.getElementById("adminLoginEmail").value;
        const password = document.getElementById("adminLoginPassword").value;
        const res = await Auth.login(email, password);
        if (res.success && Auth.isAdmin()) {
          this.updateHeaderUser();
          this.showView("admin");
        } else if (res.success) {
          this.showAlert("authAlert", "This account does not have Admin privileges.", "danger");
        } else {
          this.showAlert("authAlert", res.error, "danger");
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

    if (user) {
      pill.style.display = "flex";
      logoutBtn.style.display = "inline-flex";
      nameElem.innerText = user.name || user.email;

      if (user.role === "admin") {
        roleBadge.innerText = "ADMIN";
        roleBadge.className = "user-role-badge role-admin";
        if (navAdminBtn) navAdminBtn.style.display = "inline-flex";
      } else {
        roleBadge.innerText = "STUDENT";
        roleBadge.className = "user-role-badge role-student";
        if (navAdminBtn) navAdminBtn.style.display = "none";
      }
    } else {
      pill.style.display = "none";
      logoutBtn.style.display = "none";
      if (navAdminBtn) navAdminBtn.style.display = "none";
    }
  },

  showAlert(containerId, message, type = "info") {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
      container.innerHTML = "";
    }, 4500);
  },

  quickLoginStudent() {
    document.querySelector('[data-tab="student-login"]').click();
    document.getElementById("studentLoginEmail").value = "student@quiz.com";
    document.getElementById("studentLoginPassword").value = "password123";
    document.getElementById("studentLoginForm").dispatchEvent(new Event("submit"));
  },

  quickLoginAdmin() {
    document.querySelector('[data-tab="admin-login"]').click();
    document.getElementById("adminLoginEmail").value = "admin@quiz.com";
    document.getElementById("adminLoginPassword").value = "adminpassword";
    document.getElementById("adminLoginForm").dispatchEvent(new Event("submit"));
  },

  async startQuizFlow() {
    const category = document.getElementById("lobbyCategorySelect").value;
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
