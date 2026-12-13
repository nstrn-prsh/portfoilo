/**
 * Content panels — glassmorphism overlays shown when a hotspot/object is
 * clicked or when the character arrives at an area. Content is data-driven
 * from src/data/world.ts (the CV).
 */

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Mail, MapPin, Sparkles } from 'lucide-react'
import { GithubIcon, GitlabIcon, LinkedinIcon } from './BrandIcons'
import { useJourneyUI } from '@/store/journey'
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
  type ExperienceEntry,
} from '@/data/world'

// ------------------------------------------------------------------- helpers

function StackTags({ stack }: { stack: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {stack.map((s) => (
        <span
          key={s}
          className="px-2 py-0.5 text-[11px] rounded-full bg-white/10 text-sky-100 border border-white/15"
        >
          {s}
        </span>
      ))}
    </div>
  )
}

function ProjectCard({ project }: { project: ProjectEntry }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/10 p-4">
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold text-white">{project.name}</h4>
        {project.highlight && (
          <span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
            {project.highlight}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{project.shortDescription}</p>
      {project.features && (
        <ul className="mt-2 grid gap-1 text-[13px] text-slate-300">
          {project.features.map((f) => (
            <li key={f} className="flex gap-2">
              <span className="text-teal-300 mt-0.5">▸</span>
              {f}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3">
        <StackTags stack={project.stack} />
      </div>
    </div>
  )
}

function ExperiencePanel({ exp }: { exp: ExperienceEntry }) {
  return (
    <div className="space-y-3">
      {exp.projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
      {exp.extra && (
        <p className="text-sm text-slate-300 border-l-2 border-teal-400/50 pl-3">{exp.extra}</p>
      )}
    </div>
  )
}

// -------------------------------------------------------------- panel bodies

function WelcomeBody() {
  return (
    <div className="space-y-4">
      <p className="text-slate-200 leading-relaxed">{profile.intro}</p>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { k: 'Experience', v: profile.yearsExperience + ' yrs' },
          { k: 'Focus', v: 'React · TS' },
          { k: 'Based in', v: 'Tehran' },
        ].map((f) => (
          <div key={f.k} className="rounded-lg bg-white/5 border border-white/10 p-3">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">{f.k}</div>
            <div className="text-sm font-semibold text-white mt-0.5">{f.v}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-slate-400 mb-2">Languages</div>
        <div className="flex flex-wrap gap-2">
          {languageSkills.map((l) => (
            <span
              key={l.name}
              className="text-[12px] px-2.5 py-1 rounded-full bg-teal-400/10 border border-teal-300/25 text-teal-100"
            >
              {l.name} · {l.level}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function SkillsBody() {
  return (
    <div className="space-y-4">
      {skillGroups.map((g) => (
        <div key={g.id}>
          <div className="text-xs uppercase tracking-wide text-sky-300/80 mb-1.5">{g.label}</div>
          <StackTags stack={g.items} />
        </div>
      ))}
    </div>
  )
}

function FreelanceBody() {
  return (
    <div className="space-y-3">
      {freelanceProjects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  )
}

function AchievementsBody() {
  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs uppercase tracking-wide text-amber-300/90 mb-2">Awards</div>
        <ul className="space-y-2">
          {awards.map((a) => (
            <li key={a.year + a.title} className="rounded-lg bg-white/5 border border-white/10 p-3">
              <div className="flex items-baseline gap-2">
                <span className="text-amber-300 text-sm font-mono">{a.year}</span>
                <span className="text-white font-medium text-sm">{a.title}</span>
              </div>
              {a.detail && <p className="mt-1 text-[13px] text-slate-300">{a.detail}</p>}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-sky-300/80 mb-2">Education</div>
        <div className="rounded-lg bg-white/5 border border-white/10 p-3">
          <div className="text-white font-medium text-sm">{education.degree}</div>
          <div className="text-slate-300 text-[13px]">
            {education.school} · {education.period}
          </div>
          <ul className="mt-2 grid gap-1 text-[13px] text-slate-300">
            {education.facts.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-teal-300">▸</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-slate-400 mb-2">Internship</div>
        <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-[13px] text-slate-300">
          <span className="text-white font-medium">{internship.company}</span> — {internship.role},{' '}
          {internship.period}. {internship.project}
          <div className="mt-2">
            <StackTags stack={internship.stack} />
          </div>
        </div>
      </div>
    </div>
  )
}

function ContactBody() {
  const links = [
    { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
    { icon: GithubIcon, label: profile.github.label, href: profile.github.url },
    { icon: LinkedinIcon, label: profile.linkedin.label, href: profile.linkedin.url },
    { icon: GitlabIcon, label: profile.gitlab.label, href: profile.gitlab.url },
  ]
  return (
    <div className="space-y-4">
      <p className="text-slate-200 leading-relaxed">
        Thanks for touring my world. If anything here resonates — banking platforms at 15M+ scale,
        design systems, or creative 3D web experiences — I&apos;d love to talk.
      </p>
      <div className="grid gap-2">
        {links.map(({ icon: Icon, label, href }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-4 py-3 hover:bg-white/10 hover:border-teal-300/40 transition-colors"
          >
            <Icon className="w-4 h-4 text-teal-300 shrink-0" />
            <span className="text-sm text-slate-100 truncate">{label}</span>
          </a>
        ))}
      </div>
      <div className="flex items-center gap-2 text-[13px] text-slate-400">
        <MapPin className="w-3.5 h-3.5" />
        {profile.location}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ registry

const PANEL_BODIES: Record<string, { title: string; subtitle?: string; body: React.ReactNode }> = {
  // area-level panels (opened by clicking the area's ground/beacon)
  welcome: { title: 'Welcome', subtitle: profile.title, body: <WelcomeBody /> },
  skills: { title: 'The Rolling Hills', subtitle: 'How I build', body: <SkillsBody /> },
  tata: {
    title: `${tataExperience.company}`,
    subtitle: `${tataExperience.role} · ${tataExperience.period}`,
    body: <ExperiencePanel exp={tataExperience} />,
  },
  avihang: {
    title: `${avihangExperience.company}`,
    subtitle: `${avihangExperience.role} · ${avihangExperience.period}`,
    body: <ExperiencePanel exp={avihangExperience} />,
  },
  freelance: { title: 'Wildflower Meadow', subtitle: 'Freelance & independent work', body: <FreelanceBody /> },
  achievements: { title: 'The Verdant Valley', body: <AchievementsBody /> },
  contact: { title: "Let's build something", body: <ContactBody /> },

  // per-object panels (hotspots)
  'skills-core': { title: 'Core', body: <SkillsBody /> },
  'skills-frontend': { title: 'Frontend', body: <SkillsBody /> },
  'skills-architecture': { title: 'Architecture', body: <SkillsBody /> },
  'skills-testing': { title: 'Testing & Tools', body: <SkillsBody /> },
  'skills-other': { title: 'Other', body: <SkillsBody /> },
  'tata-baharestan': {
    title: 'Baharestan',
    subtitle: tataExperience.projects[0].shortDescription,
    body: <ProjectCard project={tataExperience.projects[0]} />,
  },
  'tata-porsan': {
    title: 'TATA Questionary (Porsan)',
    body: <ProjectCard project={tataExperience.projects[1]} />,
  },
  'tata-portal': {
    title: 'Portal',
    body: <ProjectCard project={tataExperience.projects[2]} />,
  },
  'tata-design-system': {
    title: 'Design System',
    body: <ProjectCard project={tataExperience.projects[3]} />,
  },
  'tata-negarestan': {
    title: 'Negarestan',
    body: <ProjectCard project={tataExperience.projects[4]} />,
  },
  'avi-eprescription': {
    title: 'Electronic Prescription',
    body: <ProjectCard project={avihangExperience.projects[0]} />,
  },
  'avi-panels': {
    title: 'Health Panels',
    body: <ProjectCard project={avihangExperience.projects[1]} />,
  },
  'avi-prepayment': {
    title: 'Prepayment · Electronic Contract',
    body: <ProjectCard project={avihangExperience.projects[2]} />,
  },
  'avi-task': {
    title: 'Task Management System',
    body: <ProjectCard project={avihangExperience.projects[3]} />,
  },
  'avi-ui-library': {
    title: 'UI Library',
    body: <ProjectCard project={avihangExperience.projects[4]} />,
  },
  'free-dongchi': {
    title: 'DongChi',
    body: <ProjectCard project={freelanceProjects[0]} />,
  },
  'free-convose': {
    title: 'Convose',
    body: <ProjectCard project={freelanceProjects[1]} />,
  },
  'free-other': {
    title: 'More freelance work',
    body: (
      <div className="space-y-3">
        {freelanceProjects.slice(2).map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    ),
  },
  'ach-awards': { title: 'Awards', body: <AchievementsBody /> },
  'ach-education': { title: 'Education', body: <AchievementsBody /> },
}

// --------------------------------------------------------------------- shell

export function ContentPanels() {
  const openPanelId = useJourneyUI((s) => s.openPanelId)
  const openPanel = useJourneyUI((s) => s.openPanel)
  const activeArea = useJourneyUI((s) => s.activeArea)

  // Auto-open the area's drawer whenever the character ARRIVES somewhere
  // (activeArea change, including the welcome stop on entering the world).
  // Closing keeps it closed until the next arrival; hotspots and the HUD
  // button can reopen any drawer at any time.
  useEffect(() => {
    openPanel(activeArea)
  }, [activeArea, openPanel])

  // Escape closes the drawer.
  useEffect(() => {
    if (!openPanelId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openPanel(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openPanelId, openPanel])

  // One-time teach-back: after the visitor closes a drawer for the first
  // time, briefly point at the glowing hotspots so they know drawers can be
  // reopened anywhere in the world.
  const [showHotspotHint, setShowHotspotHint] = useState(false)
  const hintShown = useRef(false)
  const closePanel = useCallback(() => {
    openPanel(null)
    if (!hintShown.current) {
      hintShown.current = true
      setShowHotspotHint(true)
    }
  }, [openPanel])
  useEffect(() => {
    if (!showHotspotHint) return
    const t = setTimeout(() => setShowHotspotHint(false), 5500)
    return () => clearTimeout(t)
  }, [showHotspotHint])

  const panel = openPanelId ? PANEL_BODIES[openPanelId] : null

  return (
    <>
      {/* Floating drawer — deliberately NOT a full-screen backdrop: the world
          stays visible and clickable, so hotspots can be used while a drawer
          is open (clicking another hotspot swaps the content, clicking empty
          ground closes via the Canvas onPointerMissed hook). */}
      <div className="pointer-events-none fixed inset-0 z-40">
        <AnimatePresence>
          {panel && (
            <motion.aside
              role="dialog"
              aria-label={panel.title}
              className="pointer-events-auto absolute right-3 left-3 top-3 bottom-3 w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-slate-900/85 backdrop-blur-xl shadow-2xl p-5 sm:left-auto sm:p-6"
              initial={{ x: '110%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '110%', opacity: 0 }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-white">{panel.title}</h3>
                  {panel.subtitle && (
                    <p className="mt-0.5 text-sm text-slate-400">{panel.subtitle}</p>
                  )}
                </div>
                <button
                  onClick={closePanel}
                  aria-label="Close panel"
                  className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-5">{panel.body}</div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* teach-back hint (first manual close only) */}
      <AnimatePresence>
        {showHotspotHint && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="pointer-events-none fixed bottom-24 left-1/2 z-40 -translate-x-1/2 flex items-center gap-2 rounded-full bg-slate-900/80 backdrop-blur-md border border-teal-300/25 px-4 py-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-teal-300 shrink-0" aria-hidden />
            <span className="text-[12px] text-slate-200 whitespace-nowrap">
              Glowing diamonds reopen these drawers — click one anytime
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}