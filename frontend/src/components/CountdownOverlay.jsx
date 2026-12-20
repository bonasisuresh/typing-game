export default function CountdownOverlay({ count, label }) {
  if (count === null || count === undefined) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FDF9F9]/85 backdrop-blur-md">
      <div className="text-center animate-bounce">
        <div className="text-sm uppercase tracking-[0.35em] text-[#C4555D] font-semibold mb-3">
          Get Ready
        </div>
        <div className="font-display text-7xl sm:text-9xl font-black bg-gradient-to-r from-[#9E3B42] via-[#C4555D] to-[#F2AEAD] bg-clip-text text-transparent drop-shadow-[0_8px_24px_rgba(242,174,173,0.65)]">
          {label || count}
        </div>
      </div>
    </div>
  );
}
