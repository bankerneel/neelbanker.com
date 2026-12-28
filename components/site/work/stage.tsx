import { machine, services, work } from '@/lib/work'

import { Machine } from './machine'
import { WorkMount } from './mount'

export function Stage() {
  return <div className="wk-stage" data-stop="0">
    <WorkMount/>
    <div className="wk-plaque" aria-hidden="true">{machine.name}</div>
    <Machine/>
    <div className="wk-controls">
      <label htmlFor="wk-dial">{work.dial}</label>
      <div className="wk-knob">
        <input id="wk-dial" type="range" min="0" max="3" step="1" defaultValue="0" aria-valuetext={services[0].stop}/>
        {[0,1,2,3].map(i=><b key={i} style={{transform:'rotate('+(i*80-120)+'deg)'}}/>)}
        <i/>
      </div>
      <div className="wk-scale">{services.map(s => <a key={s.id} href={'#'+s.id}>{s.stop}</a>)}</div>
    </div>
  </div>
}
