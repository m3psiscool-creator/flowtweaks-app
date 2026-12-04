# Flow Tweaks design language

Same black, orange and attitude as before. Flatter surfaces, calmer type, and a layout that
explains itself. The tokens live in `src/renderer/src/styles/index.css` (`@theme`); this file is
the rulebook for using them.

## Principles

1. **One primary action per screen.** It is the only orange-filled button. Everything else is a
   bordered secondary button or plain text.
2. **Orange means "this one" or "you are here."** Primary button, active nav item, selected tweak,
   trial meter. Never decoration, never every card on hover.
3. **Flat, not glassy.** Panels are a faint lift over the page with a 1px border. No backdrop
   blur, no glow, no lift-on-hover.
4. **Read first, shout second.** Everything people read is sentence-case Inter at 14px or more.
   Heavy all-caps is for page titles only.
5. **Risk is always text.** Safe, Moderate and Advanced appear as words on every tweak, never as
   color alone. Say that a restore point is saved before anything is applied.

## Color — "Orange Refresh"

Brand orange on a warm near-black base, with teal as a second color for live status.

| Token (Tailwind)        | Value     | Use                                       |
|-------------------------|-----------|-------------------------------------------|
| `ft-black`              | `#0f0d0c` | Page background, text on orange fills     |
| `ft-sidebar`            | `#0b0908` | Sidebar                                   |
| `ft-surface`            | `#181513` | Solid panels                              |
| `ft-raised`             | `#201c19` | Inputs, menus, anything above a panel     |
| `ft-line`               | `#2c2622` | Dividers where a translucent border won't do |
| `ft-white`              | `#f7f3ef` | Primary text (warm white)                 |
| `ft-orange`             | `#ff5500` | Fills: primary button, active state, selection |
| `ft-orange-text`        | `#ff7a33` | Orange text and icons on dark surfaces    |
| `ft-accent`             | `#2dd4bf` | Teal: live status such as the trial meter and timers |
| `status-good/warning/serious/critical` | unchanged | Risk and result states, with a label |
| `cat-*`                 | unchanged | Per-category accents                      |

Orange is "this one / you are here". Teal is "live": a running timer or an active session. Never
use teal for buttons or selection.

Text: `text-white` for primary, `text-white/70` for body, `text-white/60` for supporting copy,
`text-white/50` as the floor (small captions). Do not go below `/50`; it stops passing contrast.

## Type

| Role              | Font         | Notes                                           |
|-------------------|--------------|-------------------------------------------------|
| Page titles       | Bebas Neue   | `h1`-`h3` and `.ft-heading`, uppercase, tracked |
| Numbers, captions | Orbitron 700 | `.ft-num`: scores, timers, tiny group labels    |
| Everything else   | Inter 400/500/600 | Default body font                          |

Do not set paragraphs in Orbitron or Bebas.

## Surfaces

The class names are unchanged so every page picked up the new look automatically.

- `.ft-glass`: standard panel. 16px radius, 1px `white/8` border, faint white lift.
- `.ft-glass-solid`: denser text panels. Slightly stronger lift and border.
- `.ft-hoverable`, `.ft-glass-hover`: clickable cards. Border turns orange. Nothing moves.
- `.ft-hoverable-subtle`, `.ft-glass-hover-neutral`: tweak cards. Border brightens, no orange.
- `.ft-btn-glow`: primary buttons. Brightens on hover (no glow, no lift).

Tint a panel by adding a `bg-*` utility next to `.ft-glass`; the panel's lift is a translucent
`background-image`, so the tint shows through.

## Wordmark

Unchanged: "FLOW TWEAKS" in Bebas Neue, all caps, with "TWEAKS" in brand orange (`Sidebar.tsx`).

## Navigation

Grouped sidebar, 232px: Home and Free Scan on top, then Tune, Safety and Account. Active item is
a soft orange fill with orange text. The trial meter sits at the bottom while a trial is running.
The groups are defined in `NAV_GROUPS` in `Sidebar.tsx`; add a tab there, not in the JSX.

## Components

- **Buttons:** at least 44px tall, 8px radius. Primary is `bg-ft-orange` with black text.
  Secondary is a `border-white/15` outline with white text.
- **Risk chip:** pill, `bg-white/5`, label in the status color.
- **Toggle:** 48 x 28 pill. On is orange with a dark knob; off is outlined with a light knob.
- **Cards:** 16px radius for panels, 12px for rows inside a list.

## Don't

- Don't add backdrop blur, glows or multi-color background blobs.
- Don't use more than one orange-filled button in view.
- Don't put paragraphs or descriptions in all-caps.
- Don't rely on color alone to convey risk or state.
