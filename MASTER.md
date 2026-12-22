# MASTER.md: the builder's khata

The single source of truth for how the portfolio looks and moves. Every colour, size and
duration in the code comes from here, through the tokens in `src/app/globals.css`.

## Theses (validated 2026-12-13)

**Visual.** The portfolio as a *bahi khata*, the red cloth-bound account book Gujarati shops
keep: warm ledger paper ruled with a red margin, each project an entry written in a round
hand, and an indigo rubber stamp on every tool a real business
used. Madder red marks what you can click; stamp indigo marks real use. Flat, ink-bordered
components with block-printed shadows. Light is the paper; dark is the lamp-lit ledger.

**First screen.** Name, role and headline on the left, then a ledger titled "Built for real
businesses" listing the Loan Application Tracker (20–50 applications, ~10 h a week saved,
*shipped*), Waitlist Automation (a midwifery practice, *delivered*) and Meeting Recorder
(Gujarati and English transcripts, *in pilot*). The 3D avatar guide on the right says hi.
The site is written in English only (no Gujarati or Hindi script, decided 2026-12-13). On narrow screens the ledger rows stack (fact under its project
name, stamp beside the name) and the avatar follows the ledger. Everything is visible at rest.

**Interaction.** Quick and tactile, 140–260 ms. Buttons press into their printed shadow; links
draw an ink underline from the left; nothing drifts on scroll.

**The one motion.** The stamp lands (scale 1.6 → 1, a small overshoot, 260 ms) the first time
its entry comes into view, once per visit, then stays. Stamps are rendered in place; motion only
adds the landing. Reduced motion: the stamp is simply there.

**Allowed patterns:** ledger paper ground and ruled lines; a red double margin rule; indigo
stamps for real-use facts; hard offset ink shadows on buttons; dates in a mono column (dates
only); the avatar's idle loop.

**Forbidden:** parallax, scroll-jacking, fade-up on every section, blur or glass, glows,
blurred blobs, gradient text, looping animation other than the avatar's idle.

## Colour

| Token | Light | Dark | Job |
|---|---|---|---|
| `background` | `#F5ECD7` paper | `#1F1812` lamp-lit | page ground |
| `surface` | `#FBF6EA` page | `#2A2119` | ledger, cards, bubble |
| `foreground` | `#2B2118` ink | `#F1E6CF` | text, borders that draw |
| `muted` | `#6B5846` pencil | `#BFAE95` | secondary text, dates |
| `border` | `#E3D3B4` rule | `#3E3226` | ruled lines inside a surface |
| `accent` | `#B0281C` madder | `#E8624F` | links, buttons, margin rule: **actions only** |
| `accent-soft` | `#F1D9C9` | `#4A2A22` | stack tag ground |
| `stamp` | `#2E3A87` indigo | `#9AA6F2` | real-use stamps, focus ring: **signal only** |
| `on-accent` | `#FBF6EA` | `#1F1812` | text on madder |
| `ink-shadow` | `#2B2118` | `#0B0806` | block shadow |
| `line` | `#2B2118` | `#BFAE95` | drawn ink borders |

## Type

| Role | Face | Size / line | Weight |
|---|---|---|---|
| display | Baloo Bhai 2 (Latin subset) | clamp(2.5rem, 6vw, 4rem) / 1.02 | 700 |
| title | Baloo Bhai 2 | 1.875rem / 1.15 | 700 |
| entry | Baloo Bhai 2 | 1.3125rem / 1.25 | 600 |
| lead | Hind Vadodara | 1.3125rem / 1.45 | 400 |
| body | Hind Vadodara | 1.0625rem / 1.6 | 400 |
| small | Hind Vadodara | 0.875rem / 1.5 | 500 |
| date | IBM Plex Mono, tabular | 0.8125rem / 1.4 | 500 |

Loaded with `next/font/google` (self-hosted, `display: swap`), fallbacks `system-ui, sans-serif`
and `ui-monospace, monospace`. Mono is for dates and stamps only.

## Space, radius, shadow

