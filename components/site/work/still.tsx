import { services, machine } from '@/lib/work'
import { pose } from './pose'

// Orthographic stamp on the job sheet. Project the same corners as the CSS camera.
export function Still({service}:{service:string}) {
  const index = Math.max(0,services.findIndex(s=>s.option===service))
  const p = pose(index)
  const yaw = p.yaw*Math.PI/180, pitch = p.pitch*Math.PI/180
  return <svg className="wk-stamp" aria-hidden="true" viewBox="0 0 500 440" stroke="var(--wk-black)" strokeWidth="6">
    {p.plates.map(({y,z},i)=>{
      function point(x:number,h:number,d:number) {
        const u = x*Math.cos(yaw)-(z+d)*Math.sin(yaw)
        const v = (y+h)*Math.cos(pitch)+(x*Math.sin(yaw)+(z+d)*Math.cos(yaw))*Math.sin(pitch)
        return [250+u*p.zoom,p.y+v*p.zoom].join(',')
      }
      const a = point(-122,-16,71), b = point(122,-16,71), c = point(122,-16,-71), d = point(122,16,71)
      return <g key={machine.layers[i]} fill={['var(--wk-yellow)','var(--wk-pink)','var(--wk-sky)','var(--wk-violet)','var(--wk-mint)','var(--wk-coral)'][i]}>
        <polygon points={[a,b,c,point(-122,-16,-71)].join(' ')}/>
        <polygon points={[a,b,d,point(-122,16,71)].join(' ')}/>
        <polygon points={[b,c,point(122,16,-71),d].join(' ')} fill="var(--wk-blue)"/>
      </g>
    }).reverse()}
  </svg>
}
