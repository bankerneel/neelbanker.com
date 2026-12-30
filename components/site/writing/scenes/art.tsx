import type { ReactNode } from 'react'
export const ink='var(--ln-ink)', paper='var(--ln-paper)', blue='var(--ln-blue)', gold='var(--ln-yellow)', mint='var(--ln-mint)', coral='var(--ln-coral)', pink='var(--ln-pink)', loose='var(--ln-loose)', shade='var(--ln-ground2)'
export const repeat=(n:number,draw:(i:number)=>ReactNode)=>Array.from({length:n},(_,i)=><g key={i}>{draw(i)}</g>)
export const label=(x:number,y:number,size:number,text:string,fill=ink)=><text x={x} y={y} textAnchor="middle" fontFamily="HostS" fontWeight="800" fontSize={size} stroke="none" fill={fill}>{text}</text>
export function scene(x:number,y:number,art:ReactNode,size=72,mid=240,mx=x,my=y){
  const square=(cx:number,cy:number,size:number)=>({x:Math.min(600-size,Math.max(0,cx-size/2)),y:Math.min(600-size,Math.max(0,cy-size/2)),size})
  return {depths:[square(300,300,600),square(mx,my,mid),square(x,y,size)] as const,art}
}
export const dot=(cx:number,cy:number,r:number,fill=paper,strokeWidth=8)=><circle {...{cx,cy,r,fill,strokeWidth}}/>
export const box=(x:number,y:number,width:number,height:number,fill=paper,rx=0,strokeWidth=8)=><rect {...{x,y,width,height,fill,rx,strokeWidth}}/>
export const line=(d:string,fill='none',strokeWidth=8,stroke=ink)=><path {...{d,fill,strokeWidth,stroke}}/>
export const tick=(x:number,y:number)=><g transform={`translate(${x} ${y})`}>{line('M-3 0l2 2 5-5','none',1.5)}</g>
