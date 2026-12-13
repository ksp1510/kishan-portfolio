/**
 * What the avatar says on the tour, one entry per stop, in order.
 * Edit the text freely; `target` must match an element id on the page
 * ("top" scrolls back to the start).
 */

export type Gesture = "idle" | "greet" | "wave" | "look";

export type TourStop = {
  target: string;
  title: string;
  text: string;
  gesture: Gesture;
};

export const welcome = "Hi, I'm Kishan, or at least a 3D version of me. Want me to show you around?";

export const tour: TourStop[] = [
  {
    target: "top",
    title: "Hello",
    gesture: "greet",
    text: "I'm a full-stack developer in Toronto, mostly Java and Spring Boot behind TypeScript front ends, running on AWS. Give me a minute and I'll walk you through my work.",
  },
  {
    target: "projects",
    title: "Projects",
    gesture: "look",
    text: "These are things I've built end to end. Verse Studio is the one I'm proudest of: a writing studio for poets in three languages, with an AI companion that never takes over their voice.",
  },
  {
    target: "project-careertrackr",
    title: "More projects",
    gesture: "idle",
    text: "Below it: a job search tracker, an internal lending tool, a sign-in SDK for six frameworks, a plugin for a real client, and my published capstone. Every card links to its code.",
  },
  {
    target: "experience",
    title: "Experience",
    gesture: "idle",
    text: "Most of my engineering experience is two years as a full-stack developer at Next Level Soft. After that I worked inside a lending business, which is where the loan tracker came from.",
  },
  {
    target: "education",
    title: "Education",
    gesture: "idle",
    text: "I studied computer science in India, then software and database development at Lambton College here in Toronto. I'm an AWS Certified Developer too.",
  },
  {
    target: "skills",
    title: "Skills",
    gesture: "look",
    text: "Here's the toolkit. Day to day that means Spring Boot on the back end, Angular, React or Next.js on the front, and AWS underneath.",
  },
  {
    target: "contact",
    title: "Let's talk",
    gesture: "wave",
    text: "That's the tour. I'm open to full-stack and back-end roles, and email is the quickest way to reach me. Thanks for stopping by!",
  },
];
