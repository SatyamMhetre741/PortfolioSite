/**
 * Single source of truth for Satyam Mhetre's portfolio ("The Ascent").
 * Grounded directly in `public/Satyam-Mhetre-VIT.pdf` (updated 2026) and
 * verified repository links. Airbnb-clone has been replaced by TripNest.
 */

export const profile = {
  name: "Satyam Mhetre",
  tagline: "Backend Engineering · Cloud Systems · Applied AI",
  summary:
    "Final-year Information Technology undergraduate at VIT Pune building scalable backend workflows, cloud-native infrastructure, distributed systems, and deployment automation.",
  location: "Pune, India",
  email: "satyamgmhetre741@gmail.com",
  phone: "+91-8459395084",
  institution: "Vishwakarma Institute of Technology",
  degree: "Bachelor of Technology in Information Technology",
  period: "Sept. 2023 – May 2027",
  cgpa: "8.98",
  resume: {
    pdfPath: "/Satyam-Mhetre-VIT.pdf",
    downloadFilename: "Satyam-Mhetre-VIT.pdf",
  },
};

export const ascentSteps = [
  { id: "base", code: "01", label: "Base", title: "Base Camp" },
  { id: "experience", code: "02", label: "Experience", title: "Camp I · Experience" },
  { id: "projects", code: "03", label: "Projects", title: "Ridge II · Projects" },
  { id: "research", code: "04", label: "Research", title: "Ridge III · Published Paper" },
  { id: "archive", code: "05", label: "All Links", title: "Ridge IV · Project Archive" },
  { id: "skills", code: "06", label: "Skills", title: "High Camp · Terrain" },
  { id: "summit", code: "07", label: "Summit", title: "The Summit" },
];

export const experience = [
  {
    id: "mastercard-intern",
    role: "Software Development Intern",
    company: "Mastercard",
    location: "Pune, India",
    period: "May 2026 – July 2026",
    certificateUrl:
      "https://drive.google.com/file/d/132bZm8OYJoeCV5tf_d6wyTsjYb6pPGfA/view",
    highlights: [
      {
        tag: "Observability",
        text: "Built a Splunk Enterprise dashboard aggregating monthly metrics across applications and in-memory databases spanning 5 regions, cutting report generation from 30+ minutes to a few seconds.",
      },
      {
        tag: "Modernization",
        text: "Contributed to Java and Spring Boot upgrades across 2 team projects — managing dependency versions, cross-version conflicts, test coverage, and compatibility.",
      },
      {
        tag: "CI/CD",
        text: "Migrated 2 projects across 3 regions from BTE to Forge CI/CD, reconfiguring pipelines and resolving build and deployment issues.",
      },
      {
        tag: "AI Workflows",
        text: "Created custom VS Code AI agents for team engineering workflows with task-specific skills, instructions, and guardrails for reliable execution.",
      },
    ],
  },
];

export const featuredProjects = [
  {
    id: "snaproom",
    code: "01",
    name: "SnapRoom",
    subtitle: "Async Event Photo-Sharing Platform",
    githubUrl: "https://github.com/SatyamMhetre741/SnapRoom",
    summary:
      "Automatically identifies and distributes personalized event photos to guests using 512-dimensional vector facial recognition.",
    stack: [
      "Spring Boot 3",
      "FastAPI",
      "PostgreSQL (pgvector)",
      "Cloudflare R2",
      "Docker",
      "Flyway",
      "InsightFace",
      "Hibernate 7",
    ],
    highlights: [
      "Offloaded high-res uploads via Cloudflare R2 presigned PUT/GET URLs, cutting server bandwidth.",
      "Decoupled Spring Boot ↔ FastAPI InsightFace worker pipeline with task leasing and idempotent match upserts.",
      "Dynamic multi-GB ZIP album exports via HTTP streaming (StreamingResponseBody + ZipOutputStream).",
      "Versioned 11 core relational tables and triggers using Flyway migrations and Hibernate 7.",
    ],
  },
  {
    id: "tripnest",
    code: "02",
    name: "TripNest",
    subtitle: "Full-Stack Short-Stay Booking Platform",
    githubUrl: "https://github.com/SatyamMhetre741/hotelBookingManagement",
    summary:
      "Short-stay booking platform with geospatial search, concurrency-safe reservations, and containerized production deployment.",
    stack: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Redis",
      "Tailwind CSS",
      "Cloudinary",
      "Sessions",
      "Docker",
    ],
    highlights: [
      "RESTful APIs for property discovery, favourites, and reservations with geospatial search, filtering, pagination, and MongoDB indexing.",
      "Concurrency-safe booking workflows to prevent overlapping reservations, paired with Redis caching and session-based auth.",
      "Role-based authorization, rate limiting, validation, centralized error handling, and Cloudinary image management.",
      "Containerized frontend and backend services with Docker for environment-based production deployment.",
    ],
  },
];

export const publications = [
  {
    id: "ieee-ecai-2024",
    venue: "IEEE Xplore · ECAI 2024",
    year: "2024",
    title: "Streamlining Healthcare: An Efficient Health Records Management System",
    conference:
      "16th International Conference on Electronics, Computers and Artificial Intelligence (ECAI 2024)",
    summary:
      "Research paper presenting DrFilEz — a web-based Electronic Health Records (EHR) system built to streamline patient data management for healthcare professionals using HTML5, CSS3, Bootstrap, JavaScript, PHP, and MySQL (via XAMPP).",
    paperUrl: null, // Owner: add exact IEEE Xplore publication URL when ready.
    codeUrl: "https://github.com/SatyamMhetre741/DrFilEz",
    codeLabel: "View DrFilEz Source",
  },
];

