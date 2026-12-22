import { certifications, education, experience, profile, projects, realUse, skills } from "@/content";

/**
 * What the avatar says on the tour, one entry per stop, in order.
 * Edit the text freely; `target` must match an element id on the page
 * ("top" scrolls back to the start). On the road tour, each stop is a signboard
 * whose words come from content.ts, so they stay in step with the page.
 */

/** "look" shows something on the right of the screen; "look-left" is the same, mirrored. */
export type Gesture = "idle" | "greet" | "wave" | "look" | "look-left";

export type SignLine = { text: string; meta?: string; stamp?: string };
export type Sign = { heading: string; lines: SignLine[] };

export type TourStop = {
  target: string;
  title: string;
  text: string;
  gesture: Gesture;
  sign: Sign;
};

const featured = projects[0];
const shortSchool = (credential: string) => credential.split(",")[0];

export const welcome = "Hi, I'm Kishan, or at least a 3D version of me. Want me to show you around?";

export const tour: TourStop[] = [
  {
    target: "top",
    title: "Hello",
    gesture: "greet",
    sign: {
      heading: profile.name,
      lines: [{ text: profile.role }, { text: profile.location }, { text: "Java, Spring Boot, TypeScript, AWS" }],
    },
    text: "I'm a full-stack developer in Anand, India, mostly Java and Spring Boot behind TypeScript front ends, running on AWS. Give me a minute and I'll walk you through my work.",
  },
  {
    target: "ledger-title",
    title: "Built for real businesses",
    gesture: "look",
    sign: {
      heading: "Built for real businesses",
      lines: realUse.map((r) => ({ text: r.project, meta: r.year, stamp: r.stamp })),
    },
    text: "These three are used by real businesses. The loan tracker saves a lending office about ten hours a week, the waitlist screens patients for a midwifery practice, and the meeting recorder transcribes my colleagues' calls in Gujarati and English.",
  },
  {
    target: "projects",
    title: "Projects",
    gesture: "look",
    sign: {
      heading: featured.name,
      lines: [{ text: featured.tagline }, { text: "English, Gujarati and Hindi" }, { text: featured.context }],
    },
    text: "These are things I've built end to end. Verse Studio is the one I'm proudest of: a writing studio for poets in three languages, with an AI companion that never takes over their voice.",
  },
  {
    target: "project-meeting-recorder",
    title: "More projects",
    gesture: "idle",
    sign: {
      heading: "More projects",
      lines: projects.slice(1).map((p) => ({ text: p.name })),
    },
    text: "Below it: a meeting recorder my colleagues now use, a job search tracker, an internal lending tool, a sign-in SDK for eight front-end stacks, a plugin for a real client, and my published capstone.",
  },
  {
    target: "experience",
    title: "Experience",
    gesture: "idle",
    sign: {
      heading: "Experience",
      lines: experience.map((j) => ({ text: `${j.role}, ${j.company}`, meta: j.period.replace(/ – /, "–") })),
    },
    text: "Today I'm a CRM developer at Extendrum Infotech, building Microsoft Dynamics portals for US clients. Before that: two years as a full-stack developer at Next Level Soft, and a stint inside a lending business, which is where the loan tracker came from.",
  },
  {
    target: "education",
    title: "Education",
    gesture: "idle",
    sign: {
      heading: "Education",
      lines: [
        ...education.map((e) => ({ text: `${e.school}: ${shortSchool(e.credential)}`, meta: e.period.replace(/ – /, "–") })),
        ...certifications.map((c) => ({ text: c.name, stamp: "certified" })),
      ],
    },
    text: "I studied computer science in India, then software and database development at Lambton College in Toronto, and I earned the AWS Certified Developer certification along the way.",
  },
  {
    target: "skills",
    title: "Skills",
    gesture: "look",
    sign: {
      heading: "Skills",
      lines: skills.slice(0, 5).map((g) => ({ text: g.items.slice(0, 3).join(", "), meta: g.group })),
    },
    text: "Here's the toolkit. Day to day that means Spring Boot on the back end, Angular, React or Next.js on the front, and AWS underneath.",
  },
  {
    target: "contact",
    title: "Let's talk",
    gesture: "wave",
    sign: {
      heading: "Let's talk",
      lines: [{ text: "Open to full-stack and back-end roles" }, { text: "Leave me a note in the form" }],
    },
    text: "That's the end of the road. I'm open to full-stack and back-end roles. Leave me a note in the form below and I'll write back. Thanks for walking with me!",
  },
];
