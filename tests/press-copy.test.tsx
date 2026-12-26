import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PressCopyButton from '../src/components/PressCopyButton';

/**
 * Unit tests for PressCopyButton clipboard and aria-live feedback.
 * Spec: openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('PressCopyButton', () => {
  it('renders idle state and polite aria-live status region', () => {
    render(<PressCopyButton label="Rack&Host · short" text="Short studio bio" />);

    const button = screen.getByRole('button', { name: 'Copy Rack&Host · short' });
    expect(button).toHaveTextContent('Copy');
    expect(button).toHaveAttribute('data-state', 'idle');
    expect(button).toHaveAttribute('data-copied', 'false');

    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveAttribute('aria-atomic', 'true');
    expect(status).toHaveTextContent('');
  });

  it('copies text to clipboard, updates status, and resets after 2 seconds', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<PressCopyButton label="Rack&Host · short" text="Short studio bio" />);
    const button = screen.getByRole('button', { name: 'Copy Rack&Host · short' });

    await act(async () => {
      fireEvent.click(button);
    });

    expect(writeText).toHaveBeenCalledWith('Short studio bio');
    expect(button).toHaveTextContent('Copied');
    expect(button).toHaveAttribute('data-copied', 'true');
    expect(button).toHaveAttribute('data-state', 'copied');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Rack&Host · short copied to clipboard',
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(button).toHaveTextContent('Copy');
    expect(button).toHaveAttribute('data-copied', 'false');
    expect(button).toHaveAttribute('data-state', 'idle');
  });

  it('reports error feedback and resets when clipboard write rejects', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<PressCopyButton label="Rack&Host · short" text="Short studio bio" />);
    const button = screen.getByRole('button', { name: 'Copy Rack&Host · short' });

    await act(async () => {
      fireEvent.click(button);
    });

    expect(button).toHaveTextContent('Copy failed');
    expect(button).toHaveAttribute('data-copied', 'false');
    expect(button).toHaveAttribute('data-state', 'error');
    expect(screen.getByRole('status')).toHaveTextContent('Failed to copy Rack&Host · short');

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(button).toHaveTextContent('Copy');
    expect(button).toHaveAttribute('data-state', 'idle');
  });

  it('handles unavailable navigator.clipboard cleanly without throwing', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });

    render(<PressCopyButton label="Mando · short" text="Mando bio" />);
    const button = screen.getByRole('button', { name: 'Copy Mando · short' });

    await act(async () => {
      fireEvent.click(button);
    });

    expect(button).toHaveTextContent('Copy failed');
    expect(button).toHaveAttribute('data-state', 'error');
    expect(screen.getByRole('status')).toHaveTextContent('Failed to copy Mando · short');
  });
});
