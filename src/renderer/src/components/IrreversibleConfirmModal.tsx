interface IrreversibleConfirmModalProps {
  tweakNames: string[]
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Shown before applying any tweak that can't be undone one-by-one (file cleanups, external tools —
 * `reversible: false` in the tweak data). Applying is still allowed; this just makes sure the
 * person knows the only way back is the Windows restore point.
 */
export default function IrreversibleConfirmModal({
  tweakNames,
  onConfirm,
  onCancel
}: IrreversibleConfirmModalProps): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ft-white/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="irreversible-title"
        className="w-full max-w-md rounded-lg border border-ft-white/10 bg-ft-black p-6"
      >
        <h2 id="irreversible-title" className="ft-heading text-xl text-status-warning">
          These can&apos;t be undone one by one
        </h2>

        <p className="mt-4 text-sm text-ft-white/70">
          {tweakNames.length === 1 ? 'This tweak is' : 'These tweaks are'} irreversible. Flow Tweaks can&apos;t
          restore the previous value afterwards. The only way back is the Windows restore point it creates before
          applying.
        </p>

        <ul className="mt-3 flex flex-col gap-1 rounded border border-ft-white/10 bg-ft-white/5 p-3 text-sm text-ft-white">
          {tweakNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded px-4 py-2 text-sm text-ft-white/60 hover:text-ft-white">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="ft-heading ft-btn-glow rounded bg-ft-orange px-4 py-2 text-sm tracking-wide text-ft-black hover:opacity-90"
          >
            Apply anyway
          </button>
        </div>
      </div>
    </div>
  )
}
