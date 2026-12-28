import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,ink} from './art'
export default scene(408,340,<>
  {dot(130,281,87,gold)}{dot(130,281,42,mint)}
  {line('M190 250H334V364H305V325H281V355H239V313H190Z',gold)}
  {repeat(6,i=>box(215+20*i,219-(i%3)*31,16,16,i%2?coral:blue,0,3))}
  {box(302,162,209,289,ink,31)}{box(290,149,209,289,blue,31)}
  {box(311,174,171,55,paper,8,4)}
  {line('M287 221H479Q508 221 508 251V404Q508 439 479 439H317Q287 439 287 409Z',coral)}
  {box(304,251,171,151,paper,8,4)}
  {line('M498 285h40v-97','none',15)}{box(522,165,35,59,gold,14,5)}
  {repeat(4,i=><g transform={`translate(323 ${273+i*34})`}>
    {dot(0,0,5,ink,2)}
    {line(i===2?'M0 0l9-10':'M0 0l9 10','none',5)}
    {box(31,-12,103,25,i===2?mint:gold,4,1)}
  </g>)}
  {label(404,348,7,'Paymaster')}
  {dot(443,334,5,gold,1)}
  {repeat(8,i=><g transform={`rotate(${i*45} 443 334)`}>{line('M443 327v-2','none',1)}</g>)}
  {line('M365 345l6-11','none',3.5)}{dot(371,334,3.6,coral,1)}
</>,90,215,399,325)
