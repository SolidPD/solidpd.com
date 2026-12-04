# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 🔴 CRITICAL: Production Safety Rules

> **⚠️ THE `main` BRANCH IS THE LIVE PRODUCTION SITE**
>
> Merging to `main` immediately deploys to https://solidpd.com - the client's live website.

### ABSOLUTE REQUIREMENTS FOR PRODUCTION DEPLOYMENT

**Claude MUST obtain EXPLICIT user permission before ANY of these actions:**

| Action | Requirement | What Counts as Permission |
|--------|-------------|---------------------------|
| `gh pr merge` to `main` | 🔴 MANDATORY permission | User says "merge to main", "merge the PR", "deploy to production" |
| Create PR targeting `main` | 🔴 MANDATORY permission | User explicitly requests PR to main |
| `netlify deploy --prod` | 🔴 MANDATORY permission | User says "deploy to production" |
| Push directly to `main` | 🚫 ALWAYS BLOCKED | Never allowed, even with permission |

### What Does NOT Count as Permission

- User asking to "finish up" or "complete the work"
- User approving a staging preview
- User saying the changes "look good"
- Implicit assumption that deployment is the next step
- Workflow being "blocked" and needing an alternative

**If in doubt, ASK. Do not assume permission.**

### Before EVERY Merge to Main

**Claude MUST present this warning and WAIT for explicit confirmation:**

```
⚠️  PRODUCTION DEPLOYMENT WARNING ⚠️

You are about to merge to the `main` branch.
This will IMMEDIATELY deploy changes to the LIVE production site:

  🌐 https://solidpd.com

This action will affect the client's live website visible to the public.

Type "yes" or "confirmed" to proceed with production deployment.
```

**Do NOT proceed until user explicitly confirms.** Silence or ambiguous responses = do not proceed.

### If Merge Fails or Is Blocked

**STOP and ask the user what they want to do.** Do NOT:
- Attempt alternative deployment methods without asking
- Use `--admin` or `--force` flags without explicit permission
- Deploy via Netlify CLI as a workaround without asking
- Assume the user wants you to find another way

**Instead, explain what's blocking the merge and ask for direction.**

### Safe Workflow

1. **Always work on feature branches** (e.g., `SPD-MB-single-page`)
2. **Deploy previews** using `netlify deploy --dir=.` (without `--prod`)
3. **Create PRs to feature branches** for staging/review
4. **Only merge to `main`** when user explicitly requests AND confirms production deployment

### Hook Enforcement

A project-level hook at `.claude/hooks/pre-bash-command.sh` enforces these rules by blocking unauthorized merge attempts. This is a backup safety measure - Claude should follow the rules above without relying on the hook.

---

## 🔴 CRITICAL: GitHub Issue Workflow

> **⚠️ ALWAYS SYNC BEFORE WORKING ON ISSUES**
>
> Issues are created on GitHub and may include file uploads that only exist on the remote.

### Before Working on ANY GitHub Issue

**MANDATORY: Run these commands FIRST before reading or addressing any issue:**

```bash
git fetch origin
git pull origin <current-branch>
```

### Why This Matters

- **Colleagues upload assets directly to GitHub** when creating issues
- These files exist on the **remote** but not in the **local** repository
- Without syncing, you will report files as "missing" when they actually exist
- This wastes time and creates confusion between team members

### Trigger Phrases

Perform the sync operation when the user says ANY of these:
- "work on issue(s)"
- "address issue(s)"
- "fix issue(s)"
- "resolve issue(s)"
- "tackle issue(s)"
- "look at the open issues"
- "what issues are open"
- References to specific issue numbers (e.g., "#85", "issue 85")

### Sync Protocol

1. **Check current branch**: `git branch --show-current`
2. **Fetch remote changes**: `git fetch origin`
3. **Check for divergence**: `git status`
4. **Pull/merge if needed**: `git pull origin <branch>` or `git merge origin/<branch>`
5. **Confirm sync**: Report any new files that were pulled down
6. **THEN proceed** with issue work

---

### Why Production Safety Matters

- `main` branch triggers automatic production deployment via GitHub Actions
- There is NO staging environment between merge and live site
- Mistakes affect the client's business immediately
- Rollback requires manual intervention

---

## Project Overview

**Solid Product Design** - Static website for a hardware product design and engineering services company based in Philadelphia, PA. Currently a single-page splash site being expanded to a multi-page website based on client mockups.

**Live Site**: https://solidpd.com
**Netlify Admin**: https://app.netlify.com/projects/solidpd

## Development Commands

```bash
# Local development (choose one)
python -m http.server 8000
npx serve .
netlify dev                    # Netlify CLI with form support

# Deploy preview (generates unique URL for review)
export NETLIFY_AUTH_TOKEN=$(grep NETLIFY_API_KEY .env | cut -d'=' -f2)
netlify deploy --dir=.

# Deploy to production
netlify deploy --dir=. --prod
```

