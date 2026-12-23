export type StopId =
  | 'home'
  | 'about'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'contact';

export interface StopMeta {
  index: number;
  id: StopId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  position: [number, number, number];
}

export interface EducationItem {
  degree: string;
  institution: string;
  duration: string;
  score: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  duration: string;
  location: string;
  description: string;
  stack: string[];
}

export interface ProjectItem {
  name: string;
  desc: string;
  stack: string[];
  highlight?: string;
  link?: string;
}

export interface LeadershipItem {
  role: string;
  org: string;
  duration: string;
  desc: string;
}

export interface DispatchItem {
  title: string;
  date: string;
  link: string;
}

const ORBIT_RADIUS = 10.5;
const ORBIT_HEIGHTS = [0.6, -0.5, 1.1, -0.2, 0.9, -0.7, 0.4];

function orbitalPos(index: number, total: number): [number, number, number] {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return [
    Number((Math.cos(angle) * ORBIT_RADIUS).toFixed(3)),
    ORBIT_HEIGHTS[index] ?? 0,
    Number((Math.sin(angle) * ORBIT_RADIUS).toFixed(3)),
  ];
}

export const STOPS: StopMeta[] = [
  {
    index: 0,
    id: 'home',
    code: 'ORBITAL 0',
    label: 'Home Station',
    shortLabel: 'Home',
    subtitle: 'Observatory Core & Overview',
    position: orbitalPos(0, 7),
  },
  {
    index: 1,
    id: 'about',
    code: 'ORBITAL 1',
    label: 'About Me',
    shortLabel: 'About',
    subtitle: 'Background, Ethos & Dispatches',
    position: orbitalPos(1, 7),
  },
  {
    index: 2,
    id: 'education',
    code: 'ORBITAL 2',
    label: 'Education',
    shortLabel: 'Education',
    subtitle: 'Academic Foundations',
    position: orbitalPos(2, 7),
  },
  {
    index: 3,
    id: 'experience',
    code: 'ORBITAL 3',
    label: 'Experience',
    shortLabel: 'Experience',
    subtitle: 'Engineering Internships',
    position: orbitalPos(3, 7),
  },
  {
    index: 4,
    id: 'projects',
    code: 'ORBITAL 4',
    label: 'Projects',
    shortLabel: 'Projects',
    subtitle: 'Flagship Builds & Systems',
    position: orbitalPos(4, 7),
  },
  {
    index: 5,
    id: 'skills',
    code: 'ORBITAL 5',
    label: 'Skills & Leadership',
    shortLabel: 'Skills',
    subtitle: 'Stack, Certifications & Roles',
    position: orbitalPos(5, 7),
  },
  {
    index: 6,
    id: 'contact',
    code: 'ORBITAL 6',
    label: 'Contact',
    shortLabel: 'Contact',
    subtitle: 'Open Channels & Coordinates',
    position: orbitalPos(6, 7),
  },
];

