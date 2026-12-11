import {
  IconComputer,
  IconBolt,
  IconGamepad,
  IconClock,
  IconShield,
  IconUser,
  IconInfo,
  IconRocket,
  IconCreditCard,
  IconSparkle
} from '@renderer/components/icons'
import { useAccount } from '@renderer/hooks/useAccount'
import TrialClock from '@renderer/components/TrialClock'

export interface NavItem {
  key: string
  label: string
  icon: (props: { className?: string }) => React.JSX.Element
}

interface NavGroup {
  /** Small caps label above the group; null for the ungrouped top items. */
  title: string | null
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: null,
    items: [
      { key: 'home', label: 'Home', icon: IconComputer },
      { key: 'free-scan', label: 'Free Scan', icon: IconSparkle }
    ]
  },
  {
    title: 'Tune',
    items: [
      { key: 'optimizations', label: 'Optimizations', icon: IconBolt },
      { key: 'game-profiles', label: 'Game Profiles', icon: IconGamepad },
      { key: 'startup-programs', label: 'Startup Programs', icon: IconRocket }
    ]
  },
  {
    title: 'Safety',
    items: [
      { key: 'restore', label: 'Restore', icon: IconClock },
      { key: 'diagnostics', label: 'Diagnostics', icon: IconShield }
    ]
  },
  {
    title: 'Account',
    items: [
      { key: 'account', label: 'Account', icon: IconUser },
      { key: 'billing', label: 'Billing', icon: IconCreditCard },
      { key: 'about', label: 'About', icon: IconInfo }
    ]
  }
]

// Flat list, kept for anything that wants every tab without the grouping.
export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items)

// Everything an unlicensed account can reach: Home (where the big Start Tweaks button lives — a
// brand new download lands here), the two tabs that get them to a purchase
// (Free Scan as the free taste — a real measured baseline plus locked tweaks, not just a guess —
// and Billing to actually pay), Optimizations itself (shown blurred/locked — see
// Optimizations.tsx — so they can see exactly what they're missing), and Account, kept only
// because it's where sign-in lives; there's nowhere else for that to happen.
export const UNLICENSED_ALLOWED_KEYS = new Set(['home', 'free-scan', 'billing', 'optimizations', 'account'])

// The free trial is 3 days (TRIAL_DAYS in the backend). Only used to draw the meter's fill; the
// real time-left number always comes from the server via TrialClock.
const TRIAL_TOTAL_MS = 3 * 24 * 60 * 60 * 1000

interface SidebarProps {
  active: string
  onSelect: (key: string) => void
  restricted: boolean
}

function NavButton({
  item,
  isActive,
  onSelect
}: {
  item: NavItem
  isActive: boolean
  onSelect: (key: string) => void
}): React.JSX.Element {
  const stateClass = isActive
    ? 'bg-ft-orange/15 font-semibold text-ft-orange-text'
    : 'text-ft-white/70 hover:bg-ft-white/5 hover:text-ft-white'
  return (
    <button
      type="button"
      onClick={() => onSelect(item.key)}
      aria-current={isActive ? 'page' : undefined}
      className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm font-medium transition-colors duration-150 ${stateClass}`}
    >
      <item.icon className="h-[18px] w-[18px] shrink-0" />
      {item.label}
    </button>
  )
}

function TrialMeter({ onSelect }: { onSelect: (key: string) => void }): React.JSX.Element | null {
  const { trial } = useAccount()
  if (!trial || trial.state !== 'active' || trial.hasPaid) return null
  const used = Math.min(1, Math.max(0, 1 - trial.remainingMs / TRIAL_TOTAL_MS))
  return (
    <button
      type="button"
      onClick={() => onSelect('billing')}
      className="mt-auto flex flex-col gap-2 rounded-xl border border-ft-white/10 bg-ft-white/[0.03] p-3 text-left transition-colors hover:border-ft-accent/50"
    >
      <span className="flex items-baseline justify-between text-xs">
        <span className="text-ft-white/60">Free trial</span>
        <strong className="ft-num text-xs text-ft-accent">
          <TrialClock remainingMs={trial.remainingMs} />
        </strong>
      </span>
      <span className="h-1 overflow-hidden rounded-full bg-ft-white/10">
        <span className="block h-full rounded-full bg-ft-accent" style={{ width: `${used * 100}%` }} />
      </span>
      <span className="text-[11px] leading-snug text-ft-white/55">
        Tweaks revert when it ends. Tap to keep them.
      </span>
    </button>
  )
}

export default function Sidebar({ active, onSelect, restricted }: SidebarProps): React.JSX.Element {
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: restricted ? group.items.filter((item) => UNLICENSED_ALLOWED_KEYS.has(item.key)) : group.items
  })).filter((group) => group.items.length > 0)

  return (
    <nav aria-label="Main" className="flex w-[232px] shrink-0 flex-col border-r border-ft-white/10 bg-ft-sidebar px-3.5 py-5">
      <div className="ft-heading px-2.5 pb-4 text-[26px] leading-none text-ft-white">
        FLOW <span className="text-ft-orange">TWEAKS</span>
      </div>
      {restricted && (
        <p className="mb-2 rounded-lg border border-ft-orange/30 bg-ft-orange/5 px-2.5 py-2 text-[11px] leading-snug text-ft-orange-text">
          Locked — hit Start Tweaks on Home to create your free account and unlock the rest.
        </p>
      )}
      {groups.map((group) => (
        <div key={group.title ?? 'top'} className="flex flex-col gap-0.5">
          {group.title && <div className="ft-num px-2.5 pb-1.5 pt-5 text-[10px] tracking-[0.16em] text-ft-white/50 uppercase">{group.title}</div>}
          {group.items.map((item) => (
            <NavButton key={item.key} item={item} isActive={active === item.key} onSelect={onSelect} />
          ))}
        </div>
      ))}
      <TrialMeter onSelect={onSelect} />
    </nav>
  )
}
