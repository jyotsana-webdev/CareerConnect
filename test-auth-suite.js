require('dotenv').config();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// Set dummy secret if not loaded
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'careerconnect_test_jwt_secret_key_12345';
}

const User = require('./models/User');
const generateToken = require('./middleware/generateToken');
const { protect, authorize } = require('./middleware/authMiddleware');
const { register, login, getMe } = require('./controllers/authController');

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    testsPassed++;
  } else {
    console.error(`  ❌ FAIL: ${testName} ${details ? '(' + details + ')' : ''}`);
    testsFailed++;
  }
}

// Mock Express req & res
function createMockReqRes(body = {}, headers = {}, user = null) {
  const req = {
    body,
    headers,
    user,
  };
  const res = {
    statusCode: 200,
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    },
  };
  return { req, res };
}

// In-memory user store for mock testing
const mockDB = new Map();

// Helper to monkey-patch User model queries for isolation
const originalFindOne = User.findOne;
const originalCreate = User.create;
const originalFindById = User.findById;

User.findOne = function (query) {
  return {
    select(fields) {
      return (async () => {
        if (query.email) {
          const user = mockDB.get(query.email.toLowerCase().trim());
          if (!user) return null;
          return {
            ...user,
            matchPassword: async (pwd) => await bcrypt.compare(pwd, user.passwordHash),
          };
        }
        return null;
      })();
    },
    then(resolve, reject) {
      return (async () => {
        if (query.email) {
          const user = mockDB.get(query.email.toLowerCase().trim());
          return user ? { ...user } : null;
        }
        return null;
      })().then(resolve, reject);
    },
  };
};

User.create = async function (data) {
  const cleanEmail = data.email.toLowerCase().trim();
  if (mockDB.has(cleanEmail)) {
    const err = new Error('Duplicate key');
    err.code = 11000;
    throw err;
  }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(data.password, salt);
  const newUser = {
    _id: new mongoose.Types.ObjectId(),
    name: data.name,
    email: cleanEmail,
    role: data.role,
    companyName: data.companyName,
    isActive: true,
    passwordHash,
    createdAt: new Date(),
  };
  mockDB.set(cleanEmail, newUser);
  return {
    ...newUser,
    matchPassword: async (pwd) => await bcrypt.compare(pwd, passwordHash),
  };
};

User.findById = function (id) {
  return {
    select(fields) {
      return (async () => {
        for (const user of mockDB.values()) {
          if (user._id.toString() === id.toString()) {
            return { ...user };
          }
        }
        return null;
      })();
    },
    then(resolve, reject) {
      return (async () => {
        for (const user of mockDB.values()) {
          if (user._id.toString() === id.toString()) {
            return { ...user };
          }
        }
        return null;
      })().then(resolve, reject);
    },
  };
};

