require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI is not defined in backend/.env');
      process.exit(1);
    }
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  console.log('🌱 Starting CareerConnect demo data seeding...');

  // 1. Create or find demo recruiters
  let recruiter1 = await User.findOne({ email: 'recruiter1@nexgen.com' });
  if (!recruiter1) {
    recruiter1 = await User.create({
      name: 'Aditi Sharma',
      email: 'recruiter1@nexgen.com',
      password: 'Password@123',
      role: 'recruiter',
      companyName: 'NexGen Technologies',
      companyLocation: 'Bengaluru, Karnataka',
      industry: 'Software & IT Services',
      companyWebsite: 'https://nexgen-tech.example.com',
      companyDescription: 'NexGen Technologies is an innovative enterprise software company building cloud-native SaaS solutions for global clients.'
    });
    console.log('✅ Created Recruiter 1: Aditi Sharma (NexGen Technologies)');
  }

  let recruiter2 = await User.findOne({ email: 'recruiter2@cloudwave.com' });
  if (!recruiter2) {
    recruiter2 = await User.create({
      name: 'Rohan Gupta',
      email: 'recruiter2@cloudwave.com',
      password: 'Password@123',
      role: 'recruiter',
      companyName: 'CloudWave Digital',
      companyLocation: 'Hyderabad, Telangana',
      industry: 'E-Commerce & Retail Tech',
      companyWebsite: 'https://cloudwave.example.com',
      companyDescription: 'CloudWave Digital empowers digital retailers with scalable omni-channel storefront solutions.'
    });
    console.log('✅ Created Recruiter 2: Rohan Gupta (CloudWave Digital)');
  }

  // 2. Demo Jobs
  const jobsToCreate = [
    {
      title: 'Junior Full Stack Developer',
      description: 'We are looking for a passionate Junior Full Stack Developer to join our core engineering team. You will be building responsive web applications using the MERN stack (MongoDB, Express, React, Node.js), writing clean code, and collaborating with cross-functional teams.',
      requirements: [
        "Bachelor's / Master's degree in Computer Science, MCA, or related field (2023-2025 batch)",
        'Solid understanding of JavaScript (ES6+), React.js, and Node.js',
        'Familiarity with RESTful APIs, Git version control, and MongoDB',
        'Good problem-solving abilities and communication skills'
      ],
      responsibilities: [
        'Develop dynamic user interfaces using React and modern CSS frameworks',
        'Build secure, RESTful backend APIs with Express.js and Node.js',
        'Participate in code reviews, daily standups, and sprint planning',
        'Optimize web applications for maximum speed and cross-browser scalability'
      ],
      type: 'job',
      location: 'Bengaluru, Karnataka',
      isRemote: true,
      salaryMin: 450000,
      salaryMax: 700000,
      experienceLevel: 'entry',
      category: 'Technology',
      skills: ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'JavaScript', 'Git'],
      openings: 3,
      recruiter: recruiter1._id,
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
    },
    {
      title: 'Frontend React Engineer',
      description: 'Join our customer-facing web platform team to build fast, beautiful, and accessible user experiences. You will translate Figma mockups into reusable React components, optimize rendering performance, and integrate state management libraries and backend services.',
      requirements: [
        'Strong proficiency in React.js, HTML5, CSS3/SCSS, and modern JavaScript',
        'Experience with state management (Redux, Zustand, or React Context)',
        'Eye for design and responsive UI development (Bootstrap, Tailwind CSS)',
        'Understanding of web performance optimization and accessibility'
      ],
      responsibilities: [
        'Develop pixel-perfect, mobile-first responsive web pages',
        'Integrate frontend components with RESTful backend microservices',
        'Write reusable, testable React components and unit tests',
        'Work with product designers to prototype new product features'
      ],
      type: 'job',
      location: 'Hyderabad, Telangana',
      isRemote: false,
      salaryMin: 550000,
      salaryMax: 850000,
      experienceLevel: 'entry',
      category: 'Technology',
      skills: ['React', 'JavaScript', 'Bootstrap', 'HTML5', 'CSS3', 'REST APIs'],
      openings: 2,
      recruiter: recruiter2._id,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
    {
      title: 'Data Analyst',
      description: 'As a Data Analyst, you will transform raw business data into actionable strategic insights. You will create automated BI dashboards, write complex SQL queries, and present data-backed recommendations to management.',
      requirements: [
        'Proficiency in SQL, Python/R, and Excel (advanced formulas & pivot tables)',
        'Experience with visualization tools like Power BI, Tableau, or Metabase',
        'Good mathematical understanding and statistical reasoning skills',
        'Strong storytelling and analytical presentation abilities'
      ],
      responsibilities: [
        'Extract and analyze large datasets from multiple business databases',
        'Build and maintain executive KPI reporting dashboards',
        'Identify anomalies, trends, and growth patterns across product funnels',
        'Collaborate with business leaders to define success metrics'
      ],
      type: 'job',
      location: 'Mumbai, Maharashtra',
      isRemote: false,
      salaryMin: 400000,
      salaryMax: 650000,
      experienceLevel: 'entry',
      category: 'Finance',
      skills: ['SQL', 'Python', 'Power BI', 'Excel', 'Data Visualization', 'Statistics'],
      openings: 1,
      recruiter: recruiter1._id,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000)
    }
  ];

  // 3. Demo Internships
  const internshipsToCreate = [
    {
      title: 'Full Stack Web Development Intern',
      description: 'Exciting 6-month internship for enthusiastic student developers looking to gain hands-on production experience in the MERN stack. You will contribute to live features, learn enterprise coding practices, and work with seasoned software engineers.',
      requirements: [
        'Final year or pre-final year MCA, B.Tech, or BCA students',
        'Good understanding of JavaScript, React basics, and HTML/CSS',
        'Eagerness to learn Node.js, Express, and MongoDB backend development',
        'Ability to commit 40 hours/week for 6 months'
      ],
      responsibilities: [
        'Build reusable frontend UI components under senior developer guidance',
        'Create and test REST API endpoints using Express.js',
        'Fix UI bugs, test cross-browser compatibility, and participate in code reviews',
        'Document newly created components and API endpoints'
      ],
      type: 'internship',
      location: 'Bengaluru, Karnataka',
      isRemote: true,
      stipend: '₹20,000 / month',
      duration: '6 Months',
      experienceLevel: 'entry',
      category: 'Technology',
      skills: ['React.js', 'Node.js', 'JavaScript', 'HTML5', 'CSS3', 'Git'],
      openings: 4,
      recruiter: recruiter1._id,
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
    },
    {
      title: 'Machine Learning & Python Intern',
      description: 'Work with our AI team on data preprocessing, feature engineering, and evaluating NLP and Computer Vision models. Ideal for students with strong Python programming and mathematical foundation.',
      requirements: [
        'Students pursuing MCA, M.Tech, or B.Tech in CS / AI / Data Science',
        'Solid command over Python, NumPy, Pandas, and Scikit-learn',
        'Familiarity with deep learning frameworks is a plus',
        'Basic knowledge of Git and Jupyter notebooks'
      ],
      responsibilities: [
        'Clean, label, and preprocess large real-world text and image datasets',
        'Train and benchmark machine learning models against standard metrics',
        'Assist in deploying inference endpoints using FastAPI / Flask',
        'Write reports summarizing experimental findings and model accuracies'
      ],
      type: 'internship',
      location: 'Hyderabad, Telangana',
      isRemote: false,
      stipend: '₹25,000 / month',
      duration: '3 Months',
      experienceLevel: 'entry',
      category: 'Technology',
      skills: ['Python', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-Learn', 'FastAPI'],
      openings: 2,
      recruiter: recruiter2._id,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
    {
      title: 'UI/UX Design Intern',
      description: 'Work with our lead product designer to craft user-friendly interfaces, visual assets, and design systems for web and mobile software. You will participate in user interviews and prototype real product features.',
      requirements: [
        'Proficiency in Figma (components, auto-layout, prototypes)',
        'Good aesthetic sense, typography, and color theory knowledge',
        'A design portfolio demonstrating student work',
        'Openness to receive creative feedback and iterate quickly'
      ],
      responsibilities: [
        'Create high-fidelity wireframes and interactive clickable prototypes',
        'Produce icons, illustrations, and digital design collateral',
        'Conduct usability tests with target users and compile user insights',
        'Hand off organized design specifications and assets to developers'
      ],
      type: 'internship',
      location: 'Mumbai, Maharashtra',
      isRemote: true,
      stipend: '₹18,000 / month',
      duration: '2 Months',
      experienceLevel: 'entry',
      category: 'Design',
      skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'Illustration'],
      openings: 2,
      recruiter: recruiter1._id,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000)
    }
  ];

  for (const job of jobsToCreate) {
    const existing = await Job.findOne({ title: job.title, recruiter: job.recruiter });
    if (!existing) {
      await Job.create(job);
      console.log(`✅ Created Job: ${job.title}`);
    }
  }

  for (const intern of internshipsToCreate) {
    const existing = await Job.findOne({ title: intern.title, recruiter: intern.recruiter });
    if (!existing) {
      await Job.create(intern);
      console.log(`✅ Created Internship: ${intern.title}`);
    }
  }

  console.log('🎉 Demo data seeding complete! Jobs and internships are ready in MongoDB.');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seed data error:', err);
  process.exit(1);
});
