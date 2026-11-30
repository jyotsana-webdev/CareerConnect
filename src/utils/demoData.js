// Realistic Demo Data for CareerConnect
// Used when the database is empty or during offline/development mode.
// Each listing has complete details matching the Mongoose Job model.

export const DEMO_JOBS = [
  {
    _id: 'demo-job-1',
    title: 'Junior Full Stack Developer',
    description: 'We are looking for a passionate Junior Full Stack Developer to join our core engineering team. You will be building responsive web applications using the MERN stack (MongoDB, Express, React, Node.js), writing clean and maintainable code, and collaborating with cross-functional teams including designers and product managers. Great learning environment with mentorship from senior architects.',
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
    deadline: '2026-12-31T23:59:59.000Z',
    createdAt: '2026-11-15T10:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Aditi Sharma',
      companyName: 'NexGen Technologies',
      companyLocation: 'Bengaluru, India',
      industry: 'Software & IT Services',
      companyWebsite: 'https://example.com/nexgen',
      companyDescription: 'NexGen Technologies is an innovative enterprise software company building cloud-native SaaS solutions for global clients.'
    }
  },
  {
    _id: 'demo-job-2',
    title: 'Frontend React Engineer',
    description: 'Join our customer-facing web platform team to build fast, beautiful, and accessible user experiences. You will translate Figma mockups into reusable React components, optimize rendering performance, and integrate state management libraries and backend services.',
    requirements: [
      'Strong proficiency in React.js, HTML5, CSS3/SCSS, and modern JavaScript',
      'Experience with state management (Redux, Zustand, or React Context)',
      'Eye for design and responsive UI development (Bootstrap, Tailwind CSS)',
      'Understanding of web performance optimization and accessibility (WCAG)'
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
    deadline: '2026-12-25T23:59:59.000Z',
    createdAt: '2026-11-16T11:30:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Rohan Gupta',
      companyName: 'CloudWave Digital',
      companyLocation: 'Hyderabad, India',
      industry: 'E-Commerce & Retail Tech',
      companyWebsite: 'https://example.com/cloudwave',
      companyDescription: 'CloudWave Digital empowers digital retailers with omni-channel storefront solutions.'
    }
  },
  {
    _id: 'demo-job-3',
    title: 'Associate Backend Engineer (Node.js/Python)',
    description: 'We are seeking an Associate Backend Engineer to develop robust backend services and microservices. You will work on database schemas, data pipelines, caching strategies, and API security for high-traffic financial systems.',
    requirements: [
      'Degree in Computer Science, IT, MCA, or relevant discipline',
      'Knowledge of Node.js or Python with relational (PostgreSQL/MySQL) or NoSQL (MongoDB) databases',
      'Understanding of JWT authentication, CORS, rate limiting, and REST principles',
      'Familiarity with Docker, Linux environment, and cloud basics'
    ],
    responsibilities: [
      'Design, implement, and maintain scalable REST and GraphQL APIs',
      'Implement data security standards and robust error handling',
      'Optimize database queries and data indexing for low latency',
      'Write comprehensive unit tests and automated integration tests'
    ],
    type: 'job',
    location: 'Pune, Maharashtra',
    isRemote: true,
    salaryMin: 500000,
    salaryMax: 750000,
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Docker', 'JWT'],
    openings: 2,
    deadline: '2026-12-20T23:59:59.000Z',
    createdAt: '2026-11-17T09:15:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Pooja Verma',
      companyName: 'FinSecure Solutions',
      companyLocation: 'Pune, India',
      industry: 'FinTech & Banking Solutions',
      companyWebsite: 'https://example.com/finsecure',
      companyDescription: 'FinSecure Solutions provides modern payment gateways and risk assessment software for banks.'
    }
  },
  {
    _id: 'demo-job-4',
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
    deadline: '2026-12-15T23:59:59.000Z',
    createdAt: '2026-11-18T14:20:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Kavita Nair',
      companyName: 'Apex Capital Analytics',
      companyLocation: 'Mumbai, India',
      industry: 'Financial Advisory & Research',
      companyWebsite: 'https://example.com/apex',
      companyDescription: 'Apex Capital Analytics delivers intelligence and portfolio modeling tools for modern investment firms.'
    }
  },
  {
    _id: 'demo-job-5',
    title: 'UI/UX Product Designer',
    description: 'We are looking for a creative UI/UX Product Designer to design intuitive, aesthetically pleasing user interfaces. You will conduct user research, create wireframes, interactive prototypes, and design systems for web and mobile platforms.',
    requirements: [
      'Strong portfolio demonstrating UI/UX design projects and thinking',
      'Proficiency in Figma, Adobe XD, or Sketch',
      'Knowledge of design tokens, typography, hierarchy, and component systems',
      'Understanding of user testing and usability heuristics'
    ],
    responsibilities: [
      'Design clean user flows, wireframes, high-fidelity mockups, and interactive prototypes',
      'Maintain and expand our core multi-brand Figma design system',
      'Work closely with developers to ensure accurate visual implementation',
      'Conduct user testing sessions and iterate designs based on feedback'
    ],
    type: 'job',
    location: 'Gurugram, Haryana',
    isRemote: true,
    salaryMin: 500000,
    salaryMax: 800000,
    experienceLevel: 'mid',
    category: 'Design',
    skills: ['Figma', 'UI/UX', 'Wireframing', 'Prototyping', 'Design Systems', 'User Research'],
    openings: 1,
    deadline: '2026-12-28T23:59:59.000Z',
    createdAt: '2026-11-18T16:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Sameer Joshi',
      companyName: 'PixelCraft Studio',
      companyLocation: 'Gurugram, India',
      industry: 'Product Design & Creative Agency',
      companyWebsite: 'https://example.com/pixelcraft',
      companyDescription: 'PixelCraft Studio crafts user experiences for top tier mobile and web applications.'
    }
  },
  {
    _id: 'demo-job-6',
    title: 'Associate Cloud DevOps Engineer',
    description: 'Join our cloud infrastructure team to build and automate continuous integration and continuous delivery (CI/CD) pipelines, monitor AWS infrastructure, and maintain containerized workloads.',
    requirements: [
      'B.Tech / MCA with knowledge of Linux administration and networking',
      'Hands-on experience with Docker, Git, and CI/CD tools (GitHub Actions, Jenkins)',
      'Basic knowledge of AWS services (EC2, S3, RDS, CloudWatch)',
      'Scripting knowledge in Bash or Python'
    ],
    responsibilities: [
      'Automate application deployment pipelines using CI/CD tools',
      'Configure and manage cloud environments on AWS',
      'Monitor system health, alerts, uptime, and log aggregation',
      'Assist software engineers in troubleshooting environment issues'
    ],
    type: 'job',
    location: 'Noida, Uttar Pradesh',
    isRemote: false,
    salaryMin: 520000,
    salaryMax: 780000,
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['AWS', 'Docker', 'Linux', 'CI/CD', 'Git', 'Bash Scripting'],
    openings: 2,
    deadline: '2026-12-30T23:59:59.000Z',
    createdAt: '2026-11-19T08:45:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Vikas Mehra',
      companyName: 'InfraScale Systems',
      companyLocation: 'Noida, India',
      industry: 'Cloud Infrastructure & DevOps',
      companyWebsite: 'https://example.com/infrascale',
      companyDescription: 'InfraScale Systems helps modern businesses scale their cloud infrastructure reliably.'
    }
  },
  {
    _id: 'demo-job-7',
    title: 'Digital Marketing Executive',
    description: 'Drive growth and brand engagement across SEO, SEM, content distribution, and social media. Ideal for graduates with great written communication skills and analytical mindset.',
    requirements: [
      'Bachelor’s degree in Marketing, Business, Mass Communication, or related field',
      'Familiarity with Google Analytics, Google Ads, SEO tools, and Meta Ads Manager',
      'Excellent verbal and written English communication skills',
      'Ability to create engaging marketing copy and track campaign performance'
    ],
    responsibilities: [
      'Plan and execute organic SEO and paid performance marketing campaigns',
      'Analyze campaign metrics and optimize conversion funnels',
      'Create content calendars and coordinate with design team for creative assets',
      'Prepare weekly and monthly marketing performance reports'
    ],
    type: 'job',
    location: 'Chennai, Tamil Nadu',
    isRemote: true,
    salaryMin: 360000,
    salaryMax: 540000,
    experienceLevel: 'entry',
    category: 'Marketing',
    skills: ['SEO', 'Google Ads', 'Content Marketing', 'Social Media', 'Analytics', 'Copywriting'],
    openings: 2,
    deadline: '2026-12-22T23:59:59.000Z',
    createdAt: '2026-11-19T12:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Deepa Krishnan',
      companyName: 'BrandPulse Media',
      companyLocation: 'Chennai, India',
      industry: 'Digital Marketing & Growth',
      companyWebsite: 'https://example.com/brandpulse',
      companyDescription: 'BrandPulse Media is a growth-stage marketing consultancy for consumer internet brands.'
    }
  },
  {
    _id: 'demo-job-8',
    title: 'QA Automation Engineer',
    description: 'Ensure rock-solid software quality by developing automated test suites for web applications and REST APIs. Work side-by-side with developers to reproduce bugs, test edge cases, and maintain high test coverage.',
    requirements: [
      'Understanding of software testing lifecycle (STLC) and bug reporting',
      'Experience in automated testing using Selenium, Cypress, or Playwright',
      'Basic programming knowledge in JavaScript or Java',
      'Experience with API testing tools such as Postman'
    ],
    responsibilities: [
      'Write and execute end-to-end automated UI and API test scripts',
      'Log detailed bug reports with reproduction steps and logs',
      'Maintain regression test suites for every deployment release',
      'Collaborate with developers to verify fixes and improve test coverage'
    ],
    type: 'job',
    location: 'Bengaluru, Karnataka',
    isRemote: false,
    salaryMin: 480000,
    salaryMax: 720000,
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['Selenium', 'Cypress', 'JavaScript', 'Postman', 'Manual Testing', 'Jira'],
    openings: 2,
    deadline: '2026-12-24T23:59:59.000Z',
    createdAt: '2026-11-19T15:10:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Aditi Sharma',
      companyName: 'NexGen Technologies',
      companyLocation: 'Bengaluru, India',
      industry: 'Software & IT Services',
      companyWebsite: 'https://example.com/nexgen',
      companyDescription: 'NexGen Technologies is an innovative enterprise software company building cloud-native SaaS solutions.'
    }
  }
];

