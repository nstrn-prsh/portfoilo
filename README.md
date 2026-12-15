# Nastaran Poursharif — Portfolio World

A gamified, scroll-driven 3D interactive portfolio. Instead of a conventional page of
sections, you walk a low-poly natural world: scroll (or press arrow keys) and the
character travels along a boardwalk through seven areas, each one a chapter of the
career story — a harbor cove, rolling skill hills, a grand snow-capped mountain, an
Avihang - Salamat Insurancewith a waterfall, a Independent work, a summit peak with trophy cairns,
and the final lakeside pier. Click landmarks to open glassmorphism panels with
CV-accurate details.

## ✨ Features

- **CV-first landing** — the full resume renders as a clean document; a
  "Let's Explore My World" button fades into the pre-warmed 3D world (a "View CV" button
  in the HUD flips back anytime).
- **Scroll-driven 3D journey** — scroll progress maps 1:1 to the character's position
  on a Catmull-Rom spline; the camera glides along its own spline in parallel.
- **Seven themed natural areas** — procedural low-poly terrain, boardwalks, mountains,
  hills, lakes, a waterfall, meadows, pines and snow peaks.
- **Interactive hotspots** — clickable landmarks (skill signs, towers, clinic,
  lighthouse…) open glass panels with projects, skills, awards and education.
- **Auto-opening drawers** — a section's drawer opens itself when the character
  arrives; close it (X, backdrop or Esc) and reopen it anytime via the glowing
  hotspot diamonds.
- **Procedural avatar** — a primitive-built character with a scroll-synced walk cycle;
  no model downloads.
- **Fallbacks & a11y** — automatic 2D page when WebGL is unavailable, full keyboard
  navigation (`Home` / `End` / `PageUp` / `PageDown` / arrows), `prefers-reduced-motion`
  support, semantic landmarks and focusable controls.
- **Performance** — instanced meshes, adaptive quality via `PerformanceMonitor`
  (DPR + shadows drop automatically), client-only canvas mount, static page shell.

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, Cache Components)
- **UI**: React 19, TypeScript (strict)
- **3D**: three.js, @react-three/fiber, @react-three/drei
- **State**: Zustand (low-frequency UI state only) + a plain mutable progress channel
  for 60fps scroll (no React re-renders per frame)
- **Animation**: Framer Motion (DOM/UI), imperative three.js (scene)
- **Styling**: Tailwind CSS 4
- **Icons**: lucide-react + local inline brand SVGs

## 📦 Getting Started

```bash
npm install        # uses the internal registry configured in .npmrc
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve production build
npm run lint       # eslint
```

Debug helpers:

- `/?no3d` — force the 2D fallback (handy for testing without disabling WebGL).
- In development, `window.__world` exposes `{ camera, scene, journey }` for inspection.

## 📁 Project Structure

```
portfolio/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout + metadata
│   │   ├── page.tsx                # Renders <Experience />
│   │   └── globals.css
│   ├── data/
│   │   └── world.ts                # All CV-derived typed content (single source)
│   ├── hooks/
│   │   └── useScrollJourney.ts     # Scroll listener → journey.target, goToArea()
│   ├── store/
│   │   └── journey.ts              # Mutable scroll channel + Zustand UI store
│   └── world/
│       ├── Experience.tsx          # Orchestrator: CV gate, scroll track, canvas, HUD
│       ├── CvGate.tsx              # CV-first landing screen + "Let's Explore My World"
│       ├── layout.ts               # STOPS, path/camera splines — world geometry SSOT
│       ├── WorldCanvas.tsx         # R3F canvas, lights, fog, adaptive quality
│       ├── Fallback2D.tsx          # No-WebGL 2D experience
│       ├── three/
│       │   ├── Character.tsx       # Procedural avatar + walk cycle
│       │   ├── CameraRig.tsx       # Camera glide along cameraCurve
│       │   ├── Terrain.tsx         # Islands, boardwalk, vegetation, ocean (instanced)
│       │   └── Landmarks.tsx       # Per-area landmarks + clickable hotspots
│       └── ui/
│           ├── HUD.tsx             # Nav dots, area caption, scroll hint
│           ├── ContentPanels.tsx   # Hotspot ID → glass panel registry
│           ├── LoadingScreen.tsx   # Coastal preloader
│           └── BrandIcons.tsx      # Github/Gitlab/Linkedin inline SVGs
└── package.json
```

## 🗺 How It Works

1. **Scroll** — `useScrollJourney` writes a normalized target (0–1) into a plain
   module object (`journey`). React never re-renders during scroll.
2. **Journey** — `Character` and `CameraRig` read `journey` inside `useFrame`,
   smoothing toward the target and sampling `pathCurve` / `cameraCurve` from
   `layout.ts`.
3. **Areas** — `STOPS` in `layout.ts` define each area's position and camera offset.
   Active-area detection (for captions and nav dots) runs at low frequency through
   Zustand.
4. **Hotspots** — landmark meshes dispatch panel IDs; `ContentPanels` maps IDs to
   CV-accurate content rendered as glass panels.

To move an area or add one: edit `STOPS` in `src/world/layout.ts`, add a landmark in
`Landmarks.tsx`, and register panel content in `ContentPanels.tsx`. All world geometry
derives from that single file, so the splines, waypoints and scroll mapping can never
drift apart.

## ♿ Accessibility & Fallbacks

- **No WebGL / `?no3d`** → static 2D page with the same content.
- **Keyboard** → `Home`, `End`, `PageUp`, `PageDown`, arrow keys jump between areas.
- **Reduced motion** → walk cycle and camera easing are disabled; DOM animations
  collapse.
- **Screen readers** → nav dots are real buttons with labels; panels are dialogs.

## 📊 Performance Notes

- Everything heavy is instanced (boardwalk planks, palms, rocks, grass, ocean).
- DPR clamped to `[0.75, 1]`; shadows and antialiasing only on high quality.
- `PerformanceMonitor` drops quality automatically on weak GPUs.
- The page shell is statically prerendered; the canvas mounts client-only.

## 📄 License

MIT

## 📧 Contact

**Nastaran Poursharif** —  MERN Stack Developer

- Email: nastaran.poursharif.98@gmail.com
- LinkedIn: [nastaran-poursharif](https://linkedin.com/in/nastaran-poursharif)
- GitHub: [@nstrn-prsh](https://github.com/nstrn-prsh)
- Location: Tehran, Iran

---

**Built with ❤️ using Next.js, React Three Fiber & Tailwind CSS**