export const PORTFOLIO = {
  name: 'Dhruva Pandya',
  title: 'Full Stack Developer',
  roleLine: 'B.Tech Computer Engineering Student · Full Stack Developer · Technical Leader',
  location: 'Vallabh Vidyanagar, India',
  photo: '/Dhruva.jpg',
  resume: '/Dhruva_Resume_Updated.pdf',
  tagline:
    'Analytical Computer Engineering student & full-stack developer architecting high-concurrency platforms and secure web applications.',
  summary:
    "Passionate about building impactful web experiences with React, Node.js, and modern cloud infrastructure—solving real-world problems through clean architecture and collaboration.",
  whoIAm:
    'An analytical Computer Engineering student and collaborative technical leader. Experienced in architecting high-concurrency platforms, scaling secure full-stack applications for 1,500+ users, and facilitating cross-functional team communication to achieve project goals.',
  quote: '“Strive not to be a success, but rather to be of value.” — Albert Einstein',
  status: 'Training & Placement Coordinator, BVM',
  metrics: [
    { value: '1,500+', label: 'Concurrent Users' },
    { value: '55,000+', label: 'Requests Served' },
    { value: '8.75', label: 'B.Tech CPI' },
    { value: '8', label: 'Shipped Projects' },
  ],
  contact: {
    email: 'pandyadhruva09@gmail.com',
    linkedin: 'https://linkedin.com/in/pandyadhruva',
    linkedinLabel: 'linkedin.com/in/pandyadhruva',
    github: 'https://github.com/dhruva2609',
    githubLabel: 'github.com/dhruva2609',
    leetcode: 'https://leetcode.com/u/dhruva26',
    leetcodeLabel: 'leetcode.com/u/dhruva26',
  },
  education: [
    {
      degree: 'B.Tech Computer Engineering',
      institution: 'Birla Vishvakarma Mahavidyalaya',
      duration: '2023–Present',
      score: 'CPI: 8.75',
    },
    {
      degree: 'Higher Secondary Certificate',
      institution: 'RPTP School of Science',
      duration: '2022–2023',
      score: '90%',
    },
    {
      degree: 'Secondary School Certificate',
      institution: 'Kasturba Kanya Vidyalaya',
      duration: '2020–2021',
      score: '96.16%',
    },
  ] as EducationItem[],
  experience: [
    {
      company: 'Invisible Fiction',
      role: 'Machine Learning Intern',
      duration: 'May 2026–July 2026',
      location: 'Vallabh Vidyanagar',
      description:
        'Architected multi-camera BoT-SORT CCTV tracking with global Re-ID & zone logic; built PyQt6 + SQLite dashboard with age/gender prediction and movement heatmaps.',
      stack: ['Python', 'OpenCV', 'PyQt6', 'BoT-SORT', 'SQLite', 'Caffe Models'],
    },
    {
      company: 'Tech Elecon Pvt. Ltd.',
      role: 'React JS Intern',
      duration: 'May 2025–July 2025',
      location: 'Vallabh Vidyanagar',
      description:
        'Built dynamic portfolio with React & Tailwind CSS; engineered JWT-authenticated book reader with third-party API integration.',
      stack: ['React.js', 'Tailwind CSS', 'JWT', 'REST APIs'],
    },
  ] as ExperienceItem[],
  projects: [
    {
      name: "Udaan'26 Official Website",
      desc: 'Full-stack event platform for 1,500+ concurrent users with AES-256-GCM encrypted QR attendance, live analytics, and atomic RedCarpet voting.',
      stack: ['React.js', 'Node.js', 'Express', 'MongoDB', 'Railway', 'Cloudinary'],
      highlight: '1,500+ concurrent users',
      link: 'https://bvmtechfest.up.railway.app/',
    },
    {
      name: "KnowHow'26 Official Website",
      desc: 'Event registration platform serving 1,050+ users and 55,000+ requests with automated workflows and real-time analytics.',
      stack: ['React.js', 'Node.js', 'Express', 'MongoDB', 'Vercel', 'Cloudinary'],
      highlight: '55,000+ requests served',
      link: 'https://knowhow2k26.vercel.app/',
    },
    {
      name: 'Bhargavi Portfolio',
      desc: 'Editorial writing archive featuring a 3D interactive book reader (Three.js), live typewriter micro-narrative feed, and creator studio dashboard.',
      stack: ['React.js', 'Node.js', 'Express', 'MongoDB', 'Three.js', 'Framer Motion'],
      highlight: '3D Interactive Archive',
      link: 'https://bhargavi-portfolio-nine.vercel.app',
    },
    {
      name: 'Manga Reader',
      desc: 'Production web reader using MangaDex API and a custom proxy to resolve image loading and regional restrictions, with continuous scroll, lighting filters, and state sync.',
      stack: ['React.js', 'Node.js', 'Express', 'Tailwind CSS', 'Vercel'],
      highlight: 'Custom CDN proxy',
      link: 'https://manga-reader-roan.vercel.app/',
    },
    {
      name: 'Rent A Thing',
      desc: 'Flutter mobile app for renting/lending items with authentication and real-time Firestore syncing.',
      stack: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore'],
      highlight: 'Real-time mobile app',
    },
    {
      name: 'Student Stress Predictor',
      desc: 'Full-stack ML application predicting student stress levels from academic pressure and lifestyle habits with a custom Vercel inference API using joblib.',
      stack: ['Python', 'Random Forest', 'React.js', 'Vite', 'Tailwind CSS'],
      highlight: 'Live ML inference API',
      link: 'https://stress-app-omega.vercel.app/',
    },
    {
      name: 'FreelanceHub',
      desc: 'Freelancing platform connecting clients and freelancers with real-time chat, project bidding, and role-based access.',
      stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'],
      link: 'https://github.com/dhruva2609/FreelanceHub',
    },
    {
      name: 'Sahil Foods',
      desc: 'Single-page website for a local bakery showcasing products, animated menu, and contact information.',
      stack: ['HTML', 'CSS', 'JavaScript'],
      link: 'https://sahil-foods.vercel.app/',
    },
  ] as ProjectItem[],
  skills: {
    languages: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'C#', 'PHP', 'Dart'],
    technologies: [
      'React.js',
      'Node.js',
      'Express',
      'Tailwind CSS',
      'Flutter',
      '.NET',
      'MongoDB',
      'MySQL',
      'Git',
      'Linux',
      'Redux',
      'Bootstrap 5',
    ],
    concepts: [
      'OOP',
      'Relational DBs',
      'Cybersecurity',
      'AES Encryption',
      'RBAC',
      'REST APIs',
      'Cloud Infrastructure',
    ],
    soft: [
      'Teamwork',
      'Communication',
      'Problem Solving',
      'Leadership',
      'Time Management',
      'Adaptability',
    ],
  },
  certifications: [
    'Oracle Cloud AI Associate',
    'NPTEL Responsible & Safe AI Systems',
    'Udemy Flutter & Dart',
    'Cisco Cybersecurity',
    'NPTEL Project Management',
  ],
  leadership: [
    {
      role: 'Training & Placement Coordinator',
      org: 'BVM',
      duration: '2025–2027',
      desc: "Managed KnowHow'26 frontend/docs; coordinated placement drives and training sessions.",
    },
    {
      role: 'Developer Head',
      org: 'BVM Central Committee',
      duration: '2025–2026',
      desc: "Directed full-stack team for Udaan'26 website.",
    },
    {
      role: 'Event Management Head',
      org: 'CSI BVM',
      duration: '2025–2026',
      desc: 'Organized technical events and logistics.',
    },
    {
      role: 'Documentation Coordinator',
      org: 'SSIP BVM',
      duration: '2025–2026',
      desc: 'Managed official event reports and central records.',
    },
  ] as LeadershipItem[],
  dispatches: [
    {
      title:
        'Developed a production-ready Manga reader using the MangaDex API and a custom proxy to bypass regional restrictions.',
      date: 'May 2026',
      link: 'https://www.linkedin.com/posts/pandyadhruva_mangareader-webdevelopment-reactjs-ugcPost-7457052686774050816-IAZs?utm_source=share&utm_medium=member_desktop&rcm=ACoAAEWuP8UB8wjdAidQgnFJ_accUsjkZxdgaRY',
    },
    {
      title:
        "Led the development team to architect the Udaan'26 platform, delivering secure voting and encrypted attendance for 1,500+ users.",
      date: 'Feb 2026',
      link: 'https://www.linkedin.com/posts/pandyadhruva_udaan26-redcarpet-bvm-ugcPost-7432792325652791297-zen0?utm_source=share&utm_medium=member_desktop&rcm=ACoAAEWuP8UB8wjdAidQgnFJ_accUsjkZxdgaRY',
    },
    {
      title:
        "Coordinated a developer team to build the KnowHow'26 infrastructure, managing over 1,000 candidate registrations.",
      date: 'Jan 2026',
      link: 'https://www.linkedin.com/posts/pandyadhruva_webdesign-fullstackdevelopement-mernstack-ugcPost-7420494004859097088-srjb?utm_source=share&utm_medium=member_desktop&rcm=ACoAAEWuP8UB8wjdAidQgnFJ_accUsjkZxdgaRY',
    },
  ] as DispatchItem[],
};
