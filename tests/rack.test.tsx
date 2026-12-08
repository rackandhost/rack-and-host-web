import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import Rack from '../src/components/Rack';
import type { RackProduct } from '../src/components/Rack';

/**
 * Unit and component tests for the interactive Rack island.
 * Spec: openspec/changes/rack-and-host-web-v1/specs/rack-component/spec.md
 * Sources:
 * - https://docs.astro.build/en/guides/testing/
 * - https://testing-library.com/docs/react-testing-library/intro/
 */

const mando: RackProduct = {
  unitId: 'UNIT-01',
  slot: 1,
  name: 'Mando',
  version: 'v3.0.0',
  status: 'Stable',
  license: 'GPL-3.0',
  accent: '#CBA6F7',
  href: 'https://getmando.rackandhost.com',
};

function renderRack() {
  const view = render(<Rack products={[mando]} slots={5} />);
  const readout = view.container.querySelector<HTMLElement>('.rack-readout-text');
  if (!readout) throw new Error('Rack readout was not rendered');
  return { ...view, readout };
}

const idleReadout = 'RACK-01  1/5 UNITS ONLINE';
const mandoReadout = 'UNIT-01  MANDO v3.0.0 · STABLE · GPL-3.0 · OPEN ↗';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Rack slots', () => {
  it('renders five slots with UNIT-01 online and UNIT-02 to UNIT-05 empty', () => {
    const { readout } = renderRack();

    expect(screen.getAllByRole('listitem')).toHaveLength(5);

    const online = screen.getByRole('link', { name: /UNIT-01: Mando v3\.0\.0/ });
    expect(online).toHaveAttribute('href', 'https://getmando.rackandhost.com');
    expect(online).toHaveTextContent('UNIT-01');
    expect(online).toHaveTextContent('Mando');
    expect(online).toHaveTextContent('v3.0.0');
    expect(online).toHaveTextContent('GPL-3.0');

    for (const slot of [2, 3, 4, 5]) {
      const unitId = `UNIT-0${slot}`;
      const empty = screen.getByRole('button', { name: `${unitId} empty slot, available` });
      expect(empty).toHaveTextContent(unitId);
      expect(empty).toHaveAttribute('aria-disabled', 'true');
    }

    expect(readout.textContent).toBe(idleReadout);
    expect(readout).toHaveAttribute('data-state', 'idle');
    expect(readout.closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');
  });

  it('describes the product and target destination in the online aria-label', () => {
    renderRack();

    expect(
      screen.getByRole('link', {
        name: 'UNIT-01: Mando v3.0.0, Stable, GPL-3.0. Open the Mando website',
      }),
    ).toBeInTheDocument();
  });

  it('labels every empty bay with its unit code and availability', () => {
    renderRack();

    for (const slot of [2, 3, 4, 5]) {
      expect(
        screen.getByRole('button', { name: `UNIT-0${slot} empty slot, available` }),
      ).toBeInTheDocument();
    }
  });
});

describe('Rack readout', () => {
  it('shows the online unit while hovered and returns to the idle summary on leave', async () => {
    const user = userEvent.setup();
    const { readout } = renderRack();
    const online = screen.getByRole('link', { name: /UNIT-01: Mando/ });

    await user.hover(online);
    expect(readout.textContent).toBe(mandoReadout);
    expect(readout).toHaveAttribute('data-state', 'active');
    expect(online).toHaveAttribute('data-active', 'true');

    await user.unhover(online);
    expect(readout.textContent).toBe(idleReadout);
    expect(readout).toHaveAttribute('data-state', 'idle');
  });

  it('shows the matching slot number while an empty bay is hovered', async () => {
    const user = userEvent.setup();
    const { readout } = renderRack();
    const empty = screen.getByRole('button', { name: /UNIT-03 empty slot/ });

    await user.hover(empty);
    expect(readout.textContent).toBe('UNIT-03  EMPTY · SLOT AVAILABLE');
    expect(readout).toHaveAttribute('data-state', 'empty');

    await user.unhover(empty);
    expect(readout.textContent).toBe(idleReadout);
  });

  it('updates on keyboard focus and restores on blur', () => {
    const { readout } = renderRack();
    const online = screen.getByRole('link', { name: /UNIT-01: Mando/ });

    fireEvent.focus(online);
    expect(readout.textContent).toBe(mandoReadout);
    expect(readout).toHaveAttribute('data-state', 'active');

    fireEvent.blur(online);
    expect(readout.textContent).toBe(idleReadout);
    expect(readout).toHaveAttribute('data-state', 'idle');
  });

  it('moves the readout to each unit reached with the Tab key', async () => {
    const user = userEvent.setup();
    const { readout } = renderRack();

    await user.tab();
    expect(screen.getByRole('link', { name: /UNIT-01: Mando/ })).toHaveFocus();
    expect(readout.textContent).toBe(mandoReadout);

    await user.tab();
    expect(screen.getByRole('button', { name: /UNIT-02 empty slot/ })).toHaveFocus();
    expect(readout.textContent).toBe('UNIT-02  EMPTY · SLOT AVAILABLE');
    expect(readout).toHaveAttribute('data-state', 'empty');
  });
});
