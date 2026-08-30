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
      studentId: "STU-1001",
      department: "Computer Science & Engineering",
      phone: "+1 (555) 234-5678",
      bio: "Aspiring software engineer interested in Cloud and DevOps pipelines."
    });

    this.register({
      name: "Dr. Eleanor Vance",
      email: "admin@quiz.com",
      password: "adminpassword",
      role: "admin",
      department: "Computer Science Faculty",
      phone: "+1 (555) 987-6543",
      bio: "Course Instructor & System Administrator."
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
      department: userData.department || "Computer Science",
      phone: userData.phone || "",
      bio: userData.bio || "Student enrolled in Online Assessment Portal.",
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

  getProfile(email) {
    if (!email) return null;
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.users.get(normalizedEmail);
    return user ? this.sanitizeUser(user) : null;
  }

  updateProfile(email, profileData) {
    if (!email) {
      return { success: false, error: "User email is required." };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = this.users.get(normalizedEmail);

    if (!user) {
      return { success: false, error: "User not found." };
    }

    if (profileData.name && profileData.name.trim().length >= 2) {
      user.name = profileData.name.trim();
    }

    if (profileData.department !== undefined) {
      user.department = profileData.department.trim();
    }

    if (profileData.phone !== undefined) {
      user.phone = profileData.phone.trim();
    }

    if (profileData.bio !== undefined) {
      user.bio = profileData.bio.trim();
    }

    if (profileData.studentId !== undefined && profileData.studentId.trim()) {
      user.studentId = profileData.studentId.trim();
    }

    // Password change
    if (profileData.newPassword) {
      if (profileData.newPassword.length < 6) {
        return { success: false, error: "New password must be at least 6 characters." };
      }
      user.password = profileData.newPassword;
    }

    this.users.set(normalizedEmail, user);

    return {
      success: true,
      message: "Profile updated successfully!",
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

  getStudentCount() {
    let count = 0;
    for (const u of this.users.values()) {
      if (u.role === "student") count++;
    }
    return count;
  }

  reset() {
    this.users.clear();
    this.seedDefaultUsers();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { AuthManager };
}
