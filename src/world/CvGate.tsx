/**
 * CvGate — CV-first landing screen.
 *
 * Renders the full resume (from src/data/world.ts) as a clean, readable
 * document with a persistent "Let's Explore My World" call-to-action. The 3D world
 * pre-warms behind this overlay; starting simply fades the gate away.
 *
 * Reopened anytime via the HUD "View CV" button.
 */

'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Compass, Mail, MapPin, Phone, Printer } from 'lucide-react'
import Image from 'next/image'
import {
  profile,
  languageSkills,
  skillGroups,
  tataExperience,
  avihangExperience,
  freelanceProjects,
  awards,
  education,
  internship,
  type ProjectEntry,
} from '@/data/world'
import { useJourneyUI } from '@/store/journey'
import { GithubIcon, GitlabIcon, LinkedinIcon } from './ui/BrandIcons'

function GetStartedButton({ big = false }: { big?: boolean }) {
  const start = useJourneyUI((s) => s.start)
  return (
    <button
      onClick={start}
      className={
        'group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-teal-500 to-sky-500 font-semibold text-white shadow-lg shadow-teal-500/25 transition-transform hover:scale-[1.04] active:scale-95 ' +
        (big ? 'px-8 py-4 text-base' : 'px-3 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-[13px]')
      }
    >
      <Compass className={big ? 'h-5 w-5' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'} aria-hidden />
      <span className="hidden sm:inline">Explore My World</span>
      <span className="sm:hidden">Explore</span>
      <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
    </button>
  )
}

function Section({
  kicker,
  title,
  children,
}: {
  kicker: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-10">
      <div className="text-[11px] uppercase tracking-[0.25em] text-teal-600">{kicker}</div>
      <h2 className="mt-1 text-2xl font-semibold text-slate-900">{title}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}

function ProjectCard({ p }: { p: ProjectEntry }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{p.name}</h3>
        {p.highlight && (
          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800">
            {p.highlight}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-600">{p.shortDescription}</p>
      {p.features && (
        <ul className="mt-2 grid gap-1 text-[13px] text-slate-600">
          {p.features.map((f) => (
            <li key={f}>▸ {f}</li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
            {s}
          </span>
        ))}
      </div>
    </article>
  )
}

function ExperienceHeader({
  company,
  role,
  period,
  context,
}: {
  company: string
  role: string
  period: string
  context: string
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white/60 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-semibold text-slate-900">{company}</h3>
        <span className="font-mono text-xs text-slate-500">{period}</span>
      </div>
      <div className="text-sm text-teal-700">{role}</div>
      <p className="mt-1 text-[13px] text-slate-600">{context}</p>
    </div>
  )
}

export function CvGate() {
  const reduce = useReducedMotion()
  const contactLinks = [
    { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
    { icon: GithubIcon, label: profile.github.label, href: profile.github.url },
    { icon: GitlabIcon, label: profile.gitlab.label, href: profile.gitlab.url },
    { icon: LinkedinIcon, label: profile.linkedin.label, href: profile.linkedin.url },
  ]

  return (
    <motion.div
      className="fixed inset-0 z-40 overscroll-contain overflow-y-auto bg-gradient-to-b from-sky-50 to-amber-50 text-slate-800"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.5, ease: 'easeOut' }}
    >
      {/* sticky action bar */}
      <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold text-slate-900 sm:text-sm">{profile.name}</div>
            <div className="truncate text-[10px] text-slate-500 sm:text-[11px]">{profile.title}</div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href="/Nastaran_Poursharif_mern_CV.pdf"
              download
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-700 transition-colors hover:border-teal-300 hover:text-teal-700 sm:px-3 sm:text-[12px]"
            >
              <Printer className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden />
              <span className="hidden sm:inline">Print CV</span>
            </a>
            <GetStartedButton />
          </div>
        </div>
      </div>

      {/* hero */}
      <header className="mx-auto max-w-3xl px-5 pt-8 pb-6 sm:px-6 sm:pt-10">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <Image
            src="/profile-photo.jpg"
            alt={profile.name}
            width={160}
            height={160}
            className="w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover object-[60%_30%] border-4 border-teal-200 shadow-lg shrink-0"
          />
          <div className="text-center sm:text-left min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">{profile.name}</h1>
            <p className="mt-1 text-base sm:text-lg text-slate-600">{profile.title}</p>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
              {profile.tagline} · {profile.location}
            </p>
          </div>
        </div>
        <p className="mt-4 sm:mt-5 text-sm sm:text-base leading-relaxed text-slate-700">{profile.intro}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {contactLinks.map(({ icon: Icon, label, href }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-teal-300"
            >
              <Icon className="h-3.5 w-3.5 text-teal-600" aria-hidden />
              {label}
            </a>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {languageSkills.map((l) => (
            <span
              key={l.name}
              className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs text-teal-800"
            >
              {l.name} · {l.level}
            </span>
          ))}
        </div>
      </header>

      {/* skills */}
      <Section kicker="01 · Skills" title="" >
        {skillGroups.map((g) => (
          <div key={g.id}>
            <div className="mb-1.5 text-xs uppercase tracking-wide text-slate-500">{g.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </Section>

      {/* experience */}
      <Section kicker="02 · Experience" title="" >
        <ExperienceHeader
          company={tataExperience.company}
          role={tataExperience.role}
          period={tataExperience.period}
          context={tataExperience.context}
        />
        {tataExperience.projects.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
        {tataExperience.extra && (
          <p className="rounded-lg bg-teal-50 px-4 py-3 text-[13px] text-teal-900">
            🤝 {tataExperience.extra}
          </p>
        )}

        <ExperienceHeader
          company={avihangExperience.company}
          role={avihangExperience.role}
          period={avihangExperience.period}
          context={avihangExperience.context}
        />
        {avihangExperience.projects.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </Section>

      <Section kicker="03 · Freelance"  title="" >
        {freelanceProjects.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </Section>

      <Section kicker="04 · Awards & Education" title="" >
        <ul className="grid gap-2">
          {awards.map((a) => (
            <li key={a.year + a.title} className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-sm text-amber-600">{a.year}</span>
                <span className="text-sm font-medium text-slate-900">{a.title}</span>
              </div>
              {a.detail && <p className="mt-1 text-[13px] text-slate-600">{a.detail}</p>}
            </li>
          ))}
        </ul>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="font-medium text-slate-900">{education.degree}</div>
          <div className="text-sm text-slate-600">
            {education.school} · {education.period}
          </div>
          <ul className="mt-2 grid gap-1 text-[13px] text-slate-600">
            {education.facts.map((f) => (
              <li key={f}>▸ {f}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-[13px] text-slate-600">
          <span className="font-medium text-slate-900">{internship.company}</span> — {internship.role},{' '}
          {internship.period}. {internship.project}
        </div>
      </Section>

      {/* closing CTA */}
      <section className="mx-auto max-w-3xl px-6 pb-24 pt-6 text-center">
        <div className="rounded-2xl border border-teal-200/70 bg-white/70 p-8 shadow-sm">
          <div className="text-[11px] uppercase tracking-[0.25em] text-teal-600">
            Interactive version
          </div>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            Prefer a walk over a read?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Step into a low-poly world where every area of this CV becomes a real place.
          </p>
          <div className="mt-6">
            <GetStartedButton big />
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 text-[12px] text-slate-500">
            <MapPin className="h-3.5 w-3.5" aria-hidden /> You can come back to this CV anytime
          </div>
        </div>
      </section>
    </motion.div>
  )
}
