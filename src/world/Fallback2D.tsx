/**
 * Fallback2D — intentionally-designed vertical experience for devices
 * without WebGL (or when the user prefers a lighter page). Same content,
 * same narrative order, no 3D.
 */

'use client'

import { Mail, MapPin, FileText } from 'lucide-react'
import { useJourneyUI } from '@/store/journey'
import { GithubIcon, GitlabIcon, LinkedinIcon } from './ui/BrandIcons'
import {
  profile,
  skillGroups,
  tataExperience,
  avihangExperience,
  freelanceProjects,
  awards,
  education,
  languageSkills,
  internship,
  type ProjectEntry,
} from '@/data/world'

function Section({
  id,
  kicker,
  title,
  children,
}: {
  id: string
  kicker: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="mx-auto max-w-3xl px-6 py-14">
      <div className="text-[11px] uppercase tracking-[0.25em] text-teal-600">{kicker}</div>
      <h2 className="mt-1 text-2xl font-semibold text-slate-900">{title}</h2>
      <div className="mt-6 space-y-4">{children}</div>
    </section>
  )
}

function Card({ p }: { p: ProjectEntry }) {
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

export function Fallback2D() {
  const setCvOpen = useJourneyUI((s) => s.setCvOpen)
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-amber-50 text-slate-800">
      {/* back to the CV */}
      <button
        onClick={() => setCvOpen(true)}
        className="fixed top-4 right-4 z-30 flex items-center gap-2 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/10 px-3.5 py-2 text-[12px] text-slate-200 transition-colors hover:bg-slate-900/80 hover:text-white"
      >
        <FileText className="h-3.5 w-3.5 text-teal-300" aria-hidden />
        View CV
      </button>

      {/* Hero */}
      <header className="mx-auto max-w-3xl px-6 pt-20 pb-10">
        <p className="text-[11px] uppercase tracking-[0.25em] text-teal-600">Portfolio world · 2D edition</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900">{profile.name}</h1>
        <p className="mt-2 text-lg text-slate-600">{profile.title}</p>
        <p className="mt-4 max-w-xl leading-relaxed text-slate-700">{profile.intro}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {languageSkills.map((l) => (
            <span key={l.name} className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs text-teal-800">
              {l.name} · {l.level}
            </span>
          ))}
        </div>
      </header>

      <Section id="skills" kicker="Area 02" title="The Rolling Hills">
        {skillGroups.map((g) => (
          <div key={g.id}>
            <div className="mb-1.5 text-xs uppercase tracking-wide text-slate-500">{g.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <span key={s} className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-xs text-slate-700">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section id="tata" kicker="Area 03" title={`${tataExperience.company} — ${tataExperience.period}`}>
        <p className="text-sm text-slate-600">{tataExperience.context}</p>
        {tataExperience.projects.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </Section>

      <Section id="avihang" kicker="Area 04" title={`${avihangExperience.company} — ${avihangExperience.period}`}>
        <p className="text-sm text-slate-600">{avihangExperience.context}</p>
        {avihangExperience.projects.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </Section>

      <Section id="freelance" kicker="Area 05" title="Wildflower Meadow — Freelance">
        {freelanceProjects.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </Section>

      <Section id="achievements" kicker="Area 06" title="The Verdant Valley">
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
          <div className="text-sm text-slate-600">{education.school} · {education.period}</div>
          <ul className="mt-2 grid gap-1 text-[13px] text-slate-600">
            {education.facts.map((f) => (
              <li key={f}>▸ {f}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-[13px] text-slate-600">
          <span className="font-medium text-slate-900">{internship.company}</span> — {internship.role}, {internship.period}. {internship.project}
        </div>
      </Section>

      <Section id="contact" kicker="Area 07" title="The Last Pier">
        <p className="text-slate-700">Thanks for touring my world — let&apos;s build something together.</p>
        <div className="grid gap-2">
          {[
            { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
            { icon: GithubIcon, label: profile.github.label, href: profile.github.url },
            { icon: LinkedinIcon, label: profile.linkedin.label, href: profile.linkedin.url },
            { icon: GitlabIcon, label: profile.gitlab.label, href: profile.gitlab.url },
          ].map(({ icon: Icon, label, href }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:border-teal-300 transition-colors"
            >
              <Icon className="h-4 w-4 text-teal-600" />
              <span className="text-sm text-slate-800">{label}</span>
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <MapPin className="h-3.5 w-3.5" /> {profile.location}
        </div>
      </Section>
    </div>
  )
}