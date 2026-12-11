// Mockup copy of what will become data/bio.json + data/projects.json.
// Every fact here comes from the current site (lib/site.ts, About.tsx, Hero.tsx).
// Anything missing is marked [PLACEHOLDER ...]. avatarLine strings are new copy,
// written in the first person, and only restate facts already on the site.
window.SITE = {
  bio: {
    name: 'William Nasoni',
    role: 'Senior Full Stack & Mobile Developer',
    location: 'Manchester, UK',
    email: 'william5nasoni@gmail.com',
    linkedin: 'https://www.linkedin.com/in/william-nasoni',
    github: 'https://github.com/thamzy265',
    cv: '/cv/William-Nasoni-CV.pdf',
    photo: '../public/profile.jpg',
    avatar: '../public/avatar/avatar.jpeg',
    summary:
      'I build data-driven systems and apps across education, finance and customer engagement, from field data capture to the dashboards that make sense of it.',
    about: [
      'Software development is like being an artist: you start with nothing and build something people actually use.',
      "I'm self-taught, and what started as a joke has turned into 7 years of delivering production systems for organisations across the world: the World Bank, Corus International, and government agencies across Africa.",
      "Some of my best work has come from the hardest situations: inheriting broken legacy systems, stepping into complex problems mid-flight, and delivering under pressure. That's where I'm most comfortable.",
    ],
    quote: "My code has gone where I haven't, and I'm proud of that.",
    facts: [
      { value: '7', label: 'years building', colour: 'sun' },
      { value: '10+', label: 'production systems', colour: 'mint' },
      { value: '6', label: 'countries', colour: 'lilac' },
    ],
    skills: [
      { group: 'Frontend', items: ['Angular', 'React', 'Vue.js', 'JavaScript / TypeScript', 'Bootstrap / Tailwind'] },
      { group: 'Backend', items: ['Node.js', 'PHP / Laravel', 'C# / ASP.NET MVC', 'RESTful API design', 'GraphQL'] },
      { group: 'Mobile', items: ['Flutter / Dart', 'Java (Android)', 'Kotlin (Android)'] },
      { group: 'Databases', items: ['MSSQL / SQL Server', 'PostgreSQL / MySQL', 'MongoDB'] },
      { group: 'DevOps & tooling', items: ['Docker', 'CI/CD pipelines', 'AWS', 'Linux', 'Git / GitHub / GitLab', 'npm / Vite / Webpack'] },
      { group: 'Ways of working', items: ['Agile / Scrum', 'UI/UX design', 'Hosting & deployment'] },
    ],
  },

  scenes: [
    {
      id: 'intro', label: 'Intro', colour: '#FFD23F', ink: '#161616',
      title: "Hi, I'm William.",
      body: 'Senior Full Stack & Mobile Developer in Manchester. I build data-driven systems and apps across education, finance and customer engagement, from field data capture to the dashboards that make sense of it.',
      avatarLine: "Hi! Scroll down and I'll show you around.",
    },
    {
      id: 'about', label: 'About', colour: '#8BE3C0', ink: '#161616',
      title: 'Self-taught, and 7 years in.',
      body: "What started as a joke turned into production systems for the World Bank, Corus International and government agencies across Africa. I'm happiest inheriting the hard problems.",
      avatarLine: "My code has gone where I haven't, and I'm proud of that.",
    },
    {
      id: 'projects', label: 'Projects', colour: '#3355FF', ink: '#FFFFFF',
      title: 'Things I’ve built.',
      body: 'Call-centre platforms, national education systems and offline-first field apps. Pick one and I’ll tell you about it.',
      avatarLine: 'Pick a project and I’ll tell you the story behind it.',
    },
    {
      id: 'skills', label: 'Skills', colour: '#C9B6FF', ink: '#161616',
      title: 'Full stack, plus mobile.',
      body: 'Database to API to web to mobile to deployment. I adapt to whatever the project needs.',
      avatarLine: 'Front end, back end, mobile, and the pipeline that ships them.',
    },
    {
      id: 'contact', label: 'Contact', colour: '#FF6B4A', ink: '#161616',
      title: 'Let’s talk.',
      body: 'Have a project in mind, a role to discuss, or just want to say hi? Drop me a message. I read everything.',
      avatarLine: 'Drop me a message. I read everything.',
    },
  ],

  featured: [
    {
      id: 'marketsa',
      title: 'MarketSA campaign platform',
      oneLiner: 'Moved a 300+ agent call centre off per-PC desktop installs and into the browser.',
      period: '2024 – Jul 2026',
      status: 'Shipped',
      media: { type: 'placeholder', label: '[PLACEHOLDER: screenshot of the MarketSA platform]' },
      tech: ['Angular', 'Node.js', 'MSSQL', 'Docker'],
      achievements: [
        'New-campaign launch time cut from 3–5 days to hours',
        'Developer involvement per campaign down by roughly 90%',
        'Every agent on the same version, with nothing to install',
      ],
      avatarLine: 'I moved 300+ agents off desktop installs and into the browser.',
    },
    {
      id: 'akasi',
      title: 'Akasi CRM',
      oneLiner: 'My own multi-campaign call-centre platform: any number of campaigns, run from configuration.',
      period: '[PLACEHOLDER: period]',
      status: 'Building now',
      media: { type: 'image', src: '../public/video/campaign-platform-poster.jpg', alt: 'Akasi CRM walkthrough, first frame' },
      tech: ['Angular', 'Node.js', 'SQL Server', 'PostgreSQL'],
      achievements: [
        'Form builder maps each field to a real database column',
        'QA scorecards configured per campaign by an admin, not in code',
        'Sensitive fields masked, and every reveal is audited',
      ],
      avatarLine: 'This one’s mine: one platform that runs any campaign from config.',
    },
    {
      id: 'tmis',
      title: 'Teacher Management Information System',
      oneLiner: 'A national platform for Sierra Leone’s Teaching Service Commission, World Bank-funded.',
      period: '2023 – 2024',
      status: 'Shipped',
      media: { type: 'placeholder', label: '[PLACEHOLDER: screenshot of TMIS]' },
      tech: ['Vue.js', 'Laravel', 'GraphQL', 'MySQL'],
      achievements: [
        '23,000+ teachers registered since January 2024',
        '9,700+ licensing exams passed through it',
        '3,700 teachers recruited onto payroll',
      ],
      avatarLine: 'Over 23,000 teachers are registered on a system I helped build.',
    },
    {
      id: '3d',
      title: '3D field-to-insight app',
      oneLiner: 'Rebuilding CGA’s offline-first data-collection app in Flutter, for Corus International.',
      period: 'Oct 2024 – present',
      status: 'Building now',
      media: { type: 'placeholder', label: '[PLACEHOLDER: screenshot of the 3D app]' },
      tech: ['Flutter', 'Dart', 'GitHub Actions'],
      achievements: [
        'Merging separate Android and iOS codebases into one',
        'GitHub Actions CI with automated tests',
      ],
      avatarLine: 'I’m merging two mobile codebases into one Flutter app.',
    },
  ],

  more: [
    {
      id: 'perivoli',
      title: 'Perivoli early-childhood data system',
      where: 'Malawi, Namibia, Zambia', period: '2020 – 2025',
      line: 'Offline-first tablet app that replaced paper forms, with 5,000+ historic records digitised.',
      tech: ['Node.js', 'Vue.js', 'Android', 'AWS'],
      href: 'https://cgatechnologies.org.uk/projects/perivoli-early-childhood-development-data-collection-and-management-reforms-malawi-namibia',
      avatarLine: 'Head office could finally see training as it happened.',
    },
    {
      id: 'wideya',
      title: 'Wi De Ya: one tablet per school',
      where: 'Sierra Leone', period: '2022 – 2023',
      line: 'Daily teacher and pupil attendance from 300 primary schools, linked to payroll.',
      tech: ['Android', 'SQL'],
      href: 'https://cgatechnologies.org.uk/projects/wi-de-ya-one-tablet-school-sierra-leone',
      avatarLine: 'It gave the Ministry its first national view of attendance.',
    },
    {
      id: 'sctp',
      title: 'Social Cash Transfer Programme MIS',
      where: 'Malawi', period: '2020 – 2023',
      line: 'Rebuilt the system behind a cash transfer programme reaching 300,000+ households.',
      tech: ['Java', 'Spring Boot', 'MySQL'],
      href: 'https://cgatechnologies.org.uk/projects/social-cash-transfer-programme-sctp-lot-2-rebuilding-sctp-management-information-system',
      avatarLine: 'I built the modules for partners and enrolled households.',
    },
  ],
};
