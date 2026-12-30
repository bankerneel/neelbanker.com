import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,pink,loose} from './art'
export default scene(479,333,<>
  {repeat(55,i=>line(`M${i*79%610} ${i*163%460}l-8 23`,'none',4,loose))}
  {line('M280 63v359','none',13,loose)}
  {line('M55 252Q87 88 280 82Q484 85 504 252Q442 202 390 252Q335 204 280 252Q218 203 167 252Q111 207 55 252Z',blue)}
  {line('M167 252Q176 132 280 82Q372 120 390 252Q335 204 280 252Q218 203 167 252Z',gold)}
  {repeat(50,i=>{
    const x=59+i%10*52+(Math.floor(i/10)%2)*25
    const y=312+Math.floor(i/10)*41+(i*11%17)
    return <g transform={`translate(${x} ${y})`}>{box(-22,17,44,58,blue,20,4)}{dot(0,0,28,[mint,pink,coral,gold,paper][(i*7+Math.floor(i/10))%5],5)}
      {line('M-13-10l4-4','none',5,paper)}</g>
  })}
  {line('M509 390q17-22-5-49','none',9)}
  {box(449,311,61,45,paper,1,1.5)}{label(479,330,11,'Write it')}{label(479,345,13,'down')}
  {dot(506,347,5,gold,1)}{line('M454 311l5-9 6 9m24 0 4-9 5 9','none',1,blue)}
</>,79,211,472,347)
