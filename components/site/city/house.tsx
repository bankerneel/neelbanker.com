import type { ReactNode } from 'react'
import type { Place } from '@/lib/city'
import { door, drawing, type Point } from './geometry'
import { ObjectParts } from './objects'

const path=(points:readonly Point[])=>'M'+points.map(([x,y])=>`${+x.toFixed(2)} ${+y.toFixed(2)}`).join('L')+'Z'

/** One building: shadow, side wall and roof, front, then the object bolted to its roof. */
export function HouseDrawing({place:p}:{place:Place}){
  const d=drawing(p)
  const {w,wall,depth,rise,shape,middle,object}=d
  const doorX=w/2-door.w/2
  const seal=shape==='contracts', shop=shape==='platforms'
  const awning=-wall+43+(p.floors-1)*19+2
  const stripes=d.wide?14:8, stripe=(w-8)/stripes
  return <svg className="ct-drawing" viewBox={`${d.box.x} ${d.box.y} ${d.box.w} ${d.box.h}`} aria-hidden="true" data-shape={shape} data-wide={d.wide?"":undefined}>
    <path className="ct-shadow" d={path([[w-2,0],[w+depth-2,-rise],[w+depth+10,-rise],[w+10,0]])}/>
    {d.planes.map((plane,i)=><path key={i} className="ct-plane" data-face={plane.face} d={path(plane.points)}/>)}
    {d.scaffold>0 && <Scaffold w={w} wall={wall} height={d.scaffold} depth={depth} rise={rise}/>}
    <path className="ct-wall" d={path(d.outline)}/>
    {d.roof.length>2 && <path className="ct-cornice" d={`M0 ${-wall}H${w}`}/>}
    {shape==='ai' && <path className="ct-cornice" d={[1,2,3,4,5].map(i=>`M${w*i/6} ${-wall}V${-wall-18*Math.sqrt(1-(i/3-1)**2)}`).join('')}/>}
    {shape==='leadership' && <g className="ct-clock"><circle cx={w/2} cy={-wall-10} r="7.5"/><path d={`M${w/2} ${-wall-14.5}V${-wall-10}H${w/2+3.5}`}/></g>}
    {shape==='wallets' && <path className="ct-pillar" d={[7,w-12].map(x=>`M${x} 0V${-wall+39}h5V0M${x-2} ${-wall+39}h9`).join('')}/>}
    {d.lines.map((line,i)=><text key={line} className="ct-name" x={w/2} y={-wall+22+(i-(d.lines.length-1)/2)*d.size*.98+d.size*.34} fontSize={d.size}>{line}</text>)}
    <g className="ct-windows">
      {d.floors.map((row,i)=><g key={i} data-floor="">
        {shape==='chains' && <path className="ct-link" d={`M${row[0].x} ${row[0].y+6}H${row[row.length-1].x}`}/>}
        {row.map((b,j)=><rect key={j} x={+b.x.toFixed(2)} y={b.y} width={+b.w.toFixed(2)} height={b.h} rx={shape==='chains'?2:0} opacity={b.dim?.45:undefined}/>)}
        {shape==='tools' && <path className="ct-slats" d={Array.from({length:Math.round((w-24)/12)-1},(_,k)=>`M${12+(k+1)*(w-24)/Math.round((w-24)/12)-2.5} ${row[0].y+12}l5 -12`).join('')}/>}
      </g>)}
      {shop && <g data-floor="">
        {[[9,doorX-5],[doorX+door.w+5,w-9]].map(([a,b])=><rect key={a} x={a} y={-20} width={b-a} height={14}/>)}
      </g>}
    </g>
    {shop && <g className="ct-awning">
      {Array.from({length:stripes},(_,i)=><path key={i} data-odd={i%2?'':undefined}
        d={`M${4+i*stripe} ${awning}h${stripe}v9a${stripe/2} 4 0 0 1 ${-stripe} 0Z`}/>)}
    </g>}
    {shape==='site' && <g className="ct-barrier"><path d={`M12 -17H${doorX-10}V-7H12Z`}/>
      <path data-odd="" d={Array.from({length:Math.floor((doorX-26)/14)},(_,i)=>`M${14+i*14} -7l6 -10h6l-6 10Z`).join('')}/></g>}
    {seal && <g className="ct-seal"><circle cx={w/2+door.w/2+(w/2-door.w/2)/2} cy="-13" r="8"/><circle cx={w/2+door.w/2+(w/2-door.w/2)/2} cy="-13" r="4.5"/></g>}
    <g className="ct-door"><rect x={doorX} y={-door.h} width={door.w} height={door.h}/><text x={w/2} y={-door.h/2+4.6} fontSize="13">{p.number}</text></g>
    {object && <g className="ct-sign">
      {shape==='tools' && <path className="ct-post" d={`M${middle.x-26} ${middle.y}V${-wall-rise/2}M${middle.x+26} ${middle.y}V${-wall-rise/2}`}/>}
      {object.posts && <>
        <path className="ct-post" d={`M${middle.x-17*object.scale} ${middle.y}V${object.center}M${middle.x+17*object.scale} ${middle.y}V${object.center}`}/>
        <path className="ct-rail" d={`M${middle.x-32*object.scale} ${middle.y}H${middle.x+32*object.scale}`}/>
      </>}
      <g transform={`translate(${object.x.toFixed(2)} ${object.y.toFixed(2)}) scale(${object.scale.toFixed(3)})`}><ObjectParts name={p.sign!}/></g>
    </g>}
    <path className="ct-focus" d={path([[0,0],[0,-wall],[depth,-wall-rise],[w+depth,-wall-rise],[w+depth,-rise],[w,0]])}/>
  </svg>
}

function Scaffold({w,wall,height,depth,rise}:{w:number;wall:number;height:number;depth:number;rise:number}):ReactNode{
  const posts=[3,w/3,w*2/3,w-3], bay=w/3
  const frame=(dx:number,dy:number,braces:boolean)=>posts.map(x=>`M${x+dx} ${-wall-dy}v${-height}`).join('')+
    [0,1,2].map(i=>`M${3+dx} ${-wall-dy-i*height/2}H${w-3+dx}`).join('')+
    (braces?[0,1].map(row=>[0,1,2].map(i=>{
      const x=i*bay+(i?0:3), end=(i+1)*bay-(i===2?3:0), y=-wall-row*height/2
      return i%2?`M${x} ${y-height/2}L${end} ${y}`:`M${x} ${y}L${end} ${y-height/2}`
    }).join('')).join(''):'')
  return <g className="ct-scaffold">
    <path data-back="" d={frame(depth,rise,false)+posts.map(x=>`M${x} ${-wall-height}l${depth} ${-rise}`).join('')}/>
    <path d={frame(0,0,true)}/>
    {[.5,1].map(k=><path key={k} className="ct-plank" d={path([[0,-wall-height*k],[depth,-wall-height*k-rise],[w+depth,-wall-height*k-rise],[w,-wall-height*k]])}/>)}
  </g>
}
