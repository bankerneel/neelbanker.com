import {scene,repeat,box,dot,line,tick,paper,coral,mint,gold,blue,pink,ink} from './art'
export default scene(326,215,<>
  {box(-10,390,630,196,blue)}{box(-10,391,620,40,mint)}
  {line('M95 156Q32 102 105 81Q148 18 194 92Q239 139 171 164L151 222L76 198Z',paper)}
  {line('M83 175l74 24m-48-39 6-32m17 37 12-28','none',5)}
  {box(174,110,407,30,ink)}
  {repeat(4,i=><g transform={`translate(${189+i*105} 127) rotate(${[6,-3,3,9][i]})`}>
    {box(4,8,82,131,ink,0,3)}{box(0,0,82,131,[pink,paper,gold,paper][i],0,4)}
    {box(27,-23,28,43,coral,7,4)}{dot(41,-10,4,paper,2)}
    {line('M12 34h54M12 44h33M12 115h50','none',2)}
    {i===1?<>{line('M22 60v44M22 66q0 15 15 15h16','none',1.5)}
      {dot(22,60,4,gold,1)}{dot(22,104,4,blue,1)}{dot(53,81,8,mint,1)}{tick(53,81)}</>:line('M12 64h43M12 78h58M12 92h22','none',3)}
  </g>)}
  {repeat(2,i=><g transform={`translate(${125+350*i} 387)`}>{dot(0,-95,14,gold)}{line('M-96 0a96 89 0 0 1 192 0Z',paper)}{line('M-67-24q6-26 36-38','none',9,mint)}{box(-110,0,220,18,coral,8)}</g>)}
  {line('M306 403v-71m-18 0h36')}{line('M239 452a67 67 0 0 1 134 0Z',gold)}{box(225,449,162,24,ink,9)}
</>,72,218,326,174)
