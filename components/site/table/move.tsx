import type { CSSProperties } from 'react'
import { MOVES, TABLE } from '@/lib/about'
import { Art } from './art'
import { percent, slot } from './geometry'

export function Move() {
  return <section id="move" className="table-zone">
    <div className="invitation">
      <h2 className="big">{TABLE.move}<i aria-hidden="true"/></h2>
      <p>{TABLE.intro}</p>
    </div>
    <ol className="fan">
      {MOVES.map((move,i) => {
        const {left,right,center,angle,drop} = slot(i,MOVES.length)
        return <li key={move.name} style={{
          '--left':percent(left), '--slot':percent(right-left), '--center':percent((center-left)/(right-left)),
          '--angle':angle+'deg','--rest':angle*.55+'deg','--drop':drop*100+'cqw',
        } as CSSProperties}>
          <a href={move.href}>
            <div className="held" data-tone={move.color}>
              <div className="turn">
                <div className="face">
                  <b aria-hidden="true">{i+1}</b>
                  <Art icon={move.icon}/>
                  <h3>{move.name}</h3>
                  <p>{move.line}</p>
                </div>
                <div className="reverse"><p>{move.back}</p><span aria-hidden="true">↗</span></div>
              </div>
            </div>
          </a>
        </li>
      })}
    </ol>
    <button className="night-card" type="button" hidden>
      <span data-tone="paper"><Art icon="sun"/>{TABLE.day}<b>{TABLE.turn}</b></span>
      <span data-tone="blue"><Art icon="moon"/>{TABLE.night}<b>{TABLE.return}</b></span>
    </button>
  </section>
}
