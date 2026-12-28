/** Shown at once after a click in the sidebar, until the page has its data. */
export default function Loading() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Loading…</span>
      {["h-4 w-80", "h-32", "h-96"].map((size) => (
        <div key={size} className={`max-w-full animate-pulse bg-amber-100 motion-reduce:animate-none ${size}`} />
      ))}
    </div>
  );
}
