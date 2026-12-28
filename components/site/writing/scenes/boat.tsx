import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,ink} from './art'
export default scene(379,369,<>
  {box(-10,171,620,460,blue)}
  {line('M240 144H365L338 179H265Z',coral,5)}
  {box(269,118,57,26,paper,1,4)}{line('M300 118V48','none',5)}
  {line('M219 86L300 55 384 88','none',3)}
  {repeat(6,i=>line(`M${220+i*27} ${78+Math.abs(i-2.5)*10-19}l10 21 12-21Z`,[coral,mint,gold][i%3],2))}
  {line('M83 175q34-13 68 0t68 0 68 0 68 0 68 0 68 0','none',7,paper)}
  {box(89,208,422,264,ink,27)}{box(116,235,368,210,mint,11)}
  {line('M151 446v51h308v-51M222 494v71M365 494v71','none',29)}
  {line('M151 446v51h308v-51M222 494v71M365 494v71','none',14,coral)}
  {repeat(5,i=><g transform={`translate(${185+i%3*115} ${300+Math.floor(i/3)*92})`}>
    {dot(0,0,43,paper,6)}<g transform={`rotate(${i*41})`}>{line('M0 0l-22-19','none',5)}</g>{dot(0,0,6,coral,2)}
  </g>)}
  {dot(379,369,29,paper,3)}
  {line('M357 368a22 22 0 0 1 44 0','none',4,gold)}{line('M357 368q0-6 4-12','none',4,coral)}
  {line('M379 369l-20-4','none',2)}{dot(379,369,3,ink,1)}{label(379,382,8,'batcher')}
</>,70,250,344,338)
