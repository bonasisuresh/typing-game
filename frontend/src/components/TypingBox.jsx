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
        <div className="flex justify-between text-xs font-medium text-[#6E5255]">
          <span>Typing Progress</span>
          <span className="text-[#C4555D] font-mono font-semibold">{progress}%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F5DEDE] border border-[#F2AEAD]/60 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F2AEAD] via-[#D97276] to-[#C4555D] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Paragraph Display with character-level highlighting */}
      <div
        onClick={() => !disabled && inputRef.current?.focus()}
        className="glass-card p-6 sm:p-8 cursor-text select-none leading-relaxed text-lg sm:text-xl font-mono tracking-wide bg-[#FDF9F9]"
      >
        {paragraph.split('').map((char, idx) => {
          const isTyped = idx < typedText.length;
          const isCurrent = idx === typedText.length;
          let colorClass = 'text-[#7D5C60]';

          if (isTyped) {
            colorClass =
              typedText[idx] === char
                ? 'text-emerald-700 bg-emerald-100 rounded-[2px]'
                : 'text-rose-700 bg-rose-200 underline decoration-rose-600 rounded-[2px]';
          } else if (isCurrent && !disabled) {
            colorClass =
              'text-[#2B1B1D] bg-[#F2AEAD]/45 border-b-2 border-[#C4555D] animate-pulse';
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
        <p className="mt-1.5 text-xs text-[#7D5C60]">
          Tip: Paste is disabled for fair competition. Focus on accuracy first—speed follows naturally.
        </p>
      </div>
    </div>
  );
}
