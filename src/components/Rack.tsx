import { useState } from 'react';
import type { CSSProperties } from 'react';
import '../styles/rack.css';

/** Minimal, serializable product data accepted by the Rack island. */
export interface RackProduct {
  unitId: string;
  slot: number;
  name: string;
  version: string;
  status: string;
  license: string;
  accent: string;
  href: string;
}

interface RackProps {
  products?: RackProduct[];
  /** Number of visible bays. Defaults to 5 and is clamped to the 2-8 range. */
  slots?: number;
  /** Rack identifier shown in the readout and the meta line. */
  label?: string;
}

const DEFAULT_LABEL = 'RACK-01';

export default function Rack({ products = [], slots = 5, label = DEFAULT_LABEL }: RackProps) {
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const activeSlot = hoveredSlot ?? focusedSlot;

  const total = Math.min(Math.max(Math.trunc(slots), 2), 8);

  const units = new Map<number, RackProduct>();
  for (const product of products) {
    if (product.slot >= 1 && product.slot <= total) {
      units.set(product.slot, product);
    }
  }

  const activeProduct = activeSlot === null ? undefined : units.get(activeSlot);
  const online = units.size;
  const open = total - online;

  let readout: string;
  let readoutState: 'idle' | 'active' | 'empty';
  if (activeSlot === null) {
    readout = `${label.toUpperCase()}  ${online}/${total} UNITS ONLINE`;
    readoutState = 'idle';
  } else if (activeProduct) {
    readout = `${activeProduct.unitId}  ${activeProduct.name.toUpperCase()} ${activeProduct.version} · ${activeProduct.status.toUpperCase()} · ${activeProduct.license} · OPEN ↗`;
    readoutState = 'active';
  } else {
    readout = `UNIT-${String(activeSlot).padStart(2, '0')}  EMPTY · SLOT AVAILABLE`;
    readoutState = 'empty';
  }

  const enterHover = (slot: number) => setHoveredSlot(slot);
  const leaveHover = (slot: number) =>
    setHoveredSlot((current) => (current === slot ? null : current));
  const enterFocus = (slot: number) => setFocusedSlot(slot);
  const leaveFocus = (slot: number) =>
    setFocusedSlot((current) => (current === slot ? null : current));

  return (
    <div className="rack" role="group" aria-label={`${label} product rack`}>
      <div className="rack-shell">
        <div className="rack-readout-row">
          <span aria-hidden="true" />
          <div className="rack-readout" aria-live="polite" aria-atomic="true">
            <span className="rack-prompt" aria-hidden="true">
              &gt;
            </span>
            <span className="rack-readout-text" data-state={readoutState}>
              {readout}
            </span>
            <span className="rack-caret" aria-hidden="true" />
          </div>
          <span aria-hidden="true" />
        </div>

        <ul className="rack-units">
          {Array.from({ length: total }, (_, index) => {
            const slot = index + 1;
            const unitId = `UNIT-${String(slot).padStart(2, '0')}`;
            const product = units.get(slot);
            const active = activeSlot === slot;

            return (
              <li className="rack-row" key={slot}>
                <span className="rack-side" aria-hidden="true" />
                {product ? (
                  <a
                    className="rack-unit rack-unit--online"
                    href={product.href}
                    data-active={active ? 'true' : undefined}
                    style={{ '--unit-accent': product.accent } as CSSProperties}
                    aria-label={`${product.unitId} ${product.name} ${product.version} ${product.license}, ${product.status}. Open the ${product.name} website`}
                    onMouseEnter={() => enterHover(slot)}
                    onMouseLeave={() => leaveHover(slot)}
                    onFocus={() => enterFocus(slot)}
                    onBlur={() => leaveFocus(slot)}
                  >
                    <span className="rack-unit-accent" aria-hidden="true" />
                    <span className="rack-led" aria-hidden="true" />
                    <span className="rack-unit-label">
                      <span className="rack-unit-code">{product.unitId}</span>{' '}
                      <span className="rack-unit-name">{product.name}</span>
                    </span>{' '}
                    <span className="rack-vent" aria-hidden="true" />
                    <span className="rack-version">{product.version}</span>{' '}
                    <span className="rack-divider" aria-hidden="true" />
                    <span className="rack-license" aria-hidden="true">
                      {product.license}
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="rack-unit rack-unit--empty"
                    data-active={active ? 'true' : undefined}
                    aria-disabled="true"
                    aria-label={`${unitId} empty slot, available`}
                    onClick={() => enterFocus(slot)}
                    onMouseEnter={() => enterHover(slot)}
                    onMouseLeave={() => leaveHover(slot)}
                    onFocus={() => enterFocus(slot)}
                    onBlur={() => leaveFocus(slot)}
                  >
                    <span className="rack-led rack-led--off" aria-hidden="true" />
                    <span className="rack-unit-code">{unitId}</span>
                    <span className="rack-vent" aria-hidden="true" />
                    <span className="rack-slot" aria-hidden="true" />
                  </button>
                )}
                <span className="rack-side" aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rack-meta">
        <span>
          {label} · {total}U
        </span>
        <span>
          {online} online · {open} open
        </span>
      </div>
    </div>
  );
}
