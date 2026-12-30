import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,ink} from './art'
export default scene(354,333,<>
  {line('M48 185L231 65Q303 20 379 67L552 187 552 354 49 354Z',blue)}
  {repeat(3,i=><g transform={`translate(${117+183*i} ${i===1?133:259})`}>
    {dot(0,0,105,[mint,gold,coral][i])}{dot(0,0,87,paper,5)}
    {repeat(12,j=><g transform={`rotate(${j*30})`}>{line('M0-77v11','none',4)}</g>)}
    <g transform={`rotate(${i*112})`}>{line('M-46-21L0 0V-59')}</g>{dot(0,0,9,blue,4)}
  </g>)}
  {box(181,165,252,378,ink,36)}{box(174,156,252,378,mint,36)}
  {box(188,172,224,338,paper,22,5)}{box(260,181,80,14,ink,7,1)}
  {box(199,303,201,60,gold,30,4)}{label(264,342,26,'Pending')}
  {dot(334,333,5,ink,1)}{dot(374,333,5,ink,1)}
  {line('M347 321h14c0 12-14 12-14 24h14c0-12-14-12-14-24Z',paper,1.4)}
  {line('M345 320h18m-18 26h18','none',2)}{line('M350 325h8l-4 6Zm0 18h8l-4-4Z',coral,.7)}
</>,62,227,302,336)
