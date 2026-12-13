/**
 * Everything the site says, in one place. Edit this file to update the portfolio;
 * the page only lays it out.
 */

export const profile = {
  name: "Kishankumar Patel",
  shortName: "Kishan Patel",
  role: "Full Stack Developer",
  location: "Anand, India",
  headline: "I build full-stack products with Java, Spring Boot, TypeScript and AWS, from the database to the screen, and CRM portals on Microsoft Dynamics.",
  summary: [
    "CRM Developer at Extendrum Infotech, a Microsoft Dynamics partner, and a Java and Spring Boot developer with 3+ years of building full-stack applications across CRM, fintech and edtech, with Angular, React and Next.js on the front end and AWS in the cloud.",
    "I like owning a product end to end: understanding the people who use it, designing the data and the APIs, and shipping something they rely on. Time spent in financial services taught me to build tools around how work actually gets done.",
  ],
  email: "patelkishan101097@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/ksp1510" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/kishan-patel-1510/" },
  ],
};

export type Project = {
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  repo?: string;
  link?: { label: string; href: string };
  context: string;
};

export const projects: Project[] = [
  {
    name: "Verse Studio",
    tagline: "An AI-powered creative studio for poets",
    context: "Personal product · 2026",
    description:
      "A private studio where a poet writes, organises, refines and publishes their work in English, Gujarati and Hindi, with an AI companion that knows their library but never takes over their voice.",
    highlights: [
      "Offline-first writing that syncs across devices, with versions, collections, trash and import from an existing journal app",
      "An AI companion (OpenAI) that answers questions about the library with tool calls and streamed replies, remembers what matters, and finds poems by meaning",
      "Literary analysis, revisions and translations the writer applies line by line; poems kept private are never sent to the model",
      "A design studio that renders poems as images, an Instagram planner with a content calendar, and creative insights on the writer's habits",
      "Built in phased slices with PRDs and architecture decision records; 370+ automated tests plus an evaluation suite run against the real models",
    ],
    stack: ["Java 21", "Spring Boot 4", "MongoDB", "Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "OpenAI API"],
    repo: "https://github.com/ksp1510/Verse-Studio",
  },
  {
    name: "Meeting Recorder",
    tagline: "Meeting notes that write themselves, in Gujarati and English",
    context: "Built at Extendrum Infotech · 2026",
    description:
      "A Windows tool I built on my own that notices when a Teams, Zoom or Google Meet call starts, records it and hands back a transcript with speaker names. It is now in pilot with colleagues.",
    highlights: [
      "Detects Teams, Zoom and Google Meet calls and records them through OBS Studio, with no manual start",
      "Produces .docx, .txt and .srt transcripts with speaker names",
      "Handles mixed Gujarati and English speech, with interchangeable speech engines: Whisper, Deepgram, Gemini, OpenAI and Soniox",
    ],
    stack: ["Python", "Windows", "OBS Studio", "Whisper", "Deepgram", "Gemini", "OpenAI API", "Soniox"],
  },
  {
    name: "CareerTrackr",
    tagline: "A job search tracker with résumé intelligence",
    context: "Personal product · 2025–2026",
    description:
      "A full-stack application for running a job search: applications, interview stages and follow-ups in one place, with a pipeline that reads résumés.",
    highlights: [
      "Spring Boot REST APIs for applications, interview stages, status transitions and saved jobs, with scheduled jobs that refresh job data",
      "A résumé pipeline: parsing, LLM-based extraction and normalisation, backed by a FastAPI microservice",
      "Backend deployed on AWS EC2 with Docker; résumés stored in AWS S3; filtered Excel and PDF exports for reviewing the search",
      "Security guidelines, API testing guides and a Postman collection in the repository",
    ],
    stack: ["Java", "Spring Boot", "FastAPI", "Python", "Next.js", "React", "MongoDB", "AWS EC2", "AWS S3", "Docker"],
    repo: "https://github.com/ksp1510/Job_Tracker_App",
  },
  {
    name: "Loan Application Tracker",
    tagline: "An internal tool built from inside a lending business",
    context: "Built while at AAR Financial · 2024–2025",
    description:
      "A loan application management system I designed and built on my own while working in financial services, to replace manual tracking of each application's lifecycle.",
    highlights: [
      "Tracked 20–50 live loan applications end to end, saving about 10 hours of manual processing a week",
      "Client documents stored securely in AWS S3; PDF and Excel reports (jsPDF, XLSX) for compliance and audits",
      "FastAPI services with Pydantic validation, and audit-friendly data models shaped by first-hand knowledge of the loan lifecycle",
    ],
    stack: ["Angular 18", "TypeScript", "FastAPI", "Python", "MongoDB", "AWS S3"],
    repo: "https://github.com/ksp1510/loan_application_tracker_app",
  },
  {
    name: "Auth Stack",
    tagline: "One sign-in SDK across every major front-end framework",
    context: "Personal project · 2026",
    description:
      "A pnpm monorepo of reference apps showing the same secure sign-in in eight front-end stacks (Angular, React, Vue, Svelte, Solid, Astro, plain JavaScript and jQuery), each in JavaScript and TypeScript, on one shared authentication SDK.",
    highlights: [
      "Auth0 Universal Login with OAuth 2.0 Authorization Code + PKCE and OpenID Connect",
      "Secure JWT handling, token lifecycle management and protected routes, implemented once in a shared package",
      "Shared design tokens, standard auth configuration and automated builds, so adding a new framework follows one recipe",
    ],
    stack: ["TypeScript", "pnpm workspaces", "Auth0", "OAuth 2.0 / OIDC", "Angular", "React", "Vue", "Svelte", "Solid", "Astro", "jQuery"],
    repo: "https://github.com/ksp1510/stack-auth",
  },
  {
    name: "Waitlist Automation",
    tagline: "A WordPress plugin delivered to a midwifery practice",
    context: "Freelance client project · 2025",
    description:
      "A custom WordPress plugin that turned a midwives' service's Elementor form submissions into a screened, exportable waitlist, replacing a manual spreadsheet workflow.",
    highlights: [
      "A deterministic column mapping over Elementor's unordered submission data, for consistent reports",
      "Rule engines that classify medical concerns from free text and check catchment (in, out or needs review) from the address",
      "Excel exports with PhpSpreadsheet, filtered by day, week, month and status",
    ],
    stack: ["PHP", "WordPress", "Elementor", "PhpSpreadsheet"],
    repo: "https://github.com/ksp1510/amma-waitlist-automation",
  },
  {
    name: "Ignition Interlocking Seat Belt",
    tagline: "B.Tech capstone, published research",
    context: "Parul Institute of Technology · 2020",
    description:
      "A hardware and software safety system that keeps a vehicle from starting until the driver is verified and the seat belt is fastened.",
    highlights: [
      "Raspberry Pi with RFID, IR and load sensors, and OpenCV face recognition to validate the driver",
      "Published in the International Research Journal of Engineering and Technology (IRJET), Vol. 7, Issue 4",
    ],
    stack: ["Python", "Raspberry Pi", "OpenCV", "RFID", "Sensors"],
    link: { label: "Read the paper", href: "https://www.irjet.net/archives/V7/i4/IRJET-V7I4385.pdf" },
  },
];

/**
 * The first screen's ledger: tools a real business used. Each `project` must match a name in
 * `projects` above; the stamp says honestly where the tool stands today.
 */
export const realUse: { project: string; year: string; fact: string; stamp: string }[] = [
  { project: "Loan Application Tracker", year: "2024", fact: "20–50 loan applications tracked, about 10 hours a week saved", stamp: "shipped" },
  { project: "Waitlist Automation", year: "2025", fact: "A midwifery practice's waitlist, screened and exported", stamp: "delivered" },
  { project: "Meeting Recorder", year: "2026", fact: "Calls transcribed in Gujarati and English for colleagues", stamp: "in pilot" },
];

export type Job = {
  company: string;
  role: string;
  location: string;
  period: string;
  points: string[];
};

export const experience: Job[] = [
  {
    company: "Extendrum Infotech",
    role: "CRM Developer",
    location: "Anand, India · Microsoft Partner (Dynamics)",
    period: "Jul 2026 – Present",
    points: [
      "Develop and maintain member self-service portals integrated with Microsoft Dynamics CRM for two US-based clients, including member profile and renewal pages",
      "Implement portal business rules, such as defaulting billing and publication mailing addresses to the primary address, that keep member records consistent across the CRM",
      "Review portals page by page with US client stakeholders and ship changes through UAT to production",
      "Resolve client issues through Jira, from credit card classification (personal, business, corporate, government) to Auth0 login errors",
      "Design, build and test new features from client requests, and built the backend APIs and user authentication for the DapperTask task management system",
      "Built Meeting Recorder on my own, a Python tool that records and transcribes calls; now in pilot with colleagues",
    ],
  },
  {
    company: "AAR Financial Incorporated",
    role: "Financial Services Representative",
    location: "Winnipeg, MB",
    period: "Aug 2024 – Mar 2025",
    points: [
      "Assessed client credit profiles and processed loan applications end to end, documenting each product's lifecycle for compliance and audits",
      "Designed and built, on my own, the Loan Application Tracker (Angular 18, FastAPI, MongoDB, AWS S3) used to track 20–50 applications, saving about 10 hours of manual work a week",
      "Turned day-to-day knowledge of lending operations into the tool's requirements, data models and screens",
    ],
  },
  {
    company: "Next Level Soft Inc.",
    role: "Full Stack Developer",
    location: "Toronto, ON",
    period: "Aug 2022 – Jun 2024",
    points: [
      "Designed and developed a learning management system for 50–200 students and instructors: courses, assignments, enrolment and performance reporting",
      "Built 20+ REST APIs in Java and Spring Boot, and responsive Angular dashboards with role-based views",
      "Secured the application with role-based access control using Auth0 and JWT",
      "Designed relational (AWS RDS, MySQL) and document (MongoDB) schemas; deployed on AWS (EC2, S3, Lambda) with CI/CD",
      "Refactored backend services to cut API response times by 40%",
      "Documented APIs with Swagger and delivered features in Agile sprints with cross-functional stakeholders",
    ],
  },
  {
    company: "G9 Sigma",
    role: "Software Developer Intern",
    location: "Toronto, ON",
    period: "May 2022 – Aug 2022",
    points: [
      "Built Java REST endpoints and backend features under senior mentorship",
      "Designed and queried relational schemas, and fixed bugs across existing backend systems",
    ],
  },
];

export const education = [
  {
    school: "Lambton College",
    credential: "Post-Graduate Diploma, Computer Software and Database Development",
    location: "Toronto, ON",
    period: "2021 – 2022",
  },
  {
    school: "Parul Institute of Technology",
    credential: "Bachelor of Technology, Computer Science and Engineering",
    location: "Vadodara, India",
    period: "2016 – 2020",
  },
];

export const certifications = [
  { name: "AWS Certified Developer – Associate", issuer: "Amazon Web Services", year: "2023 – 2026" },
];

export const publications = [
  {
    title: "Ignition Interlocking Seat Belt",
    venue: "International Research Journal of Engineering and Technology (IRJET), Vol. 7, Issue 4, 2020",
    href: "https://www.irjet.net/archives/V7/i4/IRJET-V7I4385.pdf",
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "CRM", items: ["Microsoft Dynamics CRM", "CRM-integrated member portals", "UAT and production releases"] },
  { group: "Languages", items: ["Java", "TypeScript", "JavaScript", "Python", "SQL", "PHP"] },
  { group: "Back end", items: ["Spring Boot", "REST API design", "FastAPI", "Node.js", "OAuth 2.0 / OIDC", "Auth0", "JWT"] },
  { group: "Front end", items: ["Angular", "React", "Next.js", "Tailwind CSS", "Responsive and accessible UI"] },
  { group: "Data", items: ["MongoDB", "PostgreSQL", "MySQL", "Amazon DocumentDB", "AWS RDS"] },
  { group: "Cloud and delivery", items: ["AWS (EC2, Lambda, S3, RDS, API Gateway)", "Docker", "CI/CD", "Git and GitHub"] },
  { group: "Practice", items: ["Test-driven development", "Unit and integration testing", "Agile", "Swagger / OpenAPI", "Postman", "Jira", "Payment workflows"] },
];
