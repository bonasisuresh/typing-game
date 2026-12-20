import { useEffect, useRef } from 'react';

export default function TypingBox({
  paragraph = '',
  typedText = '',
  onChange,
  disabled = false,
  progress = 0,
  placeholder = 'Click here and start typing to begin...',
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled, paragraph]);

  return (
    <div className="space-y-4">
      {/* Live Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium text-slate-400">
          <span>Typing Progress</span>
          <span className="text-cyan-400 font-mono">{progress}%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Paragraph Display with character-level highlighting */}
      <div
        onClick={() => !disabled && inputRef.current?.focus()}
        className="glass-card p-6 sm:p-8 cursor-text select-none leading-relaxed text-lg sm:text-xl font-mono tracking-wide"
      >
        {paragraph.split('').map((char, idx) => {
          const isTyped = idx < typedText.length;
          const isCurrent = idx === typedText.length;
          let colorClass = 'text-slate-400';

          if (isTyped) {
            colorClass =
              typedText[idx] === char
                ? 'text-emerald-400 bg-emerald-500/10 rounded-[2px]'
                : 'text-rose-400 bg-rose-500/25 underline decoration-rose-400 rounded-[2px]';
          } else if (isCurrent && !disabled) {
            colorClass = 'text-white bg-cyan-500/25 border-b-2 border-cyan-400 animate-pulse';
          }

          return (
            <span key={idx} className={colorClass}>
              {char}
            </span>
          );
        })}
      </div>

      {/* Typing Input Area */}
      <div>
        <textarea
          ref={inputRef}
          rows={3}
          value={typedText}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          onPaste={(e) => e.preventDefault()}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          placeholder={placeholder}
          className="arena-input font-mono text-base resize-none"
        />
        <p className="mt-1.5 text-xs text-slate-500">
          Tip: Paste is disabled for fair competition. Focus on accuracy first—speed follows naturally.
        </p>
      </div>
    </div>
  );
}
