import type { ReactNode } from "react";
import GuideDock from "@/guide/GuideDock";
import GuideProvider from "@/guide/GuideProvider";
import HeroGuide from "@/guide/HeroGuide";
import ContactForm from "@/components/ContactForm";
import Stamp from "@/components/Stamp";
import { SITE_URL } from "@/site";
import { certifications, education, experience, profile, type Project, projects, publications, realUse, skills } from "@/content";

const nav = [
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

/**
 * Tells search engines who this page is about, so a search for the name finds the site and
 * the profiles that belong with it. Built from the same content the page shows.
 */
function PersonData() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.shortName,
    url: SITE_URL,
    jobTitle: profile.role,
    description: profile.headline,
    address: { "@type": "PostalAddress", addressLocality: profile.location.split(",")[0], addressCountry: "IN" },
    worksFor: { "@type": "Organization", name: experience[0].company },
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
    hasCredential: certifications.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.name })),
    knowsAbout: skills.flatMap((g) => g.items).slice(0, 20),
    sameAs: profile.links.map((l) => l.href),
  };
  // JSON in a script tag: "<" is escaped so no text in it can close the tag early.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />;
}

export default function Home() {
  return (
    <GuideProvider>
      <PersonData />
      <a
        href="#main"
        className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto max-w-6xl px-6 sm:px-16">
        <Hero />
        <Projects />
        <Experience />
        <Education />
        <Skills />
        <Contact />
      </main>
      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted sm:px-16">
        © {new Date().getFullYear()} {profile.name}
      </footer>
      <GuideDock />
    </GuideProvider>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-line bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-6 sm:flex-nowrap sm:px-16">
        <a href="#main" className="flex min-h-11 items-center whitespace-nowrap font-display text-xl font-bold">
          {profile.shortName}
        </a>
        <nav aria-label="Sections" className="-mx-2 w-full overflow-x-auto sm:mx-0 sm:-mr-2 sm:w-auto">
          <ul className="flex justify-between text-[0.9375rem] font-medium sm:justify-start sm:gap-2">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="flex min-h-11 items-center whitespace-nowrap px-2">
                  <span className="ink-link ink-link-quiet">{item.label}</span>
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
    <section aria-labelledby="intro" className="grid items-start gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_360px] lg:gap-14">
      <div>
        <p className="font-semibold text-muted">
          {profile.role}, {profile.location}
        </p>
        <h1 id="intro" className="mt-1 font-display text-[clamp(2.5rem,6vw,4rem)] font-bold leading-[1.02]">
          {profile.name}
        </h1>
        <p className="mt-4 max-w-[38rem] text-[1.3125rem] leading-[1.45]">{profile.headline}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#projects" className="btn">
            See my work
          </a>
          <a href={`mailto:${profile.email}`} className="btn btn-ghost">
            Email me
          </a>
          {profile.links.map((l) => (
            <a key={l.href} href={l.href} className="ink-link">
              {l.label}
            </a>
          ))}
        </div>
        <Ledger />
      </div>
      <HeroGuide />
    </section>
  );
}

