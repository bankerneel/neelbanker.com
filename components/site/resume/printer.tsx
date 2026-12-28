import { resume as r, RESUME_TOPICS } from '@/lib/resume'

export function Printer() {
  return (
    <>
      <span className="rs-sensor" aria-hidden="true" />
      <div className="rs-printer">
        <div className="rs-panel">
          <div className="rs-display" aria-hidden="true">
            <svg viewBox="0 0 48 32" width="54" fill="currentColor">
              <path d="M10 3h6v12h-6zM32 3h6v12h-6zM6 18h5v5H6zm31 0h5v5h-5zM11 23h26v5H11z" />
            </svg>
            <span>{r.zooms[1].label}</span>
          </div>
          <div className="rs-keys">
            {r.zooms.map(({ id, label }) => (
              <button key={id} data-mode={id} aria-pressed={id === 'page'}>
                <i aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <div className="rs-vents" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className="rs-tray">
          <div className="rs-label">
            <strong>{r.marker}</strong>
            <button className="rs-expand" aria-controls="rs-pens" aria-expanded="false">
              {r.marker}
            </button>
            <span aria-live="polite" data-one={r.found(1)} data-many={r.found(0)}>
              {r.found(0)}
            </span>
            <button data-clear="">{r.clear}</button>
          </div>
          <div className="rs-pens" id="rs-pens">
            {RESUME_TOPICS.map(({ id, label }) => (
              <button key={id} data-pen={id} aria-pressed="false">
                <i aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="rs-slot" aria-hidden="true">
          <i />
        </div>
      </div>
      <noscript>
        <style>{'.rs-keys,.rs-tray,.rs-print,.rs-copy,.rs-display{display:none!important}'}</style>
        <div className="rs-links">
          {r.zooms.map((z) => (
            <a key={z.id} href={'#' + z.id}>
              {z.label}
            </a>
          ))}
        </div>
      </noscript>
      {r.zooms.map((z) => (
        <span className="rs-anchor" key={z.id} id={z.id} />
      ))}
    </>
  )
}
