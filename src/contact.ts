/** Shared by the contact form and its server route. */
export const TOPICS = ["A job opportunity", "A freelance project", "Just saying hi"] as const;
export type Topic = (typeof TOPICS)[number];
export const LIMITS = { name: 80, email: 160, message: 4000 };
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