## Deployment Workflow

- **Branch `main`** → Production deploy to solidpd.com (via GitHub Actions)
- **Branch `dev`** → Preview deploy (via GitHub Actions)
- **Branch `ms-cc-dev-multipage`** → Sandbox branch, manual `netlify deploy` for previews
- GitHub Actions workflow: `.github/workflows/deploy.yml`

## Architecture Decisions

| Decision | Choice |
|----------|--------|
| Architecture | Multi-page static HTML (transitioning from single-page) |
| Build system | Zero-dependency (no npm/build step) |
| Contact form | Netlify Forms |
| Labs page | Solid Labs sub-brand page; keeps its own nav, light theme and footer |
| Styling | `css/site.css` for shared chrome + inline `<style>` per page |

### Shared chrome (added 2026-12 with the multipage nav)

`css/site.css` is the single source of truth for anything that must look the
same on every page: design tokens, reset, typography, skip link, nav (including
the submenus), buttons, page headers, the CTA band and the site footer.
`js/nav.js` is the matching behaviour. Both are **LF**, like everything in
`js/`; only the HTML is CRLF.

- Page-specific CSS stays in that page's `<style>`, which loads *after*
  `site.css` and therefore wins where the two overlap.
- **Do not re-add chrome rules to a page.** Before the split, the same 40
  selectors were defined on several pages with differing bodies, including
  `:root` itself — that is what this file exists to prevent.
- `--gray-30` is **`#B2B2B2`** per the brand guide. Five pages had `#B3B3B3`.
- `labs.html` legitimately overrides `:root`, `body`, `.btn`, `.btn-primary`,
  `.footer` and `.footer-copyright`. That is intentional, not drift.

### Navigation

`About ▾ (Overview · Team · Solid Labs) | Services ▾ (Overview · 7 disciplines)
| Work | AGENTIC AI | Contact`

Each Services submenu entry links to a `#slug` on `services.html`; the ids live
on the seven `.flip-card` elements. `:target { scroll-margin-top }` in
`site.css` keeps a target clear of the sticky nav — do not replace it with a
scroll handler, which would not work on a cold page load.

`team.html` carries the three bios from Google Doc
`1mMoSl2geulwK4qoGcK2pkVS9jydJlePmN9dSgxN314o` ("Website Team Bios — Draft v2"),
in the draft's order: the page intro leads with the engineers on purpose. Full
bios are `<details>` elements, so the page needs no JS. **Headshots are not
sourced** — each card shows initials at exactly the size the photo will occupy,
and the markup carries a commented-out `<img class="member-photo">` showing
where it goes. Matt Starfield's bio names Hapimatic and links out, per the
2026-10-17 reversal; the draft doc still predates that and describes the
platform anonymously.

No Journal, Careers or Industries — there is no content for them, and an empty
nav item reads worse than no nav item.

### 🔴 No browser here

`chromium`/`firefox` are **not installed**, and the cached Playwright chromium
is missing 12 shared libraries (`libatk-1.0`, `libgbm`, `libcairo`, …) with no
sudo to install them. The Playwright visual-verification rule above cannot be
followed in this environment — do not claim a change was visually checked.

Verify structurally instead. What the 2026-12 multipage rebuild checked, and
what is worth re-checking after any chrome change:

1. **Line endings** — bare-LF count per HTML file must not increase. The HTML
   is CRLF; `index.html` has 29 pre-existing LF-only lines that must stay.
2. **Link resolution** — every local `href` points at a file that exists, and
   every `#fragment` at an id that exists on the target page.
3. **Tag balance** — open/close counts per tag, per file.
4. **Chrome consistency** — the nav block is byte-identical across pages once
   `active`/`aria-current` are stripped.
5. **No lost CSS** — every selector removed from a page is either in
   `site.css` or deliberately dead. Diff the selector sets; do not eyeball it.
6. **Classes with no CSS** — classes used in markup but defined in neither
   `site.css` nor the page. `protected-email` (a JS hook) and the footer's
   `labs-link` are known, pre-existing, and harmless.

## Design System

**Brand Guide**: `docs/solidpd-brand-guide-v1.0.pdf` (official reference)

**Colors** (from brand guide):
- **Primary Blue**: `#0495F6` (accent, links, CTA)
- **Primary Yellow/Orange**: `#FFB75A` (accent, stylized O)
- **Grays**: `#1A1A1A` (90%) → `#E5E5E5` (10%)
- **Dark Blues**: `#011A2B` → `#CAE9FE` (for depth)

**Typography**:
- **Headings**: Quicksand, Semibold 600, UPPERCASE, ≥2x body size
- **Body**: DM Sans, Regular 400 / Bold 700
- **Logo font**: Quicksand variable (weights 350, 500, 550)

