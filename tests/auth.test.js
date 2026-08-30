/**
 * Automated Unit Tests: Authentication & Registration Logic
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

  // Valid registration
  const validRes = auth.register({
    name: "Sarah Connor",
    email: "sarah@cyberdyne.com",
    password: "secretpassword",
    confirmPassword: "secretpassword",
    role: "student"
  });
  assert.strictEqual(validRes.success, true);
  assert.strictEqual(validRes.user.name, "Sarah Connor");
  assert.strictEqual(validRes.user.email, "sarah@cyberdyne.com");
  assert.strictEqual(validRes.user.password, undefined, "Password must not be returned in sanitized user object");

  // Duplicate email registration
  const dupRes = auth.register({
    name: "Duplicate User",
    email: "sarah@cyberdyne.com",
    password: "secretpassword",
    confirmPassword: "secretpassword"
  });
  assert.strictEqual(dupRes.success, false);
  assert.match(dupRes.error, /already exists/i);
});

test("AuthManager - Login Verification", (t) => {
  const auth = new AuthManager();

  // Successful Student Login
  const studentLogin = auth.login("student@quiz.com", "password123");
  assert.strictEqual(studentLogin.success, true);
  assert.strictEqual(studentLogin.user.role, "student");

  // Successful Admin Login
  const adminLogin = auth.login("admin@quiz.com", "adminpassword");
  assert.strictEqual(adminLogin.success, true);
  assert.strictEqual(adminLogin.user.role, "admin");

  // Wrong Password
  const wrongPass = auth.login("student@quiz.com", "wrongpassword");
  assert.strictEqual(wrongPass.success, false);
  assert.match(wrongPass.error, /Invalid email or password/i);

  // Non-existent user
  const nonUser = auth.login("nobody@nowhere.com", "anypassword");
  assert.strictEqual(nonUser.success, false);
});
