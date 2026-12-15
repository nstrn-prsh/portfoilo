/**
 * Portfolio World — typed content model.
 * Source of truth: Nastaran_Poursharif_frontend_CV.pdf (Nov 2026).
 * Nothing is fabricated; every fact below appears in the CV or in the
 * approved creative brief.
 */

// ---------------------------------------------------------------- primitives

export interface Profile {
  name: string
  title: string
  tagline: string
  intro: string
  yearsExperience: string
  location: string
  email: string
  phone: string
  github: { label: string; url: string }
  gitlab: { label: string; url: string }
  linkedin: { label: string; url: string }
}

export interface LanguageSkill {
  name: string
  level: string
}

export interface SkillGroup {
  id: string
  label: string
  items: string[]
}

export interface ProjectEntry {
  id: string
  name: string
  shortDescription: string
  features?: string[]
  stack: string[]
  highlight?: string
}

export interface ExperienceEntry {
  id: string
  company: string
  role: string
  period: string
  context: string
  projects: ProjectEntry[]
  extra?: string
}

export interface AwardEntry {
  year: string
  title: string
  detail?: string
}

export interface EducationEntry {
  school: string
  degree: string
  period: string
  facts: string[]
}

export type AreaId =
  | 'welcome'
  | 'skills'
  | 'tata'
  | 'avihang'
  | 'freelance'
  | 'achievements'
  | 'contact'

export interface AreaMeta {
  id: AreaId
  /** Short label used by the nav dots / progress indicator. */
  navLabel: string
  /** Full title shown on the area panel. */
  title: string
  /** One-line subtitle. */
  subtitle: string
  /** Text carved on the wooden section sign at this area's stop. */
  signLabel: string
}

// ------------------------------------------------------------------- content

export const profile: Profile = {
  name: 'Nastaran Poursharif',
  title: 'Software Developer (mern Stack) | Frontend Focused | Agent Assisted Coding',
  tagline: '+5 years building scalable web applications',
  intro:
    'I build scalable, complex, and meaningful web experiences. I enjoy turning challenging engineering problems into elegant, maintainable products.',
  yearsExperience: '5+',
  location: 'Tehran, Iran',
  email: 'nastaran.poursharif.98@gmail.com',
  phone: '+98 936 233 0722',
  github: { label: 'github', url: 'https://github.com/nstrn-prsh' },
  gitlab: { label: 'gitlab', url: 'https://gitlab.com/gitPoursharif' },
  linkedin: {
    label: 'linkedin',
    url: 'https://www.linkedin.com/in/nastaran-poursharif-b91a94452',
  },
}

export const languageSkills: LanguageSkill[] = [
  { name: 'English', level: 'C1 — Advanced' },
  { name: 'Spanish', level: 'A2 — Elementary' },
  { name: 'German', level: 'A1 — Elementary' },
]

/** Tech island signposts — grouped by meaning, not a logo dump. */
export const skillGroups: SkillGroup[] = [
  {
    id: 'core',
    label: 'Core Technologies',
    items: ['TypeScript', 'JavaScript (ECMAScript)', 'React',      'Next.js',
      'Node.js',
      'Angular',
      'React Native',
      'SQL',
      'WordPress',],
  },
  {
    id: 'styling',
    label: 'Styling & UI Libraries',
    items: [
      'HTML5 / CSS',
      'Tailwind CSS',
      'SASS',
      'Styled-Components',
      'Ant Design',
      'Headless UI',
      'Material UI',
      'React Native Paper',
      'React Multi Date Picker',
    ],
  },
  {
    id: 'Forms & state-management',
    label: 'State Management & Data Fetching',
    items: [
      'React Hook Form', 'Yup', 'Formik',
      'Redux Toolkit',
      'RTK Query',
      'React Query (TanStack Query)',
    ],
  },
  {
    id: 'libraries',
    label: 'Libraries & Frameworks',
    items: [
      'React Router',
      'Chart.js',
      'React Spring',
      'Leaflet',
      'React Navigation',
      'i18next','threejs'
    ],
  },
  {
    id: 'architecture',
    label: 'Architecture & Engineering',
    items: [
      'Design Patterns',
      'Atomic Design',
      'Clean Code',
      'Code Review',
      'PWA',
      'BPMS',
      'CI/CD',
    ],
  },
  {
    id: 'build-tools',
    label: 'Build & Development Tools',
    items: [
      'Vite',
      'Webpack',
      'npm / yarn',
      'ESLint',
      'Git',
      'Monorepo (Lerna / Nx)',
    ],
  },
  {
    id: 'documentation & testing',
    label: 'Documentation & Testing',
    items: [
      'Vitest',
      'Jest',
      'React Testing Library',   'Storybook',
      'Postman',
      'Swagger',
      'JSDoc',
      'TypeDoc',
    ],
  },
  {
    id: 'ai',
    label: 'AI & Developer Tools',
    items: [
      'LLM APIs',
      'Prompt Engineering',
      'AI Coding Assistants (Agents)',
      'MCP',
    ],
  },
];

