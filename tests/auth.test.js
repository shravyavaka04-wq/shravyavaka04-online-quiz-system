/**
 * Automated Unit Tests: Authentication, Registration & Profile Updates
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const { AuthManager } = require("../src/authManager");

test("AuthManager - Email Validation", (t) => {
  const auth = new AuthManager();

  assert.strictEqual(auth.validateEmail("student@test.com"), true, "Standard email should be valid");
  assert.strictEqual(auth.validateEmail("john.doe+dev@university.edu"), true, "Complex valid email should pass");
  assert.strictEqual(auth.validateEmail("invalid-email"), false, "Missing @ should fail");
  assert.strictEqual(auth.validateEmail("user@domain"), false, "Missing TLD should fail");
  assert.strictEqual(auth.validateEmail(""), false, "Empty string should fail");
  assert.strictEqual(auth.validateEmail(null), false, "Null should fail");
});

test("AuthManager - Registration Validation", (t) => {
  const auth = new AuthManager();

  // Short password
  const shortPassRes = auth.register({
    name: "John Doe",
    email: "john@example.com",
    password: "123",
    confirmPassword: "123"
  });
  assert.strictEqual(shortPassRes.success, false);
  assert.match(shortPassRes.error, /Password must be at least 6 characters/i);

  // Mismatched passwords
  const mismatchRes = auth.register({
    name: "John Doe",
    email: "john2@example.com",
    password: "password123",
    confirmPassword: "differentpassword"
  });
  assert.strictEqual(mismatchRes.success, false);
  assert.match(mismatchRes.error, /Passwords do not match/i);

  // Valid registration with department
  const validRes = auth.register({
    name: "Sarah Connor",
    email: "sarah@cyberdyne.com",
    password: "secretpassword",
    confirmPassword: "secretpassword",
    department: "Robotics & AI",
    role: "student"
  });
  assert.strictEqual(validRes.success, true);
  assert.strictEqual(validRes.user.name, "Sarah Connor");
  assert.strictEqual(validRes.user.department, "Robotics & AI");
  assert.strictEqual(validRes.user.password, undefined, "Password must not be returned in sanitized user object");
});

test("AuthManager - Login Verification", (t) => {
  const auth = new AuthManager();

  // Student Login
  const studentLogin = auth.login("student@quiz.com", "password123");
  assert.strictEqual(studentLogin.success, true);
  assert.strictEqual(studentLogin.user.role, "student");

  // Admin Login
  const adminLogin = auth.login("admin@quiz.com", "adminpassword");
  assert.strictEqual(adminLogin.success, true);
  assert.strictEqual(adminLogin.user.role, "admin");

  // Wrong Password
  const wrongPass = auth.login("student@quiz.com", "wrongpassword");
  assert.strictEqual(wrongPass.success, false);
});

test("AuthManager - Profile Viewing and Updating", (t) => {
  const auth = new AuthManager();

  // Fetch Profile
  const profile = auth.getProfile("student@quiz.com");
  assert.strictEqual(profile !== null, true);
  assert.strictEqual(profile.email, "student@quiz.com");

  // Update Profile Info
  const updateRes = auth.updateProfile("student@quiz.com", {
    name: "Alex J. Updated",
    department: "Software Engineering",
    phone: "+1 555-111-2222",
    bio: "Updated student biography."
  });

  assert.strictEqual(updateRes.success, true);
  assert.strictEqual(updateRes.user.name, "Alex J. Updated");
  assert.strictEqual(updateRes.user.department, "Software Engineering");

  // Change Password
  const passUpdateRes = auth.updateProfile("student@quiz.com", {
    newPassword: "newsecretpassword"
  });
  assert.strictEqual(passUpdateRes.success, true);

  // Login with new password
  const newLogin = auth.login("student@quiz.com", "newsecretpassword");
  assert.strictEqual(newLogin.success, true);
});
