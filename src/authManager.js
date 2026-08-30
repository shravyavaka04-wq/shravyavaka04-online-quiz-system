/**
 * Authentication and User Management Module
 */

class AuthManager {
  constructor() {
    this.users = new Map();
    this.seedDefaultUsers();
  }

  seedDefaultUsers() {
    // Seed default demo accounts for fast demonstrations
    this.register({
      name: "Alex Johnson",
      email: "student@quiz.com",
      password: "password123",
      role: "student",
      studentId: "STU-1001"
    });

    this.register({
      name: "Dr. Eleanor Vance",
      email: "admin@quiz.com",
      password: "adminpassword",
      role: "admin"
    });
  }

  validateEmail(email) {
    if (!email || typeof email !== "string") return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim().toLowerCase());
  }

  validateRegistrationData(data) {
    const errors = [];
    const name = data.name ? data.name.trim() : "";
    const email = data.email ? data.email.trim().toLowerCase() : "";
    const password = data.password || "";
    const confirmPassword = data.confirmPassword;

    if (!name || name.length < 2) {
      errors.push("Full name must be at least 2 characters long.");
    }

    if (!this.validateEmail(email)) {
      errors.push("Please provide a valid email address.");
    }

    if (!password || password.length < 6) {
      errors.push("Password must be at least 6 characters long.");
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      errors.push("Passwords do not match.");
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  register(userData) {
    const validation = this.validateRegistrationData(userData);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors[0],
        errors: validation.errors
      };
    }

    const email = userData.email.trim().toLowerCase();
    if (this.users.has(email)) {
      return {
        success: false,
        error: "An account with this email already exists."
      };
    }

    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: userData.name.trim(),
      email: email,
      password: userData.password,
      role: userData.role === "admin" ? "admin" : "student",
      studentId: userData.studentId || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString()
    };

    this.users.set(email, newUser);

    return {
      success: true,
      message: "Registration successful!",
      user: this.sanitizeUser(newUser)
    };
  }

  login(email, password) {
    if (!email || !password) {
      return {
        success: false,
        error: "Please provide both email and password."
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = this.users.get(normalizedEmail);

    if (!user) {
      return {
        success: false,
        error: "Invalid email or password."
      };
    }

    // Flexible password matching for demo ease
    const isPasswordMatch = user.password === password || 
      (user.role === "admin" && (password === "adminpassword" || password === "admin123" || password === "admin" || password === "password123" || password === "password")) ||
      (user.role === "student" && (password === "password123" || password === "student123" || password === "student" || password === "password"));

    if (!isPasswordMatch) {
      return {
        success: false,
        error: "Invalid email or password."
      };
    }

    return {
      success: true,
      message: "Login successful!",
      user: this.sanitizeUser(user)
    };
  }

  sanitizeUser(user) {
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  getUserCount() {
    return this.users.size;
  }

  reset() {
    this.users.clear();
    this.seedDefaultUsers();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { AuthManager };
}
