// Portfolio data and content for Nastaran Poursharif

export const personalInfo = {
  name: "Nastaran Poursharif",
  title: "React Developer | Frontend Developer",
  email: "nastaran.poursharif.98@gmail.com",
  phone: "+98 936 233 0722",
  github: "nstrn-prsh",
  linkedin: "nastaran-poursharif",
  location: "Tehran, Iran",
  experience: "5+ years",
  englishLevel: "C1 (Advanced)"
};

export const quickFacts = {
  experience: "5+",
  languages: ["TypeScript", "JavaScript"],
  frameworks: ["React", "Next.js"],
  location: "Tehran, Iran",
  education: "BSc Bu-Ali Sina University",
  englishLevel: "C1 (Advanced)"
};

export const aboutText = [
  "I'm a passionate Frontend Developer with over 5 years of experience specializing in React and modern web technologies. My journey in web development has been driven by a commitment to creating elegant, performant, and accessible user interfaces that solve real-world problems.",
  "Throughout my career, I've had the opportunity to work on large-scale applications serving millions of users, from healthcare systems to banking platforms. I believe in writing clean, maintainable code and following best practices in software architecture, testing, and documentation."
];

export const experience = [
  {
    company: "TATA (Tejarat Bank)",
    position: "React Developer",
    period: "Aug 2024 – Present",
    description: "Developing banking applications at TAFTA holding",
    projects: [
      {
        name: "Baharestan",
        description: "Single sign-on web app for employees with payments, loan calculators"
      },
      {
        name: "TATA Questionary",
        description: "Enterprise questionnaire and form management platform"
      },
      {
        name: "Portal",
        description: "Internal tool for API integration with TypeScript type generation"
      },
      {
        name: "Design System",
        description: "Front-end component library based on Figma designs"
      }
    ],
    techStack: ["TypeScript", "React", "Redux Toolkit", "Ant Design", "Next.js", "PWA"]
  },
  {
    company: "Avihang (Salamat Insurance)",
    position: "React Developer",
    period: "Aug 2021 – Aug 2024",
    description: "Developed national web applications",
    projects: [
      {
        name: "Electronic Prescription",
        description: "Large-scale healthcare app serving 15M+ users"
      },
      {
        name: "Family Health Panel",
        description: "Admin and monitoring panels"
      },
      {
        name: "UI Library",
        description: "Design-system-based npm published component library"
      },
      {
        name: "Task Management System",
        description: "Performance review application"
      }
    ],
    techStack: ["TypeScript", "React", "RTK Query", "React Query", "Tailwind CSS"]
  }
];

export const featuredProjects = [
  {
    title: "Electronic Prescription System",
    description: "Large-scale healthcare application serving 15M+ users, replacing paper insurance cards",
    technologies: ["React", "TypeScript", "Redux Toolkit", "RTK Query", "Chart.js", "Ant Design", "Lerna (Monorepo)"],
    highlights: ["15M+ users", "Monorepo architecture", "Real-time data", "Multi-specialization support"],
    featured: true
  },
  {
    title: "Baharestan Banking Application",
    description: "Single sign-on web application for bank employees with electronic services",
    technologies: ["TypeScript", "React", "Redux Toolkit", "Ant Design", "PWA"],
    highlights: ["Enterprise SSO", "Dynamic forms", "Progressive Web App", "Enterprise security"],
    featured: true
  },
  {
    title: "TATA Questionary Platform",
    description: "Enterprise web-based questionnaire and form management platform",
    technologies: ["React", "TypeScript", "Vite", "Redux Toolkit", "Ant Design", "i18next"],
    highlights: ["Dynamic forms", "Conditional logic", "Version control", "Multi-language support"],
    featured: true
  }
];

export const standardProjects = [
  {
    title: "UI Component Library",
    description: "Design-system-based component library",
    technologies: ["Tailwind CSS", "Sass", "Headless UI", "Storybook", "Figma"],
    highlights: ["Published on npm", "Design system", "Storybook documentation"],
    featured: false
  },
  {
    title: "DongChi Expense Tracker",
    description: "Startup project for tracking and calculating expenses",
    technologies: ["Next.js", "TypeScript", "Material UI", "Joy UI"],
    highlights: ["Expense tracking", "Shared expenses", "Saving goals"],
    featured: false
  }
];

export const skillCategories = [
  {
    category: "Languages & Frameworks",
    skills: ["TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Angular", "React Native"]
  },
  {
    category: "State Management",
    skills: ["Redux Toolkit", "RTK Query", "React Query (TanStack Query)"]
  },
  {
    category: "Styling & UI",
    skills: ["Tailwind CSS", "Sass", "Ant Design", "Material UI", "Headless UI", "Styled-Components"]
  },
  {
    category: "Forms & Validation",
    skills: ["React Hook Form", "Formik", "Yup", "React Multi Date Picker"]
  },
  {
    category: "Build Tools & Dev",
    skills: ["Vite", "Webpack", "npm", "yarn", "ESLint", "Git", "Lerna", "Nx (Monorepo)"]
  },
  {
    category: "Testing & Documentation",
    skills: ["Vitest", "Jest", "React Testing Library", "Storybook", "JSDoc", "TypeDoc"]
  },
  {
    category: "Other Technologies",
    skills: ["PWA", "Firebase", "REST API", "GraphQL", "Three.js", "Leaflet", "Postman"]
  },
  {
    category: "Knowledge",
    skills: ["Design Patterns", "Atomic Design", "Clean Code", "Code Review", "CI/CD", "LLM API", "Prompt Engineering"]
  }
];

export const languages = [
  { name: "English", level: "C1 (Advanced)" },
  { name: "Persian", level: "Native" },
  { name: "Spanish", level: "A2 (Elementary)" },
  { name: "German", level: "A1 (Elementary)" }
];

export const designColors = {
  primary: "#0f172a",
  secondary: "#1e293b",
  accent: "#3b82f6"
};