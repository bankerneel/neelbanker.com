import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,pink,shade,ink,loose} from './art'
export default scene(392,424,<>
  <ellipse cx="303" cy="486" rx="208" ry="39" fill={shade} stroke="none"/>
  {line('M155 150H377V195Q423 206 423 276V449Q423 488 385 488H150Q109 488 109 448V255Q109 209 155 195Z',mint)}
  {repeat(15,i=><g transform={`translate(${154+i%5*54} ${435-Math.floor(i/5)*58-(i*29%47)})`}>{dot(0,0,33,coral,4)}{dot(-3,-4,29,gold,3)}{label(-3,6,29,'1')}</g>)}
  {line('M139 332v-73l19-23','none',14,paper)}
  {box(127,112,279,68,blue,12)}
  {box(233,62,75,100,paper,36)}{box(253,82,35,68,mint,16,5)}
  {box(210,119,118,94,gold,14)}{dot(270,159,12,ink)}{line('M270 164v23')}
  {dot(358,424,20,ink,3)}
  {line('M485 464Q575 483 535 410','none',6,loose)}
  {line('M393 439Q453 355 505 440Q541 498 433 471Z',pink,4)}
  {dot(458,395,25,pink,4)}{dot(458,395,14,coral,2)}{dot(427,419,4,ink,1)}
  {dot(396,438,4,ink,1)}
  {line('M401 425l-17-15m17 19-21-2','none',1)}
  {line('M375 428l3-16q19-7 30 11l-5 2 2 5-6-1-3 6Z',gold,1)}
  {label(391,423,6,'0.0001')}
  {line('M422 462Q390 449 398 434Q402 429 407 438L425 449',pink,2)}
</>,62,226,406,397)
