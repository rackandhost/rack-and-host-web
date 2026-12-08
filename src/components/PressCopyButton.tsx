import { useEffect, useRef, useState } from 'react';

interface Props {
  label: string;
  text: string;
}

type CopyState = 'idle' | 'copied' | 'error';

export default function PressCopyButton({ label, text }: Props) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    let ok = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    setState(ok ? 'copied' : 'error');
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  }

  const message =
    state === 'copied'
      ? `${label} copied to clipboard`
      : state === 'error'
        ? `Failed to copy ${label}`
        : '';

  return (
    <>
      <button
        type="button"
        className="press-copy"
        data-copied={state === 'copied'}
        data-state={state}
        aria-label={`Copy ${label}`}
        onClick={copy}
      >
        {state === 'copied' ? 'Copied' : state === 'error' ? 'Copy failed' : 'Copy'}
      </button>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {message}
      </span>
    </>
  );
}