/** The first screen's ledger: tools real businesses used, each with its stamp. */
function Ledger() {
  return (
    <section aria-labelledby="ledger-title" className="mt-10 max-w-[40rem] rounded-paper border-[1.5px] border-line bg-surface">
      <h2 id="ledger-title" className="border-b-[1.5px] border-line px-4 py-2.5 font-display text-lg font-semibold sm:px-5">
        Built for real businesses
      </h2>
      <ol>
        {realUse.map((entry) => (
          <li
            key={entry.project}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 border-b border-border px-4 py-3 last:border-0 sm:grid-cols-[4.5rem_1fr_auto] sm:px-5"
          >
            <span className="ledger-date col-start-1 sm:row-span-2">{entry.year}</span>
            <a href={`#project-${slug(entry.project)}`} className="col-start-1 font-display text-[1.3125rem] font-semibold leading-tight transition-colors duration-200 hover:text-accent sm:col-start-2">
              {entry.project}
            </a>
            <span className="col-start-1 text-sm leading-normal text-muted sm:col-start-2">{entry.fact}</span>
            <span className="col-start-2 row-span-3 row-start-1 sm:col-start-3 sm:row-span-2">
              <Stamp>{entry.stamp}</Stamp>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t-[1.5px] border-line py-14 sm:py-16">
      <h2 id={`${id}-title`} className="font-display text-[1.875rem] font-bold leading-[1.15]">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-[38rem] text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Tags({ items, label }: { items: string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.8125rem] font-medium text-foreground">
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
  const use = realUse.find((u) => u.project === p.name);
  return (
    <article
      aria-labelledby={`project-${slug(p.name)}`}
      className={`flex flex-col rounded-paper border-[1.5px] border-line bg-surface p-5 sm:p-6 ${featured ? "md:p-8" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium text-muted">{p.context}</p>
        {use && <Stamp>{use.stamp}</Stamp>}
      </div>
      <h3 id={`project-${slug(p.name)}`} className={`mt-1 font-display font-semibold leading-tight ${featured ? "text-[1.875rem]" : "text-[1.3125rem]"}`}>
        {p.name}
      </h3>
      <p className="mt-1 font-medium">{p.tagline}</p>
      <p className="mt-3 text-muted">{p.description}</p>
      <ul className={`mt-4 list-disc space-y-1.5 pl-5 text-[0.9375rem] leading-relaxed marker:text-muted ${featured ? "md:columns-2 md:gap-10 md:[&>li]:break-inside-avoid" : ""}`}>
        {p.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="mt-5">
        <Tags items={p.stack} label={`${p.name} technologies`} />
      </div>
      {(p.repo || p.link) && (
        <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-5 text-[0.9375rem]">
          {p.repo && (
            <a href={p.repo} className="ink-link">
              Code on GitHub<span className="sr-only"> for {p.name}</span> →
            </a>
          )}
          {p.link && (
            <a href={p.link.href} className="ink-link">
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
      <ol>
        {experience.map((job) => (
          <li
            key={`${job.company}-${job.period}`}
            className="grid gap-1 border-b border-border py-7 first:pt-0 last:border-0 sm:grid-cols-[10.5rem_1fr] sm:gap-8"
          >
            <p className="ledger-date pt-1.5">{job.period}</p>
            <div>
              <h3 className="font-display text-[1.3125rem] font-semibold leading-tight">
                {job.role}, {job.company}
              </h3>
              <p className="text-sm text-muted">{job.location}</p>
              <ul className="mt-3 max-w-[44rem] list-disc space-y-1.5 pl-5 leading-relaxed marker:text-muted">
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
          <h3 className="font-display text-lg font-semibold text-muted">Education</h3>
          <ul className="mt-3 space-y-5">
            {education.map((e) => (
              <li key={e.school}>
                <p className="font-semibold">{e.credential}</p>
                <p>{e.school}</p>
                <p className="text-sm text-muted">
                  {e.location}, <span className="ledger-date">{e.period}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-10">
          <div>
            <h3 className="font-display text-lg font-semibold text-muted">Certification</h3>
            <ul className="mt-3 space-y-3">
              {certifications.map((c) => (
                <li key={c.name}>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-muted">
                    {c.issuer}, <span className="ledger-date">{c.year}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-muted">Publication</h3>
            <ul className="mt-3 space-y-3">
              {publications.map((p) => (
                <li key={p.title}>
                  <a href={p.href} className="ink-link">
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
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s) => (
          <div key={s.group} className="border-t border-border pt-3">
            <dt className="font-display text-lg font-semibold">{s.group}</dt>
            <dd className="mt-1 leading-relaxed text-muted">{s.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function Contact() {
  return (
    <Section id="contact" title="Let's talk">
      <p className="max-w-[38rem] text-[1.3125rem] leading-[1.45]">
        I&apos;m open to full-stack and back-end roles. Leave me a note here and I&apos;ll write back.
      </p>
      <div className="mt-8">
        <ContactForm email={profile.email} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href={`mailto:${profile.email}`} className="ink-link">
          {profile.email}
        </a>
        {profile.links.map((l) => (
          <a key={l.href} href={l.href} className="ink-link">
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