export const tataExperience: ExperienceEntry = {
  id: 'tata',
  company: 'TATA — Tejarat Bank',
  role: 'React Developer | AI Assisted Developer',
  period: 'Aug 2024 — Present',
  context: 'Developing banking applications at TAFTA Holding.',
  projects: [
    {
      id: 'baharestan',
      name: 'Baharestan Web Application',
      shortDescription:
        'Single sign-on web application for bank branch employees, supporting electronic services.',
      features: ['Payments', 'Loan calculators', 'Service management', 'Dynamic forms'],
      stack: ['TypeScript', 'React', 'Redux Toolkit', 'PWA', 'Ant Design'],
      highlight: 'Enterprise SSO',
    },
    {
      id: 'porsan',
      name: 'TATA Questionary (Porsan)',
      shortDescription:
        'Enterprise questionnaire & dynamic form management platform (inspired by Porsline).',
      features: [
        'Dynamic questionnaire generation',
        'Reusable question management',
        'Questionnaire versioning',
        'Conditional question logic',
        'Dynamic form generation',
        'Response collection',
      ],
      stack: ['React', 'TypeScript', 'Vite', 'Redux Toolkit', 'Ant Design', 'i18next'],
      highlight: 'Rule engine',
    },
    {
      id: 'portal',
      name: 'Portal',
      shortDescription:
        'Internal developer tool for API integration with backend services.',
      features: [
        'TypeScript type generation from backend changes',
        'API route generation (RTK Query-style)',
        'Documentation generation',
        'Feature search across projects',
        'Three.js-based games',
      ],
      stack: ['TypeScript', 'Next.js', 'daisyUI'],
      highlight: 'DX tooling',
    },
    {
      id: 'design-system',
      name: 'Design System',
      shortDescription:
        'Contributed to a front-end component library based on Figma designs and Ant Design.',
      stack: ['Figma', 'Ant Design'],
    },
    {
      id: 'negarestan',
      name: 'Negarestan',
      shortDescription:
        'Contributed to the front-end redesign of legacy systems.',
      stack: ['Angular', 'Agent Assistant Coding', 'NX'],
    },
  ],
  extra:
    'Organizer of regular community meetups for knowledge sharing and peer learning in frontend and web technologies.',
}

export const avihangExperience: ExperienceEntry = {
  id: 'avihang',
  company: 'Avihang — Salamat Insurance',
  role: 'React Developer',
  period: 'Aug 2021 — Aug 2024',
  context: 'Developed national web applications at an IT company.',
  projects: [
    {
      id: 'eprescription',
      name: 'Electronic Prescription',
      shortDescription:
        'Large-scale app replacing paper insurance cards, covering dental, radiotherapy, dialysis, ophthalmology and more.',
      stack: [
        'React',
        'TypeScript',
        'Redux Toolkit',
        'RTK Query',
        'Chart.js',
        'Ant Design',
        'Lerna (Monorepo)',
      ],
      highlight: '15M+ users',
    },
    {
      id: 'health-panels',
      name: 'Family Health / Partner Care / Black List Panels',
      shortDescription:
        'Admin and monitoring panels for healthcare providers and family physicians.',
      stack: [
        'TypeScript / JavaScript',
        'React',
        'RTK Query / React Query',
        'Tailwind CSS / Material UI',
        'Formik / React Hook Form',
      ],
    },
    {
      id: 'prepayment',
      name: 'Prepayment Panel · Electronic Contract',
      shortDescription:
        'Banking and BPMS-based workflow applications designed to reduce paperwork.',
      stack: ['React', 'Angular', 'Material UI', 'Formik', 'React Spring', 'Leaflet', 'BPMS'],
    },
    {
      id: 'task-management',
      name: 'Task Management System',
      shortDescription:
        'Employee performance review application based on the Microsoft rating system, designed with guidance from the Director of Engineering at Microsoft.',
      stack: ['React Native', 'React Native Paper'],
    },
    {
      id: 'ui-library',
      name: 'UI Library',
      shortDescription:
        'Design-system-based UI component library published on npm.',
      stack: ['Tailwind CSS', 'Sass', 'Headless UI', 'Storybook', 'Figma'],
      highlight: 'Published on npm',
    },
  ],
}

