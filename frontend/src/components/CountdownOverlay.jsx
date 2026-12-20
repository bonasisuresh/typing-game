export default function CountdownOverlay({ count, label }) {
  if (count === null || count === undefined) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050711]/85 backdrop-blur-md">
      <div className="text-center animate-bounce">
        <div className="text-sm uppercase tracking-[0.35em] text-cyan-400 font-semibold mb-3">
          Get Ready
        </div>
        <div className="font-display text-7xl sm:text-9xl font-black bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(6,182,212,0.5)]">
          {label || count}
        </div>
      </div>
    </div>
  );
}
