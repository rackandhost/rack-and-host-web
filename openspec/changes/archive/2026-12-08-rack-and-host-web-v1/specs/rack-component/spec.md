# Spec: Interactive Rack Component

## Purpose
Define the Rack hardware-inspired product showcase component based on `design-reference/project/Rack4.dc.html` and `Guide05.dc.html`.

## ADDED Requirements

### Requirement: Collection-Driven Rack Slots
The Rack component SHALL render 5 rack slots (`UNIT-01` through `UNIT-05`) populated dynamically from the `products` Content Collection.

#### Scenario: Rendering active and empty units
- **WHEN** the `products` collection contains Mando in `UNIT-01`
- **THEN** `UNIT-01` renders as an online unit (`Mando`, `v3.0.0`, `Stable`, `GPL-3.0`, `#CBA6F7` accent, live LED indicator, and link to `https://getmando.rackandhost.com`), and `UNIT-02`–`UNIT-05` render as empty available slots

### Requirement: Interactive Readout and Keyboard Accessibility
Hovering or focusing a rack unit SHALL update the Rack readout bar without layout shift.

#### Scenario: Focusing an online unit via keyboard
- **WHEN** a user tabs onto `UNIT-01` (`Mando`)
- **THEN** the readout updates to `UNIT-01  MANDO v3.0.0 · STABLE · GPL-3.0 · OPEN ↗` in `#18FDC4`, the unit shifts horizontally cleanly, and `aria-label` describes the product and target destination

#### Scenario: Focusing an empty slot
- **WHEN** a user hovers or focuses an empty bay (`UNIT-02`..`UNIT-05`)
- **THEN** the readout displays `UNIT-02  EMPTY · SLOT AVAILABLE` (matching the slot number) and returns to `RACK-01  1/5 UNITS ONLINE` on blur/leave
