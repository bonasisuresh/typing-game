import { useCallback, useEffect, useRef, useState } from 'react';

const DIFFICULTY_MULT = { easy: 1.0, medium: 1.25, hard: 1.5 };

export function useTypingEngine({
  paragraph = '',
  duration = 60,
  difficulty = 'medium',
  autoStartOnType = true,
  onComplete,
}) {
  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'
  const [timeLeft, setTimeLeft] = useState(duration);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const typedTextRef = useRef('');
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const reset = useCallback(
    (newDuration = duration) => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      typedTextRef.current = '';
      startTimeRef.current = null;
      completedRef.current = false;
      setTypedText('');
      setStatus('idle');
      setTimeLeft(newDuration);
      setElapsedSeconds(0);
    },
    [duration]
  );

  // Sync duration changes when idle
  useEffect(() => {
    if (status === 'idle') {
      setTimeLeft(duration);
    }
  }, [duration, status]);

  const computeStats = useCallback(
    (input, elapsed) => {
      let correctChars = 0;
      let incorrectChars = 0;

      for (let i = 0; i < input.length; i += 1) {
        if (input[i] === paragraph[i]) {
          correctChars += 1;
        } else {
          incorrectChars += 1;
        }
      }

      const targetWords = paragraph.trim().split(/\s+/);
      const typedWords = input.trim().length ? input.trim().split(/\s+/) : [];
      let correctWords = 0;
      let incorrectWords = 0;

      typedWords.forEach((word, idx) => {
        if (word === targetWords[idx]) {
          correctWords += 1;
        } else {
          incorrectWords += 1;
        }
      });

      const safeElapsed = Math.max(1, elapsed);
      const minutes = safeElapsed / 60;
      const totalTyped = correctChars + incorrectChars;

      const wpm = Math.max(0, Math.round(correctChars / 5 / minutes));
      const cpm = Math.max(0, Math.round(totalTyped / minutes));
      const accuracy =
        totalTyped > 0 ? Number(((correctChars / totalTyped) * 100).toFixed(2)) : 100;

      const mult = DIFFICULTY_MULT[difficulty] || 1.0;
      const score = Math.max(0, Math.round(wpm * (accuracy / 100) * 10 * mult));
      const progress =
        paragraph.length > 0 ? Math.min(100, Math.round((correctChars / paragraph.length) * 100)) : 0;

      return {
        correctChars,
        incorrectChars,
        correctWords,
        incorrectWords,
        totalTyped,
        wpm,
        cpm,
        accuracy,
        score,
        progress,
      };
    },
    [paragraph, difficulty]
  );

  const finishGame = useCallback(
    (finalInput, forcedElapsed) => {
      if (completedRef.current) return;
      completedRef.current = true;

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const finalElapsed =
        forcedElapsed ||
        (startTimeRef.current ? Math.max(1, (Date.now() - startTimeRef.current) / 1000) : duration);

      const finalStats = computeStats(finalInput, finalElapsed);
      setElapsedSeconds(finalElapsed);
      setStatus('finished');

      if (onCompleteRef.current) {
        onCompleteRef.current({
          ...finalStats,
          completionTime: Number(finalElapsed.toFixed(2)),
        });
      }
    },
    [computeStats, duration]
  );

  const startTimer = useCallback(() => {
    if (startTimeRef.current) return;
    startTimeRef.current = Date.now();
    setStatus('running');

    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const remaining = Math.max(0, Math.ceil(duration - elapsed));
      setElapsedSeconds(elapsed);
      setTimeLeft(remaining);

      if (elapsed >= duration) {
        finishGame(typedTextRef.current, duration);
      }
    }, 100);
  }, [duration, finishGame]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleInputChange = useCallback(
    (value) => {
      if (completedRef.current || status === 'finished') return;
      if (status === 'idle' && autoStartOnType && value.length > 0) {
        startTimer();
      }

      const capped = value.slice(0, paragraph.length);
      typedTextRef.current = capped;
      setTypedText(capped);

      if (paragraph.length > 0 && capped === paragraph) {
        const elapsed = startTimeRef.current
          ? Math.max(1, (Date.now() - startTimeRef.current) / 1000)
          : 1;
        finishGame(capped, elapsed);
      }
    },
    [status, autoStartOnType, startTimer, paragraph, finishGame]
  );

  const stats = computeStats(typedText, elapsedSeconds || 1);

  return {
    typedText,
    status,
    timeLeft,
    elapsedSeconds,
    stats,
    handleInputChange,
    startTimer,
    reset,
  };
}