- Space: 8 · 16 · 24 · 40 · 64 · 96 px; date column 10.5rem; content width 72rem; text measure 38rem.
- Radius: paper 3px · stamp 6px · bubble 14px · pill 999px.
- Shadow: block `3px 3px 0 var(--ink-shadow)`; pressed `1px 1px 0 var(--ink-shadow)`. No blur.
- Touch targets at least 44px. z-index: dock 30, header 40, skip link 50.

## Motion

| Token | Value | Use |
|---|---|---|
| `--dur-press` | 140ms | button press |
| `--dur-hover` | 200ms | underline, hover colour |
| `--dur-stamp` | 260ms | the stamp landing (after a 150ms beat); also the dock sliding in |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | everything that settles |
| `--ease-stamp` | `cubic-bezier(.3,0,.2,1)` | the stamp |

## Components

- **Button**: madder fill, 1.5px ink border, block shadow; active presses 2px into it; focus ring
  2px stamp indigo; disabled 50% with no shadow. Ghost: surface fill, ink text.
- **Ink link**: madder, underline drawn from the left on hover.
- **Ledger entry**: date column (mono), entry name (Baloo), fact (pencil), stamp on the right.
- **Stamp**: mono uppercase 12px, 2px indigo border, radius 6px, rotated −4°.
- **Section heading**: the English title alone.
- **Tag**: accent-soft pill.
- **Guide bubble**: surface, ink border, radius 14px, block shadow.

## The avatar (validated 2026-12-13)

- **His look is never changed:** the model's textures, materials, colours and proportions stay
  as modelled. Only light, shadow and motion are designed.
- **Download:** the site loads `avatar.v1.glb`, a copy of `model.glb` with smaller texture files and
  nothing else changed. `npm run model` makes it; a changed model gets a new version number.
- **Light:** neutral white, local (no HDR download): the original ambient 0.6 and key light at
  (3, 5, 2), a faint neutral rim from behind, and studio light panels standing in for the old
  "studio" HDR. A soft contact shadow under his feet in the full framing.
- **Entrance:** fades in over 260ms once the model is in the scene (`.avatar-stage`).
- **Gestures:** cross-fade in over 450ms, back to idle over 600ms when they finish; idle starts
  once and never restarts, and weights always add up to one, also when a gesture is cut short or
  repeated (`blend.ts`). The hero greeting plays once per page load.
- **Sections:** the docked guide looks toward the page at Projects and Experience and waves at
  Contact, once each per page load, and only when the visitor stays there for 600ms.
- **The one motion (Attentive):** his head follows the pointer, up to 20° sideways and 10° up or
  down, with 6° of upper-body turn, damped (settles in about 0.4s); back to the front when the
  pointer leaves, and never on touch.
- **Reduced motion:** the idle pose is held still, and drawn only when needed; no gestures, no following.

## The road tour (2026-12-13)

- "Show me around" opens a full-screen road; the scroll tour remains only where there is no
  WebGL or the visitor prefers reduced motion.
- One signboard per stop, painted as a ledger page (number, heading, ruled rows, dates, stamps)
  from content.ts in the page's own fonts; boards are paper and ink in both themes.
- Ground and road are flat, unlit page colours; fog fades the road into the page colour.
- Depth without movement: soft painted shadows under him, the trees and the signs, and two rows of
  low, still hills on the horizon, rising out of the page colour.
- The camera follows behind him, walking on or back, and swings round him in an arc, starting and ending gently (`roadMotion.ts`).
- He turns before he sets off, walks at his stride speed (from walk.json) so his feet stay planted,
  eases in and out of each stop, turns to the visitor, gestures, and only then speaks; jumps of more than one stop cut
  behind a 450ms paper fade.
- Phones: fewer trees, smaller boards, lower resolution, a wider lens in portrait. Any device that
  falls under 40 frames a second gets fewer pixels, a step at a time.

## Contact form

- One question at a time (name, email, topic, message), each sliding in over 260ms from the side
  it was reached from; a madder progress rule; ends with the "received" stamp.
- Sent by /api/contact through Resend; a hidden field, a minimum fill time and a rate limit turn
  away bots. The email address stays on the page as a fallback.
