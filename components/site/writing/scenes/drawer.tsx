import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,ink} from './art'
export default scene(296,365,<>
  {box(88,65,319,457,blue,20)}{box(113,92,268,104,paper,4)}{box(197,131,96,21,coral,6)}
  {box(111,222,268,206,ink)}
  {line('M111 266L64 388 74 455H444L379 266Z',mint)}
  {box(179,294,111,26,blue,12,5)}{line('M238 301l-62-85 89-48','none',16)}
  {dot(176,216,17,gold,6)}{line('M234 183Q271 121 311 181L361 210 246 243Z',coral)}
  {line('M256 245L349 218 393 399H209Z',gold,0)}
  {repeat(4,i=><g transform={`translate(${138+i*22} ${310+i*18}) rotate(${i%2?2:-4})`}>
    {box(0,0,194,29,paper,1,1.5)}{line('M9 10h64m48 0h57M9 16h48m72 0h40','none',1)}
  </g>)}
  {box(248,351,101,14,paper,1,1)}{box(253,363,106,14,paper,1,1)}
  {label(295,360,3.9,'Nothing leaves the building.')}
  {label(296,372,3.9,'Nothing leaves the building.')}
  {box(63,396,382,98,coral,8)}{box(201,429,115,25,paper,6)}
  {box(453,164,94,103,paper,12)}{dot(500,216,31,paper,4)}
  {dot(489,216,4,ink,2)}{dot(511,216,4,ink,2)}
  {line('M441 450Q555 480 504 367','none',13)}
  {box(481,332,48,43,gold,8,5)}{line('M492 330v-25m22 25v-25','none',6)}
</>,78,238,288,321)
