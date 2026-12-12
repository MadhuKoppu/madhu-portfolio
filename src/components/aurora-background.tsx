/** Decorative, GPU-cheap backdrop: drifting aurora glows, a masked grid and static grain. */
export function AuroraBackground() {
  return (
    <div aria-hidden="true" className="aurora">
      <span className="aurora-blob aurora-blob-1" />
      <span className="aurora-blob aurora-blob-2" />
      <span className="aurora-blob aurora-blob-3" />
      <span className="aurora-grid" />
      <span className="aurora-grain" />
    </div>
  );
}