**Logo Rules**:
- Min width: 60px (screen), 0.75" (print)
- Clear space: 0.5x height of stylized O
- Stylized O may be blue or yellow; letters always black or white

**Breakpoints**: 768px (tablet), 480px (mobile), 667px height (small screens)

## Mockups

Source mockups in `mockups/` folder (PDF, PPTX, SVG formats). 15-page design specifying:
- **Pages**: Home, About, Services (flip cards), Work (portfolio), Contact (form), CTA sections
- **Navigation** (as mocked; superseded by the 2026-12 nav above): Work | About | Services | Contact | Labs
- **Interactive elements**: Service cards flip on hover, portfolio items reveal details

## Planned Page Structure

```
/                   → index.html (hero + value prop)
/about              → about.html (story + 4 pillars)
/services           → services.html (6 service cards)
/work               → work.html (portfolio grid)
/contact            → contact.html (Netlify form + location)
```

## Assets

- **Logos**: `images/logo-horizontal-white.png`, `images/logo-stacked-white.png`
- **Client assets** (`images/assets/`):
  - Hero Image, Our Work images (Neuralert, Laminitis Sensor, UroGenie)
  - `Other Images/` - Service/process photos (14 images)
  - `Client Logos (incomplete)/` - Only 3 logos; use placeholders for rest
- **Placeholders** (`images/placeholders/`): 40 images from mockups (see `ASSET_MANIFEST.md`)
  - Use for missing client logos and as visual reference

---

## Available Tools

### CLI Tools
| Tool | Status | Usage |
|------|--------|-------|
| `netlify` | Auth via `.env` | Deploy, forms, preview URLs |
| `gh` | System auth | GitHub CLI: PRs, issues, repo operations |
| `git` | Configured | Version control |
| `node`/`npm`/`npx` | v24.11.1 | `npx serve .` for local dev server |
| `python3` | Installed | `python -m http.server 8000` for local dev |
| `curl`/`wget` | Installed | Fetch external resources |
| `jq` | Installed | JSON processing |
| `unzip` | Installed | Extract PPTX/Office files (ZIP archives) |
| `chromium`/`firefox` | ❌ NOT available | See "No browser here" below |
| `rg` | Installed | ripgrep for fast code search |

**Netlify CLI auth:**
```bash
export NETLIFY_AUTH_TOKEN=$(grep NETLIFY_API_KEY .env | cut -d'=' -f2)
```

### MCP Servers
| Server | Use For |
|--------|---------|
| `netlify` | Deploy, preview URLs, env vars, Netlify Forms setup |
| `playwright` | Visual testing, responsive checks, accessibility validation |
| `context7` | CSS/HTML patterns, accessibility documentation |
| `tavily` | Research design patterns, CSS solutions |
| `sequential-thinking` | Complex architecture decisions |

### 🔴 Playwright Visual Verification Rule

**When using Playwright to verify site changes, ALWAYS verify BOTH:**

1. **Visual rendering** - Take screenshots at desktop (1280px+) AND mobile (375px) viewports
2. **Functional behavior** - Test interactions, navigation, form submissions

**Never rely on code/attribute checks alone.** HTML attributes can be correct while CSS causes visual defects.

**Required checks:**
- Full-page screenshots at each viewport size
- `document.body.scrollWidth` vs `window.innerWidth` (detect horizontal overflow)
- Rendered element dimensions match expected values
- Images display at correct aspect ratios
- Text is readable and properly sized
- Interactive elements are accessible and functional

### Slash Commands
| Command | Use For |
|---------|---------|
| `/sc:implement` | Page creation, component implementation |
| `/sc:design` | Design system specs |
| `/sc:brainstorm` | Navigation structure, content strategy |
| `/sc:workflow` | Convert mockup → implementation plan |
| `/sc:analyze` | HTML/CSS quality, accessibility audit |
| `/sc:cleanup` | Remove dead code, consolidate CSS |
| `/sc:git` | Commits, branches, PRs |
| `/sc:save` / `/sc:load` | Persist context across sessions |
| `/code-review:code-review` | Review before merge |

### Skills
| Skill | Use For |
|-------|---------|
| `frontend-design` | Production-grade HTML/CSS components |

### Task Agents
| Agent | Use For |
|-------|---------|
| `Explore` | Navigate mockups, understand codebase |
| `Plan` | Multi-page architecture, feature planning |
| `frontend-architect` | UI/UX, responsive design decisions |
| `quality-engineer` | Cross-browser, accessibility testing |
| `task-decomposer` | Break large initiatives into single-commit tasks |
| `taskmaster:task-orchestrator` | Coordinate multi-task execution with dependencies |
| `taskmaster:task-executor` | Implement specific decomposed tasks |
| `error-debugging:debugger` | CSS/JS errors, deployment failures |
| `root-cause-analyst` | Systematic investigation of complex issues |
