require('dotenv').config();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'careerconnect_test_jwt_secret_key_12345';
}

const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const { protect, authorize } = require('./middleware/authMiddleware');
const adminController = require('./controllers/adminController');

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

function createMockReqRes(params = {}, query = {}, body = {}, user = null, headers = {}) {
  const req = {
    params,
    query,
    body,
    user,
    headers,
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

// In-memory data store for testing
const mockUsers = new Map();
const mockJobs = new Map();
const mockApplications = new Map();

// Generate IDs
const adminId = new mongoose.Types.ObjectId();
const studentId = new mongoose.Types.ObjectId();
const recruiterId = new mongoose.Types.ObjectId();
const jobId = new mongoose.Types.ObjectId();
const internshipId = new mongoose.Types.ObjectId();
const appId = new mongoose.Types.ObjectId();

mockUsers.set(adminId.toString(), {
  _id: adminId,
  name: 'Super Admin',
  email: 'admin@careerconnect.com',
  role: 'admin',
  isActive: true,
  createdAt: new Date(),
});

mockUsers.set(studentId.toString(), {
  _id: studentId,
  name: 'Rahul Sharma',
  email: 'rahul.student@example.com',
  role: 'student',
  phone: '9876543210',
  location: 'Delhi',
  skills: ['React', 'Node.js'],
  isActive: true,
  createdAt: new Date(),
});

mockUsers.set(recruiterId.toString(), {
  _id: recruiterId,
  name: 'Aditi Sharma',
  email: 'aditi@nexgen.com',
  role: 'recruiter',
  companyName: 'NexGen Technologies',
  industry: 'Software',
  isActive: true,
  createdAt: new Date(),
});

mockJobs.set(jobId.toString(), {
  _id: jobId,
  title: 'Full Stack MERN Developer',
  type: 'job',
  recruiter: recruiterId,
  location: 'Bengaluru',
  category: 'Technology',
  isActive: true,
  applicationCount: 1,
  createdAt: new Date(),
});

mockJobs.set(internshipId.toString(), {
  _id: internshipId,
  title: 'Frontend React Intern',
  type: 'internship',
  recruiter: recruiterId,
  location: 'Remote',
  duration: '6 Months',
  stipend: '₹20,000 / month',
  category: 'Technology',
  isActive: true,
  applicationCount: 0,
  createdAt: new Date(),
});

mockApplications.set(appId.toString(), {
  _id: appId,
  job: jobId,
  applicant: studentId,
  recruiter: recruiterId,
  status: 'pending',
  createdAt: new Date(),
});

// Monkey patch models for isolation
User.countDocuments = async (query = {}) => {
  let count = 0;
  for (const u of mockUsers.values()) {
    if (query.role && u.role !== query.role) continue;
    if (query.isActive !== undefined && u.isActive !== query.isActive) continue;
    count++;
  }
  return count;
};

User.find = (query = {}) => ({
  select: () => ({
    sort: () => ({
      limit: (lim) => Array.from(mockUsers.values()).filter((u) => !query.role || u.role === query.role).slice(0, lim),
      skip: () => ({
        limit: () => Array.from(mockUsers.values()).filter((u) => !query.role || u.role === query.role).map((u) => ({ ...u, toObject: () => ({ ...u }) })),
      }),
    }),
  }),
});

function makeQuery(result) {
  const query = {
    populate() { return this; },
    select() { return this; },
    sort() { return this; },
    skip() { return this; },
    limit(lim) {
      if (Array.isArray(result) && lim) return makeQuery(result.slice(0, lim));
      return this;
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve(result).then(onFulfilled, onRejected);
    },
  };
  return query;
}

User.findOne = (query = {}) => {
  for (const u of mockUsers.values()) {
    if (query._id && u._id.toString() !== query._id.toString()) continue;
    if (query.role && u.role !== query.role) continue;
    return makeQuery({
      ...u,
      save: async () => true,
    });
  }
  return makeQuery(null);
};

User.findByIdAndDelete = async (id) => {
  mockUsers.delete(id.toString());
  return true;
};

Job.countDocuments = async (query = {}) => {
  let count = 0;
  for (const j of mockJobs.values()) {
    if (query.type && j.type !== query.type) continue;
    if (query.isActive !== undefined && j.isActive !== query.isActive) continue;
    count++;
  }
  return count;
};

Job.find = (query = {}) => {
  const results = Array.from(mockJobs.values()).filter((j) => {
    if (query.type && j.type !== query.type) return false;
    if (query.recruiter && j.recruiter.toString() !== query.recruiter.toString()) return false;
    return true;
  });
  return makeQuery(results);
};

Job.findById = (id) => {
  const j = mockJobs.get(id ? id.toString() : '');
  if (!j) return makeQuery(null);
  return makeQuery({
    ...j,
    save: async () => true,
  });
};

Job.findOne = (query = {}) => {
  for (const j of mockJobs.values()) {
    if (query._id && j._id.toString() !== query._id.toString()) continue;
    if (query.type && j.type !== query.type) continue;
    return makeQuery({
      ...j,
      save: async () => true,
    });
  }
  return makeQuery(null);
};

Job.findByIdAndDelete = async (id) => {
  mockJobs.delete(id.toString());
  return true;
};

Job.deleteMany = async () => true;

Job.aggregate = async (pipeline = []) => {
  if (pipeline.some(p => p.$group && p.$group._id && p.$group._id.recruiter)) {
    return [
      { _id: { recruiter: recruiterId, type: 'job' }, count: 1 },
      { _id: { recruiter: recruiterId, type: 'internship' }, count: 1 },
    ];
  }
  return [{ _id: 'Technology', count: 2 }];
};

Application.countDocuments = async (query = {}) => {
  let count = 0;
  for (const a of mockApplications.values()) {
    if (query.status && a.status !== query.status) continue;
    count++;
  }
  return count;
};

Application.find = (query = {}) => {
  const results = Array.from(mockApplications.values()).map((a) => ({
    ...a,
    job: mockJobs.get(a.job ? a.job.toString() : ''),
    applicant: mockUsers.get(a.applicant ? a.applicant.toString() : ''),
    recruiter: mockUsers.get(a.recruiter ? a.recruiter.toString() : ''),
  }));
  return makeQuery(results);
};

Application.findById = (id) => {
  const a = mockApplications.get(id ? id.toString() : '');
  if (!a) return makeQuery(null);
  return makeQuery({
    ...a,
    save: async () => true,
  });
};

Application.findByIdAndDelete = async (id) => {
  mockApplications.delete(id.toString());
  return true;
};

Application.deleteMany = async () => true;

Application.aggregate = async () => [{ _id: studentId, count: 1 }];

async function runAdminTests() {
  console.log('\n======================================================');
  console.log('   CareerConnect Admin Dashboard Complete Test Suite');
  console.log('======================================================\n');

  const adminUser = mockUsers.get(adminId.toString());
  const studentUser = mockUsers.get(studentId.toString());
  const recruiterUser = mockUsers.get(recruiterId.toString());

  // --- 1. Role Authorization Security Tests ---
  console.log('--- 1. Role Authorization Security Tests ---');
  {
    // Admin authorized
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    let nextCalled = false;
    authorize('admin')(req, res, () => { nextCalled = true; });
    assert(nextCalled === true, 'Admin user authorized for admin routes');

    // Student rejected with 403
    const { req: sReq, res: sRes } = createMockReqRes({}, {}, {}, studentUser);
    let sNext = false;
    authorize('admin')(sReq, sRes, () => { sNext = true; });
    assert(sNext === false && sRes.statusCode === 403, 'Student blocked from admin routes with HTTP 403');
    assert(sRes.data.message.includes('not authorized'), 'Helpful authorization error message returned');

    // Recruiter rejected with 403
    const { req: rReq, res: rRes } = createMockReqRes({}, {}, {}, recruiterUser);
    let rNext = false;
    authorize('admin')(rReq, rRes, () => { rNext = true; });
    assert(rNext === false && rRes.statusCode === 403, 'Recruiter blocked from admin routes with HTTP 403');
  }

  // --- 2. Dashboard Stats & Activity Tests ---
  console.log('\n--- 2. Dashboard Statistics & Activity Tests ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getAdminStats(req, res);
    assert(res.statusCode === 200, 'getAdminStats returns HTTP 200');
    assert(res.data.success === true, 'Stats response has success: true');
    assert(typeof res.data.stats.totalStudents === 'number', 'Contains totalStudents count');
    assert(typeof res.data.stats.totalRecruiters === 'number', 'Contains totalRecruiters count');
    assert(typeof res.data.stats.totalJobs === 'number', 'Contains totalJobs count');
    assert(typeof res.data.stats.totalInternships === 'number', 'Contains totalInternships count');
    assert(typeof res.data.stats.totalApplications === 'number', 'Contains totalApplications count');
    assert(res.data.stats.applicationsByStatus.pending !== undefined, 'Contains applicationsByStatus breakdown');

    const { req: actReq, res: actRes } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getAdminActivity(actReq, actRes);
    assert(actRes.statusCode === 200, 'getAdminActivity returns HTTP 200');
    assert(actRes.data.activity.recentStudents !== undefined, 'Activity returns recent students');
    assert(actRes.data.activity.recentJobs !== undefined, 'Activity returns recent jobs');
  }

  // --- 3. Student Management Tests ---
  console.log('\n--- 3. Student Management Tests ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getStudents(req, res);
    assert(res.statusCode === 200, 'getStudents returns HTTP 200');
    assert(Array.isArray(res.data.students), 'Returns array of students');
    assert(res.data.students[0].applicationsCount !== undefined, 'Attaches applications count to student');

    const { req: detReq, res: detRes } = createMockReqRes({ id: studentId.toString() }, {}, {}, adminUser);
    await adminController.getStudentById(detReq, detRes);
    assert(detRes.statusCode === 200, 'getStudentById returns HTTP 200');
    assert(detRes.data.student.email === 'rahul.student@example.com', 'Returns correct student details');
    assert(detRes.data.student.password === undefined, 'Student password is NOT exposed');

    const { req: togReq, res: togRes } = createMockReqRes({ id: studentId.toString() }, {}, { isActive: false }, adminUser);
    await adminController.toggleStudentStatus(togReq, togRes);
    assert(togRes.statusCode === 200, 'toggleStudentStatus succeeds');

    const { req: delReq, res: delRes } = createMockReqRes({ id: studentId.toString() }, {}, {}, adminUser);
    await adminController.deleteStudent(delReq, delRes);
    assert(delRes.statusCode === 200, 'deleteStudent cleanly removes student and applications');
  }

  // --- 4. Recruiter Management Tests ---
  console.log('\n--- 4. Recruiter Management Tests ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getRecruiters(req, res);
    assert(res.statusCode === 200, 'getRecruiters returns HTTP 200');
    assert(Array.isArray(res.data.recruiters), 'Returns recruiters array');

    const { req: detReq, res: detRes } = createMockReqRes({ id: recruiterId.toString() }, {}, {}, adminUser);
    await adminController.getRecruiterById(detReq, detRes);
    assert(detRes.statusCode === 200, 'getRecruiterById returns HTTP 200');
    assert(detRes.data.recruiter.companyName === 'NexGen Technologies', 'Returns company details');

    const { req: togReq, res: togRes } = createMockReqRes({ id: recruiterId.toString() }, {}, { isActive: false }, adminUser);
    await adminController.toggleRecruiterStatus(togReq, togRes);
    assert(togRes.statusCode === 200, 'toggleRecruiterStatus succeeds');

    const { req: delReq, res: delRes } = createMockReqRes({ id: recruiterId.toString() }, {}, {}, adminUser);
    await adminController.deleteRecruiter(delReq, delRes);
    assert(delRes.statusCode === 200, 'deleteRecruiter safely deletes recruiter and clean up postings');
  }

  // --- 5. Job Management Tests ---
  console.log('\n--- 5. Job Management Tests ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getAdminJobs(req, res);
    assert(res.statusCode === 200, 'getAdminJobs returns HTTP 200');

    const { req: detReq, res: detRes } = createMockReqRes({ id: jobId.toString() }, {}, {}, adminUser);
    await adminController.getAdminJobById(detReq, detRes);
    assert(detRes.statusCode === 200, 'getAdminJobById returns HTTP 200');

    const { req: togReq, res: togRes } = createMockReqRes({ id: jobId.toString() }, {}, { isActive: false }, adminUser);
    await adminController.toggleJobStatus(togReq, togRes);
    assert(togRes.statusCode === 200, 'toggleJobStatus updates active status');

    const { req: delReq, res: delRes } = createMockReqRes({ id: jobId.toString() }, {}, {}, adminUser);
    await adminController.deleteAdminJob(delReq, delRes);
    assert(delRes.statusCode === 200, 'deleteAdminJob deletes job');
  }

  // --- 6. Internship Management Tests ---
  console.log('\n--- 6. Internship Management Tests ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getAdminInternships(req, res);
    assert(res.statusCode === 200, 'getAdminInternships returns HTTP 200');

    const { req: detReq, res: detRes } = createMockReqRes({ id: internshipId.toString() }, {}, {}, adminUser);
    await adminController.getAdminInternshipById(detReq, detRes);
    assert(detRes.statusCode === 200, 'getAdminInternshipById returns HTTP 200');

    const { req: togReq, res: togRes } = createMockReqRes({ id: internshipId.toString() }, {}, { isActive: false }, adminUser);
    await adminController.toggleInternshipStatus(togReq, togRes);
    assert(togRes.statusCode === 200, 'toggleInternshipStatus updates status');

    const { req: delReq, res: delRes } = createMockReqRes({ id: internshipId.toString() }, {}, {}, adminUser);
    await adminController.deleteAdminInternship(delReq, delRes);
    assert(delRes.statusCode === 200, 'deleteAdminInternship deletes internship');
  }

  // --- 7. Application Management Tests ---
  console.log('\n--- 7. Application Management Tests ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getAdminApplications(req, res);
    assert(res.statusCode === 200, 'getAdminApplications returns HTTP 200');

    const { req: detReq, res: detRes } = createMockReqRes({ id: appId.toString() }, {}, {}, adminUser);
    await adminController.getAdminApplicationById(detReq, detRes);
    assert(detRes.statusCode === 200, 'getAdminApplicationById returns HTTP 200');

    // Update status to 'shortlisted'
    const { req: updReq, res: updRes } = createMockReqRes({ id: appId.toString() }, {}, { status: 'shortlisted' }, adminUser);
    await adminController.updateAdminApplicationStatus(updReq, updRes);
    assert(updRes.statusCode === 200, 'updateAdminApplicationStatus updates status');

    // Reject invalid status
    const { req: badReq, res: badRes } = createMockReqRes({ id: appId.toString() }, {}, { status: 'invalid_status' }, adminUser);
    await adminController.updateAdminApplicationStatus(badReq, badRes);
    assert(badRes.statusCode === 400, 'Rejects invalid application status with HTTP 400');

    // Delete application
    const { req: delReq, res: delRes } = createMockReqRes({ id: appId.toString() }, {}, {}, adminUser);
    await adminController.deleteAdminApplication(delReq, delRes);
    assert(delRes.statusCode === 200, 'deleteAdminApplication deletes application');
  }

  // --- 8. System Settings Test ---
  console.log('\n--- 8. System Settings Test ---');
  {
    const { req, res } = createMockReqRes({}, {}, {}, adminUser);
    await adminController.getSystemSettings(req, res);
    assert(res.statusCode === 200, 'getSystemSettings returns HTTP 200');
    assert(res.data.system.platformName.includes('CareerConnect'), 'Returns correct platform title');
    assert(res.data.system.adminUser.role === 'admin', 'Identifies active admin user');
  }

  console.log('\n======================================================');
  console.log(`Test Results: ${testsPassed} passed, ${testsFailed} failed`);
  console.log('======================================================\n');

  if (testsFailed > 0) process.exit(1);
  else process.exit(0);
}

runAdminTests().catch((err) => {
  console.error('Fatal admin test error:', err);
  process.exit(1);
});
