import {scene,repeat,box,dot,line,label,tick,paper,coral,mint,gold,blue,pink,loose} from './art'
export default scene(298,288,<>
  {box(-10,350,620,300,blue)}
  {repeat(2,i=><g transform={`translate(${i*426} 0)`}>
    {line('M-70 322L126 317 198 390 163 472 83 502-42 453Z',coral)}
    {line('M-67 320L132 316 191 383 52 413-62 385Z',mint)}
  </g>)}
  {line('M206 349V159M406 347V159','none',14,loose)}
  {line('M206 184Q300 303 406 184','none',6,loose)}
  {line('M407 158L494 189 406 225Z',coral)}
  {box(53,246,135,108,gold,14)}{line('M54 286H187')}
  {box(101,276,37,45,paper,4,5)}{dot(120,297,6,blue,2)}
  {box(79,195,92,50,blue,7)}{line('M37 190L126 143 212 184 126 220Z',blue)}
  {line('M65 203v55','none',6,coral)}
  {repeat(3,i=><g transform={`translate(${440+i*46} ${317+i*9})`}>{box(-19,-22,39,66,[gold,pink,paper][i],15,5)}{dot(0,-41,22,gold,5)}</g>)}
  {dot(298,243,10,paper,4)}{line('M298 251v16','none',3)}
  {box(261,262,74,51,gold,6,2)}{label(298,285,12,'9f2c…e1')}
  <g transform="translate(298 299) scale(2)">{tick(0,0)}</g>
</>,78,228,301,250)
