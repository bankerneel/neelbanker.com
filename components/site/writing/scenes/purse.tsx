import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,pink,ink} from './art'
function coin(x:number,y:number,r:number){
 return <g transform={`translate(${x} ${y}) scale(${r/40})`}>
 {dot(2,5,40,coral,3)}{dot(0,0,40,gold,3)}{dot(0,0,31,gold,1)}
 {label(0,11,33,'1')}{line('M-31-9q4-18 24-23','none',3,paper)}</g>
}
export default scene(381,361,<>
  <g transform="rotate(-16 200 240)">{box(104,90,215,254,blue,14)}{box(138,126,144,58,paper,3,4)}{label(210,164,27,'BANK')}</g>
  {line('M53 410Q55 278 153 216L308 270Q373 402 261 466Q180 504 53 410Z',pink)}
  {line('M73 289Q114 128 314 277Q283 404 73 289Z',ink,13)}
  {dot(162,200,19,gold)}{dot(236,336,19,gold)}
  {coin(144,274,39)}{coin(203,266,49)}{coin(265,292,27)}
  {repeat(5,i=>coin(205+i*53,435+Math.sin(i)*52,19+i*5))}
  {line('M532 62L401 165Q355 173 300 277Q280 326 320 342L365 278 428 254 456 312Q470 347 499 320L497 234 606 153Z',mint)}
  {coin(386,293,46)}{coin(337,365,40)}{coin(425,360,39)}
  {line('M339 353C363 368 392 357 421 370M375 359C361 341 385 345 381 360C399 337 405 360 382 360L394 376M380 359l-10 14','none',1.6,ink)}
  {line('M565 271L477 334 421 306Q392 294 390 319L446 390Q470 413 540 349L615 314',mint)}
</>,66,240,395,313)