export const freelanceProjects: ProjectEntry[] = [
  {
    id: 'dongchi',
    name: 'DongChi',
    shortDescription:
      'Startup project for tracking and calculating expenses over a defined period (e.g. monthly), helping users save money and split individual shares.',
    stack: ['Next.js', 'TypeScript', 'MUI / Joy UI', 'AI Agents'],
  },
  {
    id: 'convose',
    name: 'Convose',
    shortDescription: 'An Australian startup building a language-learning app.',
    stack: ['React', 'Redux', 'Fetch API'],
  },
  {
    id: 'penom',
    name: 'Penom',
    shortDescription: 'Developed WordPress widgets for Penom.',
    stack: ['JavaScript', 'WordPress'],
  },
  {
    id: 'ponisha',
    name: 'Ponisha',
    shortDescription: 'Developed SPAs on the Ponisha platform.',
    stack: ['JavaScript', 'jQuery', 'React', 'Bootstrap'],
  },
  {
    id: 'other-freelance',
    name: 'Other clients',
    shortDescription: 'Developed projects for various freelance clients.',
    stack: ['JavaScript', 'jQuery', 'Next.js'],
  },
]

export const awards: AwardEntry[] = [
  { year: '2026', title: 'TATA Star Award' },
  { year: '2024', title: 'Join Imagine — Letter of Recommendation' },
  {
    year: '2023',
    title: 'Mentorship Award — Avico',
    detail:
      'Acknowledged for mentoring junior developers and providing training on best practices in front-end development.',
  },
  {
    year: '2022',
    title: 'Customer Satisfaction Award — Avico',
    detail:
      'Received for consistently delivering high quality in front-end designs that exceeded client expectations.',
  },
  { year: '2017', title: 'Quera Coding Competition — 2nd Place' },
  {
    year: '2017',
    title: 'Tech Award — University',
    detail: 'Recognized for continuously seeking opportunities to enhance technical skills.',
  },
]

export const education: EducationEntry = {
  school: 'Bu-Ali Sina University, Hamedan, Iran',
  degree: 'BSc, Computer Engineering',
  period: 'Aug 2016 — May 2020',
  facts: [
    'Graduated top 5 in class (Grade A)',
    'Teaching Assistant',
    'Built an academic web app for searching articles by keyword (SE project)',
  ],
}

export const internship = {
  company: 'IranKhodro (IKCO)',
  role: 'Intern',
  period: 'May 2019 — Aug 2019',
  project: 'Admin panel for employees to track the purchase process.',
  stack: ['JavaScript', 'jQuery', 'HTML5 / CSS', 'Bootstrap'],
}

// ---------------------------------------------------------------- area order

export const areas: AreaMeta[] = [
  {
    id: 'welcome',
    navLabel: 'Welcome',
    title: 'Welcome to my world',
    subtitle: 'Nastaran Poursharif —  MERN Stack Developer ',
    signLabel: 'WELCOME',
  },
  {
    id: 'skills',
    navLabel: 'Skills',
    title: 'Skills',
    subtitle: 'Technologies I reach for, grouped by purpose',
    signLabel: 'SKILLS',
  },
  {
    id: 'avihang',
    navLabel: 'Avihang',
    title: 'AVICO Lake',
    subtitle: 'Avihang — Salamat Insurance · Aug 2021 → Aug 2024',
    signLabel: 'AVIHANG',
  },
  {
    id: 'tata',
    navLabel: 'TATA Bank',
    title: 'Tejarat Bank',
    subtitle: 'TATA — Tejarat Bank · Aug 2024 → Present',
    signLabel: 'TATA BANK',
  },
  {
    id: 'freelance',
    navLabel: 'Freelance',
    title: 'Independent work',
    subtitle: 'Freelance & independent products',
    signLabel: 'FREELANCE',
  },
  {
    id: 'achievements',
    navLabel: 'Awards',
    title: 'Achievements',
    subtitle: 'Awards',
    signLabel: 'AWARDS',
  },
  {
    id: 'contact',
    navLabel: 'Contact',
    title: 'Contact',
    subtitle: "Let's build something together",
    signLabel: 'CONTACT',
  },
]