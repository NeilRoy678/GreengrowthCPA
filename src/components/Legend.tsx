import { useState } from "react";
import { AFFORDANCE, AFFORDANCE_ORDER } from "../lib/affordance";
import { StateTag } from "./Affordance";
import { IconInfo, IconClose } from "./icons";

/** The affordance key (Challenge 08). Collapsible so it teaches on first
 *  glance without permanently eating space. Reads from the same AFFORDANCE
 *  map the fields do, so the key can never lie. */
export function Legend() {
  const [open, setOpen] = useState(false);
  return (
    <div className="legend-wrap">
      <button className="legend-toggle" onClick={() => setOpen((o) => !o)}>
        <IconInfo size={14} /> What do the states mean?
      </button>
      {open && (
        <div className="legend-pop card">
          <div className="legend-head">
            <b>Interaction & data states</b>
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
              <IconClose size={15} />
            </button>
          </div>
          <div className="legend-grid">
            {AFFORDANCE_ORDER.map((s) => (
              <div className="legend-item" key={s}>
                <StateTag state={s} />
                <p>{AFFORDANCE[s].meaning}</p>
              </div>
            ))}
          </div>
          <div className="legend-foot muted">
            Underlined values are clickable — click any number to trace it to its source.
          </div>
        </div>
      )}
    </div>
  );
}

/** Always-visible inline strip version for the return header. */
export function LegendStrip() {
  return (
    <div className="legend-strip">
      {AFFORDANCE_ORDER.map((s) => (
        <span className="legend-strip-item" key={s} title={AFFORDANCE[s].meaning}>
          <StateTag state={s} />
        </span>
      ))}
    </div>
  );
}