async function runTests() {
  console.log('\n======================================================');
  console.log('   CareerConnect Auth Comprehensive Test Suite');
  console.log('======================================================\n');

  // --- 1. STUDENT REGISTRATION TESTS ---
  console.log('--- 1. Student Registration Tests ---');
  {
    const { req, res } = createMockReqRes({
      name: 'John Doe',
      email: 'john.student@example.com',
      password: 'Password@123',
      role: 'student',
    });
    await register(req, res);
    assert(res.statusCode === 201, 'Student registration returns HTTP 201');
    assert(res.data.success === true, 'Response has success: true');
    assert(res.data.user.role === 'student', 'User role is student');
    assert(res.data.user.email === 'john.student@example.com', 'User email matches');
    assert(typeof res.data.token === 'string' && res.data.token.length > 20, 'Returns valid JWT token');
    assert(res.data.user.password === undefined, 'Password is NOT exposed in response');
    assert(res.data.user.passwordHash === undefined, 'Password hash is NOT exposed in response');
  }

  // --- 2. RECRUITER REGISTRATION TESTS ---
  console.log('\n--- 2. Recruiter Registration Tests ---');
  {
    const { req, res } = createMockReqRes({
      name: 'Jane Recruiter',
      email: 'jane.recruiter@techcorp.com',
      password: 'SecurePassword123',
      role: 'recruiter',
      companyName: 'TechCorp Solutions',
    });
    await register(req, res);
    assert(res.statusCode === 201, 'Recruiter registration returns HTTP 201');
    assert(res.data.success === true, 'Response has success: true');
    assert(res.data.user.role === 'recruiter', 'User role is recruiter');
    assert(res.data.user.companyName === 'TechCorp Solutions', 'Company name is saved and returned');
    assert(typeof res.data.token === 'string', 'Returns valid JWT token');
    assert(res.data.user.password === undefined, 'Password is NOT exposed in response');
  }

  // --- 3. RECRUITER MISSING COMPANY NAME VALIDATION ---
  console.log('\n--- 3. Recruiter Company Name Validation ---');
  {
    const { req, res } = createMockReqRes({
      name: 'No Company Recruiter',
      email: 'nocompany@recruiter.com',
      password: 'Password@123',
      role: 'recruiter',
      companyName: '   ',
    });
    await register(req, res);
    assert(res.statusCode === 400, 'Rejects recruiter without company name with HTTP 400');
    assert(res.data.message.includes('Company name is required'), 'Helpful error message returned');
  }

  // --- 4. DUPLICATE EMAIL REGISTRATION REJECTION ---
  console.log('\n--- 4. Duplicate Email Handling ---');
  {
    const { req, res } = createMockReqRes({
      name: 'Duplicate Student',
      email: 'JOHN.STUDENT@example.com', // Casing variation of existing user
      password: 'Password@999',
      role: 'student',
    });
    await register(req, res);
    assert(res.statusCode === 400, 'Rejects duplicate email with HTTP 400');
    assert(res.data.message.toLowerCase().includes('already registered'), 'Returns "Email already registered" message');
  }

  // --- 5. REGISTRATION VALIDATION ERRORS ---
  console.log('\n--- 5. Registration Validation Errors ---');
  {
    // Missing fields
    const { req, res } = createMockReqRes({ name: '', email: '', password: '' });
    await register(req, res);
    assert(res.statusCode === 400, 'Rejects missing fields with HTTP 400');

    // Short name
    const { req: req2, res: res2 } = createMockReqRes({ name: 'A', email: 'valid@example.com', password: 'Password123' });
    await register(req2, res2);
    assert(res2.statusCode === 400, 'Rejects name < 2 chars with HTTP 400');

    // Invalid email format
    const { req: req3, res: res3 } = createMockReqRes({ name: 'Valid Name', email: 'not-an-email', password: 'Password123' });
    await register(req3, res3);
    assert(res3.statusCode === 400, 'Rejects invalid email format with HTTP 400');

    // Short password
    const { req: req4, res: res4 } = createMockReqRes({ name: 'Valid Name', email: 'valid2@example.com', password: '123' });
    await register(req4, res4);
    assert(res4.statusCode === 400, 'Rejects password < 6 chars with HTTP 400');
  }

  // --- 6. ADMIN ROLE SECURITY CHECK ---
  console.log('\n--- 6. Admin Role Escalation Prevention ---');
  {
    const { req, res } = createMockReqRes({
      name: 'Sneaky Hacker',
      email: 'hacker@example.com',
      password: 'Password123',
      role: 'admin', // Attempting to register as admin
    });
    await register(req, res);
    assert(res.statusCode === 201, 'Registration processed');
    assert(res.data.user.role === 'student', 'Admin role attempt clamped to student role');
  }

  // --- 7. STUDENT LOGIN TESTS ---
  console.log('\n--- 7. Student Login Tests ---');
  {
    // Valid login
    const { req, res } = createMockReqRes({
      email: 'john.student@example.com',
      password: 'Password@123',
    });
    await login(req, res);
    assert(res.statusCode === 200, 'Student login succeeds with HTTP 200');
    assert(res.data.success === true, 'Response has success: true');
    assert(res.data.user.role === 'student', 'Returned user role is student');
    assert(typeof res.data.token === 'string', 'Returns JWT token');
    assert(res.data.user.password === undefined, 'Password NOT returned in login response');

    // Case-insensitive / whitespace login
    const { req: req2, res: res2 } = createMockReqRes({
      email: '  John.Student@example.com  ',
      password: 'Password@123',
    });
    await login(req2, res2);
    assert(res2.statusCode === 200, 'Email with spaces/uppercase logs in successfully');

    // Wrong password
    const { req: req3, res: res3 } = createMockReqRes({
      email: 'john.student@example.com',
      password: 'WrongPassword999',
    });
    await login(req3, res3);
    assert(res3.statusCode === 401, 'Rejects wrong password with HTTP 401');
    assert(res3.data.message === 'Invalid email or password', 'Returns clear credential error');

    // Non-existent email
    const { req: req4, res: res4 } = createMockReqRes({
      email: 'doesnotexist@example.com',
      password: 'Password@123',
    });
    await login(req4, res4);
    assert(res4.statusCode === 401, 'Rejects non-existent email with HTTP 401');
  }

  // --- 8. RECRUITER LOGIN TESTS ---
  console.log('\n--- 8. Recruiter Login Tests ---');
  {
    // Valid recruiter login
    const { req, res } = createMockReqRes({
      email: 'jane.recruiter@techcorp.com',
      password: 'SecurePassword123',
    });
    await login(req, res);
    assert(res.statusCode === 200, 'Recruiter login succeeds with HTTP 200');
    assert(res.data.user.role === 'recruiter', 'User role is recruiter');
    assert(res.data.user.companyName === 'TechCorp Solutions', 'Recruiter company name returned');

    // Wrong password
    const { req: req2, res: res2 } = createMockReqRes({
      email: 'jane.recruiter@techcorp.com',
      password: 'WrongPassword',
    });
    await login(req2, res2);
    assert(res2.statusCode === 401, 'Rejects wrong password with HTTP 401');
  }

  // --- 9. DEACTIVATED USER LOGIN CHECK ---
  console.log('\n--- 9. Deactivated Account Login Test ---');
  {
    const deactivatedUser = mockDB.get('john.student@example.com');
    deactivatedUser.isActive = false;
    const { req, res } = createMockReqRes({
      email: 'john.student@example.com',
      password: 'Password@123',
    });
    await login(req, res);
    assert(res.statusCode === 401, 'Deactivated account rejected with HTTP 401');
    assert(res.data.message.includes('deactivated'), 'Informs user account is deactivated');
    deactivatedUser.isActive = true; // reset
  }

  // --- 10. JWT GENERATION AND VERIFICATION ---
  console.log('\n--- 10. JWT Token Verification & Auth Middleware ---');
  {
    const userObj = mockDB.get('john.student@example.com');
    const token = generateToken(userObj._id);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    assert(decoded.id === userObj._id.toString(), 'JWT contains correct user._id in payload');

    // Protect middleware with valid token
    const { req, res } = createMockReqRes({}, { authorization: `Bearer ${token}` });
    let nextCalled = false;
    await protect(req, res, () => { nextCalled = true; });
    assert(nextCalled === true, 'Protect middleware passes with valid Bearer token');
    assert(req.user && req.user.email === 'john.student@example.com', 'Protect middleware attaches user to req');

    // Protect middleware without token
    const { req: req2, res: res2 } = createMockReqRes({}, {});
    let nextCalled2 = false;
    await protect(req2, res2, () => { nextCalled2 = true; });
    assert(nextCalled2 === false && res2.statusCode === 401, 'Protect middleware blocks missing token with 401');

    // Protect middleware with invalid token
    const { req: req3, res: res3 } = createMockReqRes({}, { authorization: 'Bearer invalid_tampered_token_xyz' });
    let nextCalled3 = false;
    await protect(req3, res3, () => { nextCalled3 = true; });
    assert(nextCalled3 === false && res3.statusCode === 401, 'Protect middleware blocks invalid token with 401');
  }

  // --- 11. ROLE-BASED ACCESS CONTROL (AUTHORIZE) ---
  console.log('\n--- 11. Role-Based Authorization Middleware ---');
  {
    const studentUser = { role: 'student' };
    const recruiterUser = { role: 'recruiter' };

    // Student trying to access recruiter route
    const { req, res } = createMockReqRes({}, {}, studentUser);
    let authNext1 = false;
    authorize('recruiter')(req, res, () => { authNext1 = true; });
    assert(authNext1 === false && res.statusCode === 403, 'Student blocked from recruiter route with HTTP 403');

    // Recruiter accessing recruiter route
    const { req: req2, res: res2 } = createMockReqRes({}, {}, recruiterUser);
    let authNext2 = false;
    authorize('recruiter')(req2, res2, () => { authNext2 = true; });
    assert(authNext2 === true, 'Recruiter allowed access to recruiter route');

    // Student accessing student route
    const { req: req3, res: res3 } = createMockReqRes({}, {}, studentUser);
    let authNext3 = false;
    authorize('student')(req3, res3, () => { authNext3 = true; });
    assert(authNext3 === true, 'Student allowed access to student route');
  }

  // Cleanup monkey patches
  User.findOne = originalFindOne;
  User.create = originalCreate;
  User.findById = originalFindById;

  console.log('\n======================================================');
  console.log(`Test Results: ${testsPassed} passed, ${testsFailed} failed`);
  console.log('======================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
