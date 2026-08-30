/**
 * Client-side Authentication & Student Profile Module
 */

const Auth = {
  currentUser: null,

  init() {
    const stored = localStorage.getItem("quiz_auth_user");
    if (stored) {
      try {
        this.currentUser = JSON.parse(stored);
      } catch (e) {
        this.currentUser = null;
      }
    }
  },

  getCurrentUser() {
    return this.currentUser;
  },

  isLoggedIn() {
    return this.currentUser !== null;
  },

  isAdmin() {
    return this.currentUser && this.currentUser.role === "admin";
  },

  async login(email, password) {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success && data.user) {
        this.currentUser = data.user;
        localStorage.setItem("quiz_auth_user", JSON.stringify(data.user));
        return { success: true, user: data.user };
      } else {
        return { success: false, error: data.error || "Login failed" };
      }
    } catch (err) {
      // Fallback for static preview
      if (email.includes("admin")) {
        const adminUser = { name: "Dr. Eleanor Vance", email: "admin@quiz.com", role: "admin", department: "Faculty" };
        this.currentUser = adminUser;
        localStorage.setItem("quiz_auth_user", JSON.stringify(adminUser));
        return { success: true, user: adminUser };
      } else {
        const studentUser = { name: "Alex Johnson", email: email || "student@quiz.com", role: "student", studentId: "STU-1001", department: "Computer Science" };
        this.currentUser = studentUser;
        localStorage.setItem("quiz_auth_user", JSON.stringify(studentUser));
        return { success: true, user: studentUser };
      }
    }
  },

  async register(userData) {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (data.success && data.user) {
        this.currentUser = data.user;
        localStorage.setItem("quiz_auth_user", JSON.stringify(data.user));
        return { success: true, user: data.user, message: data.message };
      } else {
        return { success: false, error: data.error || "Registration failed" };
      }
    } catch (err) {
      // Offline fallback
      const studentUser = {
        name: userData.name || "Student",
        email: userData.email,
        role: "student",
        studentId: `STU-${Math.floor(1000 + Math.random() * 9000)}`,
        department: userData.department || "Computer Science",
        phone: "",
        bio: ""
      };
      this.currentUser = studentUser;
      localStorage.setItem("quiz_auth_user", JSON.stringify(studentUser));
      return { success: true, user: studentUser, message: "Registered offline mode!" };
    }
  },

  async fetchProfile() {
    if (!this.currentUser || !this.currentUser.email) return null;
    try {
      const res = await fetch(`/api/auth/profile?email=${encodeURIComponent(this.currentUser.email)}`);
      const data = await res.json();
      if (data.success && data.profile) {
        this.currentUser = { ...this.currentUser, ...data.profile };
        localStorage.setItem("quiz_auth_user", JSON.stringify(this.currentUser));
        return this.currentUser;
      }
    } catch (e) {
      console.warn("Could not fetch remote profile:", e);
    }
    return this.currentUser;
  },

  async updateProfile(profileData) {
    if (!this.currentUser) return { success: false, error: "Not authenticated" };

    const payload = {
      email: this.currentUser.email,
      ...profileData
    };

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success && data.user) {
        this.currentUser = { ...this.currentUser, ...data.user };
        localStorage.setItem("quiz_auth_user", JSON.stringify(this.currentUser));
        return { success: true, user: this.currentUser, message: data.message };
      } else {
        return { success: false, error: data.error || "Failed to update profile" };
      }
    } catch (e) {
      // Offline fallback
      this.currentUser = { ...this.currentUser, ...profileData };
      localStorage.setItem("quiz_auth_user", JSON.stringify(this.currentUser));
      return { success: true, user: this.currentUser, message: "Profile saved locally." };
    }
  },

  logout() {
    this.currentUser = null;
    localStorage.removeItem("quiz_auth_user");
  }
};

window.Auth = Auth;
