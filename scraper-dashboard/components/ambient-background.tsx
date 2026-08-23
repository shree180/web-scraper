export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 65% 35%, rgba(39,245,154,0.10), transparent 42%), radial-gradient(circle at 12% 80%, rgba(39,245,154,0.04), transparent 45%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(circle at 50% 30%, #000 0%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 30%, #000 0%, transparent 75%)",
        }}
      />
    </div>
  );
}
