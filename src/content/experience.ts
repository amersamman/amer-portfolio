import type { Education, Experience, Leadership, SkillGroup } from "@/types/content";

// Source of truth: Amer_Samman_Resume.pdf. Do not add metrics or outcomes
// that are not on the resume.

export const experience: Experience[] = [
  {
    company: "Humana Government Business",
    title: "Software Engineering Intern",
    start: "May 2025",
    end: "Present",
    credential: "ADP II Security Clearance",
    technologies: ["C#", ".NET 8", "REST APIs", "DB2", "SSIS", "SSMS", "Azure DevOps"],
    bullets: [
      "Rewrote a legacy enterprise application using C# and .NET 8, modernizing the codebase and improving maintainability.",
      "Developed unit tests to verify functionality and reduce regression issues.",
      "Designed and developed RESTful Web API endpoints that integrated with DB2 stored procedures to retrieve and process application data.",
      "Developed SQL Server stored procedures to retrieve and filter data from large datasets based on business requirements for application features.",
      "Contributed to Azure DevOps CI/CD pipelines, supporting automated builds, testing, and deployment workflows.",
    ],
  },
];

export const education: Education = {
  school: "University of Central Florida",
  degree: "Bachelor of Science, Computer Science",
  graduation: "December 2026",
};

export const leadership: Leadership[] = [
  {
    role: "Workshop Lead",
    organization: "UCF ACM",
    bullets: [
      "Led a workshop designed to prepare Computer Science students for the mandatory Foundation Exam.",
      "Created and delivered presentations covering key exam topics, study strategies, and exam preparation techniques.",
      "Facilitated interactive problem-solving sessions, encouraging active participation and collaboration among students.",
      "Collaborated with faculty and peers to ensure the workshop met academic standards and addressed the needs of participants.",
    ],
  },
];

export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: ["C", "Python", "Java", "JavaScript", "TypeScript", "C#", "SQL"],
  },
  {
    label: "Frameworks & libraries",
    items: [
      "React",
      "Node.js",
      "Next.js",
      "React Native",
      "TensorFlow",
      "OpenCV",
      "NumPy",
      "Pandas",
      ".NET 8",
      "DB2",
    ],
  },
  {
    label: "Platforms & practices",
    items: ["REST APIs", "Azure DevOps", "SQL Server", "Supabase", "ESP32", "C++"],
  },
];

export const about = [
  "I'm a Computer Science student at the University of Central Florida, graduating in December 2026, and a software engineering intern at Humana Government Business, where I work on .NET 8 services, REST APIs, and the stored procedures behind them.",
  "Outside of work I build things that cross boundaries: a drone that follows what its camera sees, a GAN trained on financial data at a hackathon, a sensor-driven plant monitor on an ESP32, and an NFC payment-routing prototype. I like problems where software has to meet something real, whether that's a legacy codebase, a camera feed, or a breadboard.",
  "I've also led teams and taught. I led a team of more than ten on the drone project and ran an ACM workshop preparing students for UCF's Foundation Exam.",
];