export const DEMO_INTERNSHIPS = [
  {
    _id: 'demo-intern-1',
    title: 'Full Stack Web Development Intern',
    description: 'Exciting 6-month internship for enthusiastic student developers looking to gain hands-on production experience in the MERN stack. You will contribute to live features, learn enterprise coding practices, and work with seasoned software engineers. High pre-placement offer (PPO) potential for top performers.',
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
    deadline: '2026-12-31T23:59:59.000Z',
    createdAt: '2026-11-16T09:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Arjun Singhania',
      companyName: 'InnoTech Labs',
      companyLocation: 'Bengaluru, India',
      industry: 'Product Incubator & Software',
      companyWebsite: 'https://example.com/innotech',
      companyDescription: 'InnoTech Labs is a fast-paced technology incubator building next-generation digital products.'
    }
  },
  {
    _id: 'demo-intern-2',
    title: 'Machine Learning & Python Intern',
    description: 'Work with our AI Research team on data preprocessing, feature engineering, and evaluating NLP and Computer Vision models. Ideal for students with strong Python programming and mathematical foundation.',
    requirements: [
      'Students pursuing MCA, M.Tech, or B.Tech in CS / AI / Data Science',
      'Solid command over Python, NumPy, Pandas, and Scikit-learn',
      'Familiarity with deep learning frameworks (PyTorch or TensorFlow) is a plus',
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
    deadline: '2026-12-20T23:59:59.000Z',
    createdAt: '2026-11-17T11:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Dr. Ramesh Patel',
      companyName: 'NeuralByte Systems',
      companyLocation: 'Hyderabad, India',
      industry: 'Artificial Intelligence & Analytics',
      companyWebsite: 'https://example.com/neuralbyte',
      companyDescription: 'NeuralByte Systems delivers intelligent predictive analytics for health-tech and logistics.'
    }
  },
  {
    _id: 'demo-intern-3',
    title: 'Flutter Mobile App Developer Intern',
    description: 'Learn cross-platform mobile application development from scratch! You will help build our consumer mobile app targeting both Android and iOS platforms with smooth animations and offline data sync.',
    requirements: [
      'Familiarity with Dart and Flutter framework basics',
      'Knowledge of OOP principles and state management (Provider or Bloc)',
      'Understanding of consuming REST APIs and JSON parsing',
      'Passionate about crafting fluid mobile user interfaces'
    ],
    responsibilities: [
      'Develop cross-platform Flutter screens matching design specifications',
      'Integrate third-party libraries, push notifications, and camera APIs',
      'Debug mobile layout issues on various screen sizes and resolutions',
      'Collaborate with backend developers for seamless data synchronization'
    ],
    type: 'internship',
    location: 'Pune, Maharashtra',
    isRemote: true,
    stipend: '₹15,000 / month',
    duration: '3 Months',
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['Flutter', 'Dart', 'Mobile App', 'REST APIs', 'Git', 'Android/iOS'],
    openings: 3,
    deadline: '2026-12-25T23:59:59.000Z',
    createdAt: '2026-11-17T15:30:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Sneha Kulkarni',
      companyName: 'AppVenture Media',
      companyLocation: 'Pune, India',
      industry: 'Mobile Tech & Consumer Apps',
      companyWebsite: 'https://example.com/appventure',
      companyDescription: 'AppVenture Media builds community-driven mobile applications with millions of downloads.'
    }
  },
  {
    _id: 'demo-intern-4',
    title: 'UI/UX Design Intern',
    description: 'Work with our lead product designer to craft user-friendly interfaces, visual assets, and design systems for web and mobile software. You will participate in user interviews and prototype real product features.',
    requirements: [
      'Proficiency in Figma (components, auto-layout, prototypes)',
      'Good aesthetic sense, typography, and color theory knowledge',
      'A design portfolio or Behance / Dribbble link demonstrating student work',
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
    deadline: '2026-12-18T23:59:59.000Z',
    createdAt: '2026-11-18T10:15:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Sameer Joshi',
      companyName: 'PixelCraft Studio',
      companyLocation: 'Mumbai, India',
      industry: 'Product Design & Creative Agency',
      companyWebsite: 'https://example.com/pixelcraft',
      companyDescription: 'PixelCraft Studio crafts user experiences for top tier mobile and web applications.'
    }
  },
  {
    _id: 'demo-intern-5',
    title: 'Data Science & Analytics Intern',
    description: 'Join our business intelligence division to analyze transaction data, uncover churn trends, and build automated reporting pipelines. Great stepping stone for aspiring data scientists.',
    requirements: [
      'Knowledge of Python or R for statistical data analysis',
      'Strong SQL querying skills (joins, window functions, aggregations)',
      'Familiarity with data visualization libraries (Matplotlib, Seaborn, Plotly)',
      'Strong logical and problem-solving orientation'
    ],
    responsibilities: [
      'Query business databases to extract data for cross-departmental analysis',
      'Perform exploratory data analysis (EDA) to detect outliers and patterns',
      'Create automated reports and dashboards for daily business tracking',
      'Assist senior analysts in statistical hypothesis testing'
    ],
    type: 'internship',
    location: 'Noida, Uttar Pradesh',
    isRemote: false,
    stipend: '₹18,000 / month',
    duration: '6 Months',
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['Python', 'SQL', 'Data Analytics', 'Pandas', 'Excel', 'Data Visualization'],
    openings: 2,
    deadline: '2026-12-28T23:59:59.000Z',
    createdAt: '2026-11-18T13:45:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Vikas Mehra',
      companyName: 'InfraScale Systems',
      companyLocation: 'Noida, India',
      industry: 'Cloud Infrastructure & Analytics',
      companyWebsite: 'https://example.com/infrascale',
      companyDescription: 'InfraScale Systems helps modern businesses scale their cloud infrastructure reliably.'
    }
  },
  {
    _id: 'demo-intern-6',
    title: 'Cloud & DevOps Engineering Intern',
    description: 'Learn modern cloud computing, containerization with Docker, and CI/CD pipelines. You will shadow senior DevOps engineers in automating deployments and monitoring servers.',
    requirements: [
      'B.Tech / MCA students with strong interest in Linux and cloud infrastructure',
      'Understanding of basic Linux shell commands and networking concepts',
      'Familiarity with Git and Docker fundamentals',
      'Curiosity about AWS or Google Cloud architecture'
    ],
    responsibilities: [
      'Help containerize web applications using Dockerfiles and Docker Compose',
      'Learn and assist in setting up GitHub Actions automated CI/CD workflows',
      'Monitor server metrics, log files, and system resource alerts',
      'Write technical documentation for deployment procedures'
    ],
    type: 'internship',
    location: 'Chennai, Tamil Nadu',
    isRemote: true,
    stipend: '₹16,000 / month',
    duration: '3 Months',
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['Linux', 'Docker', 'AWS', 'Git', 'CI/CD', 'Bash'],
    openings: 2,
    deadline: '2026-12-22T23:59:59.000Z',
    createdAt: '2026-11-19T09:20:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Deepa Krishnan',
      companyName: 'BrandPulse Media',
      companyLocation: 'Chennai, India',
      industry: 'Cloud & Digital Systems',
      companyWebsite: 'https://example.com/brandpulse',
      companyDescription: 'BrandPulse Media runs digital operations across multi-cloud environments.'
    }
  },
  {
    _id: 'demo-intern-7',
    title: 'Digital Marketing & Content Intern',
    description: 'Help scale our organic search presence, draft technical and engaging blog posts, manage LinkedIn social media presence, and run email outreach campaigns.',
    requirements: [
      'Excellent written English skills and strong storytelling ability',
      'Interest in social media growth, SEO keywords, and brand marketing',
      'Basic familiarity with Canva or graphic design tools',
      'Proactive attitude and strong time-management skills'
    ],
    responsibilities: [
      'Write informative, SEO-optimized blog articles and student career guides',
      'Create social media posts and visuals for LinkedIn and Instagram',
      'Conduct keyword research and optimize meta tags for web pages',
      'Track impressions, click-through rates, and audience engagement'
    ],
    type: 'internship',
    location: 'Delhi NCR',
    isRemote: true,
    stipend: '₹12,000 / month',
    duration: '2 Months',
    experienceLevel: 'entry',
    category: 'Marketing',
    skills: ['Content Writing', 'SEO', 'Social Media', 'Canva', 'Copywriting'],
    openings: 3,
    deadline: '2026-12-20T23:59:59.000Z',
    createdAt: '2026-11-19T14:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Aditi Sharma',
      companyName: 'NexGen Technologies',
      companyLocation: 'Delhi NCR, India',
      industry: 'Software & IT Services',
      companyWebsite: 'https://example.com/nexgen',
      companyDescription: 'NexGen Technologies is an innovative enterprise software company building cloud-native SaaS solutions.'
    }
  },
  {
    _id: 'demo-intern-8',
    title: 'Cybersecurity Analyst Intern',
    description: 'Learn vulnerability assessment, penetration testing techniques, security auditing, and web application security best practices (OWASP Top 10) in an enterprise setting.',
    requirements: [
      'MCA, B.Tech, or M.Tech students with passion for Information Security',
      'Understanding of TCP/IP, DNS, HTTP/HTTPS, and network protocols',
      'Familiarity with security tools (Wireshark, Burp Suite, Nmap)',
      'Basic understanding of web vulnerabilities (XSS, SQLi, CSRF)'
    ],
    responsibilities: [
      'Assist in vulnerability scanning and security audits of internal testbeds',
      'Analyze network traffic logs and investigate simulated security alerts',
      'Document security assessment findings and remediation guidance',
      'Stay updated with recent CVEs and emerging cyber threat vectors'
    ],
    type: 'internship',
    location: 'Bengaluru, Karnataka',
    isRemote: false,
    stipend: '₹22,000 / month',
    duration: '6 Months',
    experienceLevel: 'entry',
    category: 'Technology',
    skills: ['Cybersecurity', 'Networking', 'Burp Suite', 'Linux', 'OWASP Top 10', 'Python'],
    openings: 1,
    deadline: '2026-12-30T23:59:59.000Z',
    createdAt: '2026-11-20T10:00:00.000Z',
    isDemo: true,
    recruiter: {
      name: 'Pooja Verma',
      companyName: 'FinSecure Solutions',
      companyLocation: 'Bengaluru, India',
      industry: 'FinTech & Cybersecurity',
      companyWebsite: 'https://example.com/finsecure',
      companyDescription: 'FinSecure Solutions provides modern payment gateways and security infrastructure.'
    }
  }
];
