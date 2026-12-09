/** Decorative, GPU-cheap aurora backdrop: pre-blurred radial gradients, no filters. */
export function AuroraBackground() {
  return (
    <div aria-hidden="true" className="aurora">
      <span className="aurora-blob aurora-blob-1" />
      <span className="aurora-blob aurora-blob-2" />
      <span className="aurora-blob aurora-blob-3" />
      <span className="aurora-grid" />
    </div>
  );
}