export const archiveProjects = [
  {
    id: "snaproom-link",
    name: "SnapRoom",
    category: "Distributed / AI",
    githubUrl: "https://github.com/SatyamMhetre741/SnapRoom",
  },
  {
    id: "tripnest-link",
    name: "TripNest",
    category: "Full-Stack / MERN",
    githubUrl: "https://github.com/SatyamMhetre741/hotelBookingManagement",
  },
  {
    id: "drfilez",
    name: "DrFilEz",
    category: "EHR · IEEE Paper",
    githubUrl: "https://github.com/SatyamMhetre741/DrFilEz",
  },
  {
    id: "ddos-detection",
    name: "DDoS Attack Detection",
    category: "ML / Security",
    githubUrl: "https://github.com/SatyamMhetre741/DDOS_Attack_detection",
  },
  {
    id: "chatbot-ollama-mistral",
    name: "chatbot-ollama-mistral",
    category: "Local LLM",
    githubUrl: "https://github.com/SatyamMhetre741/chatbot-ollama-mistral",
  },
  {
    id: "text-analyzer-hf",
    name: "TextAnalyzer-HuggingFace",
    category: "NLP / AI",
    githubUrl: "https://github.com/SatyamMhetre741/TextAnalyzer-HuggingFace",
  },
  {
    id: "fullstack-todo",
    name: "FullStack-Todo",
    category: "Full-Stack Web",
    githubUrl: "https://github.com/SatyamMhetre741/FullStack-Todo",
  },
  {
    id: "caphunter",
    name: "CapHunter",
    category: "Repository",
    githubUrl: "https://github.com/SatyamMhetre741/CapHunter",
  },
  {
    id: "portfolio-site",
    name: "PortfolioSite",
    category: "Three.js / Next.js",
    githubUrl: "https://github.com/SatyamMhetre741/PortfolioSite",
  },
  {
    id: "currency-converter",
    name: "CurrencyConverter",
    category: "Web Utility",
    githubUrl: "https://github.com/SatyamMhetre741/CurrencyConverter",
  },
  {
    id: "tic-tac-toe",
    name: "Tic-Tac-Toe",
    category: "Web Game",
    githubUrl: "https://github.com/SatyamMhetre741/Tic-Tac-Toe",
  },
];

export const skillGroups = [
  {
    category: "Languages",
    items: ["Java", "C++", "Python", "JavaScript"],
  },
  {
    category: "Backend",
    items: ["Spring Boot", "Spring Data JPA", "REST APIs", "GraphQL", "Node.js", "Express", "gRPC"],
  },
  {
    category: "Cloud & DevOps",
    items: ["AWS", "Cloudflare R2", "Docker", "Kubernetes", "Jenkins", "Linux"],
  },
  {
    category: "AWS Services",
    items: ["EC2", "S3", "RDS", "ECS", "IAM", "Lambda", "VPC"],
  },
  {
    category: "Databases",
    items: ["PostgreSQL", "MySQL", "Redis", "MongoDB", "pgvector", "Flyway"],
  },
  {
    category: "AI & LLM",
    items: ["LLM Agents", "Agent Skills & Guardrails", "Embeddings", "Vector Similarity Search"],
  },
  {
    category: "Testing",
    items: ["JUnit 5", "Mockito"],
  },
];

export const achievements = [
  {
    id: "dsa",
    label: "Competitive Programming",
    title: "1000+ Problems Solved · Codeforces Pupil",
    detail: "Across LeetCode and Codeforces.",
    url: null,
  },
  {
    id: "aws-cert",
    label: "Certification",
    title: "AWS Certified Solutions Architect (SAP-C02)",
    detail: "Certificate by LinkedIn Learning.",
    url: "https://www.linkedin.com/learning/certificates/35d17acb9a958d6a8fd07836706fd170f3ab3e9c98aae071524089330b632870?trk=share_certificate",
    urlLabel: "View certificate",
  },
  {
    id: "mastercard-hackathon",
    label: "Hackathon · 2025",
    title: "Mastercard Code for Change — Top 200 (Pune)",
    detail: "Built a career-tracking platform prototype within 12 hours.",
    url: null,
  },
  {
    id: "ieee-paper",
    label: "Research · ECAI 2024",
    title: "Published in IEEE Xplore",
    detail: "\"Streamlining Healthcare: An Efficient Health Records Management System\"",
    url: null,
  },
];

export const socialLinks = [
  {
    id: "github",
    label: "GitHub",
    handle: "github.com/SatyamMhetre741",
    url: "https://github.com/SatyamMhetre741",
    ariaLabel: "Satyam Mhetre on GitHub",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "linkedin.com/in/satyam2147",
    url: "https://www.linkedin.com/in/satyam2147",
    ariaLabel: "Satyam Mhetre on LinkedIn",
  },
  {
    id: "email",
    label: "Email",
    handle: "satyamgmhetre741@gmail.com",
    url: "mailto:satyamgmhetre741@gmail.com",
    ariaLabel: "Email Satyam Mhetre",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@_s.a.t.y.a.m_m_",
    url: "https://www.instagram.com/_s.a.t.y.a.m_m_/",
    ariaLabel: "Satyam Mhetre on Instagram",
  },
];
