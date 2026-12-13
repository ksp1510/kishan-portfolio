import type { ReactNode } from "react";
import GuideDock from "@/guide/GuideDock";
import GuideProvider from "@/guide/GuideProvider";
import HeroGuide from "@/guide/HeroGuide";
import { certifications, education, experience, profile, type Project, projects, publications, skills } from "@/content";

const nav = [
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export default function Home() {
  return (
    <GuideProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto max-w-5xl px-5 sm:px-8">
        <Hero />
        <Projects />
        <Experience />
        <Education />
        <Skills />
        <Contact />
      </main>
      <footer className="mx-auto max-w-5xl px-5 py-10 text-sm text-muted sm:px-8">
        © {new Date().getFullYear()} {profile.name}
      </footer>
      <GuideDock />
    </GuideProvider>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 sm:flex-nowrap sm:px-8">
        <a href="#main" className="whitespace-nowrap font-semibold tracking-tight">
          {profile.shortName}
        </a>
        <nav aria-label="Sections" className="-mx-2 w-full overflow-x-auto sm:mx-0 sm:-mr-2 sm:w-auto">
          <ul className="flex justify-between text-[13px] text-muted sm:justify-start sm:gap-1 sm:text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="block whitespace-nowrap rounded-md px-1.5 py-1.5 hover:bg-border/60 hover:text-foreground sm:px-2">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section aria-labelledby="intro" className="grid items-center gap-8 py-12 sm:py-20 lg:grid-cols-[1fr_auto] lg:gap-12">
      <div>
        <p className="font-mono text-sm text-accent">
          {profile.role} · {profile.location}
        </p>
        <h1 id="intro" className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
          {profile.name}
        </h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed sm:text-2xl">{profile.headline}</p>
        <div className="mt-6 max-w-2xl space-y-3 leading-relaxed text-muted">
          {profile.summary.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#projects" className="rounded-md bg-accent px-4 py-2 font-medium text-background hover:opacity-90">
            See my work
          </a>
          <a href={`mailto:${profile.email}`} className="rounded-md border border-border px-4 py-2 font-medium hover:bg-border/50">
            Email me
          </a>
          {profile.links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-md border border-border px-4 py-2 font-medium hover:bg-border/50">
              {l.label}
            </a>
          ))}
        </div>
      </div>
      <HeroGuide />
    </section>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-border py-16">
      <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Tags({ items, label }: { items: string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-foreground">
          {t}
        </li>
      ))}
    </ul>
  );
}

function Projects() {
  const [featured, ...rest] = projects;
  return (
    <Section id="projects" title="Selected projects" intro="Products I've designed and built end to end, for myself, an employer and a client.">
      <ProjectCard project={featured} featured />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {rest.map((p) => (
          <ProjectCard key={p.name} project={p} />
        ))}
      </div>
    </Section>
  );
}

function ProjectCard({ project: p, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <article
      aria-labelledby={`project-${slug(p.name)}`}
      className={`flex flex-col rounded-xl border border-border bg-surface p-6 ${featured ? "md:p-8" : ""}`}
    >
      <p className="font-mono text-xs text-muted">{p.context}</p>
      <h3 id={`project-${slug(p.name)}`} className={`mt-2 font-semibold tracking-tight ${featured ? "text-2xl" : "text-xl"}`}>
        {p.name}
      </h3>
      <p className="mt-1 text-accent">{p.tagline}</p>
      <p className="mt-3 leading-relaxed text-muted">{p.description}</p>
      <ul className={`mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-accent ${featured ? "md:columns-2 md:gap-10 md:[&>li]:break-inside-avoid" : ""}`}>
        {p.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="mt-5">
        <Tags items={p.stack} label={`${p.name} technologies`} />
      </div>
      {(p.repo || p.link) && (
        <div className="mt-auto flex flex-wrap gap-4 pt-5 text-sm font-medium">
          {p.repo && (
            <a href={p.repo} className="text-accent underline-offset-4 hover:underline">
              Code on GitHub<span className="sr-only"> for {p.name}</span> →
            </a>
          )}
          {p.link && (
            <a href={p.link.href} className="text-accent underline-offset-4 hover:underline">
              {p.link.label}
              <span className="sr-only"> for {p.name}</span> →
            </a>
          )}
        </div>
      )}
    </article>
  );
}

function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-10">
        {experience.map((job) => (
          <li key={`${job.company}-${job.period}`} className="grid gap-2 sm:grid-cols-[11rem_1fr] sm:gap-8">
            <p className="font-mono text-sm text-muted">{job.period}</p>
            <div>
              <h3 className="text-lg font-semibold">
                {job.role} <span className="text-muted">·</span> <span className="text-accent">{job.company}</span>
              </h3>
              <p className="text-sm text-muted">{job.location}</p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-accent">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Education() {
  return (
    <Section id="education" title="Education and credentials">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">Education</h3>
          <ul className="mt-4 space-y-5">
            {education.map((e) => (
              <li key={e.school}>
                <p className="font-semibold">{e.credential}</p>
                <p className="text-accent">{e.school}</p>
                <p className="text-sm text-muted">
                  {e.location} · {e.period}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-10">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">Certification</h3>
            <ul className="mt-4 space-y-3">
              {certifications.map((c) => (
                <li key={c.name}>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-muted">
                    {c.issuer} · {c.year}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">Publication</h3>
            <ul className="mt-4 space-y-3">
              {publications.map((p) => (
                <li key={p.title}>
                  <a href={p.href} className="font-semibold underline-offset-4 hover:text-accent hover:underline">
                    {p.title}
                  </a>
                  <p className="text-sm text-muted">{p.venue}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Skills() {
  return (
    <Section id="skills" title="Skills">
      <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s) => (
          <div key={s.group}>
            <dt className="text-sm font-semibold uppercase tracking-wider text-muted">{s.group}</dt>
            <dd className="mt-2 leading-relaxed">{s.items.join(" · ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function Contact() {
  return (
    <Section id="contact" title="Let's talk">
      <p className="max-w-2xl text-lg leading-relaxed">
        I&apos;m open to full-stack and back-end roles. The quickest way to reach me is by email.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={`mailto:${profile.email}`} className="text-lg font-medium text-accent underline-offset-4 hover:underline">
          {profile.email}
        </a>
        {profile.links.map((l) => (
          <a key={l.href} href={l.href} className="font-medium underline-offset-4 hover:underline">
            {l.label}
          </a>
        ))}
      </div>
    </Section>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
