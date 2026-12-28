import {scene,repeat,box,dot,line,label,ink,coral,mint,gold,blue,paper} from './art'
export default scene(463,290,<>
  {box(20,100,560,410,blue,96)}
  {box(42,128,516,352,ink,78)}
  {line('M73 359a227 212 0 0 1 454 0Z',paper)}
  {line('M389 198Q479 243 495 332','none',29,coral)}
  {repeat(13,i=><g transform={`rotate(${i*15} 300 355)`}>{line('M108 355h24','none',i%3?4:9)}</g>)}
  {label(147,335,27,'E')}{label(453,335,27,'F')}
  {box(269,223,50,66,mint,6,5)}{box(279,233,30,22,paper,1,3)}
  {line('M319 247q12 0 12 22t10 0v-27l-12-12','none',5)}
  {line('M290 327L454 285Q453 290 458 291Q455 296 462 297L310 362Z',gold,2)}
  {line('M300 341L445 293','none',2,paper)}
  {box(463,278,23,12,paper,2,1)}{label(474,287,9,'97%')}
  {dot(300,350,32,coral)}{dot(300,350,11,paper,4)}
  {repeat(7,i=><g transform={`translate(${108+i*64} 420)`}>{dot(0,0,21,[mint,gold,coral][i%3],3)}{label(0,10,29,i%2?'!':'×')}</g>)}
</>,68,236,410,288)
