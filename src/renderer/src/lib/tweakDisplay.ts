import type { TweakCurrentState } from '@shared/ipc-types'
import type { RiskLevel } from '@data/schema'

export const STATE_LABELS: Record<TweakCurrentState, string> = {
  'already-enabled': 'Already Enabled',
  'not-enabled': 'Not Enabled',
  partial: 'Partially Enabled',
  // The scan couldn't read this tweak's current value (cleanup/external-tool tweaks have nothing to
  // read, or the read failed). Applying it is still allowed, so this says what happened rather
  // than leaving a bare "Unknown".
  unknown: 'Not checked'
}

// Validated status palette (dataviz skill — CVD + contrast checked against this app's real
// #0d0d0d surface), not ad-hoc Tailwind colors. "not-enabled"/"unknown" stay neutral gray on
// purpose — they aren't a good or bad outcome, just "nothing to report."
export const STATE_CLASSES: Record<TweakCurrentState, string> = {
  'already-enabled': 'bg-status-good/15 text-status-good',
  'not-enabled': 'bg-ft-white/10 text-ft-white/60',
  partial: 'bg-status-warning/15 text-status-warning',
  unknown: 'bg-ft-white/5 text-ft-white/40'
}

// A tweak that can't be undone one-by-one (file cleanups, external tools) says so plainly. The
// Windows restore point is the only way back, and the card says that too.
export const IRREVERSIBLE_LABEL = 'Irreversible'
export const IRREVERSIBLE_CLASSES = 'bg-status-warning/15 text-status-warning'
export const IRREVERSIBLE_NOTE = 'Irreversible: only the Windows restore point can undo this.'

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Low Risk',
  medium: 'Medium Risk',
  high: 'High Risk'
}

export const RISK_CLASSES: Record<RiskLevel, string> = {
  low: 'bg-status-good/15 text-status-good',
  medium: 'bg-status-warning/15 text-status-warning',
  high: 'bg-status-critical/15 text-status-critical'
}
