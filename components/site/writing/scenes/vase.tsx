import {scene,repeat,box,dot,line,paper,coral,mint,gold,blue,pink,ink} from './art'
export default scene(339,293,<>
  {box(151,458,222,114,blue)}{box(121,440,279,51,paper)}
  {line('M191 85H334Q275 164 356 236Q442 334 318 415L338 440H185L205 415Q81 334 167 236Q249 164 191 85Z',gold)}
  {box(173,71,179,35,coral,15)}
  {line('M181 223Q265 254 346 223M164 246Q249 276 361 247M170 381Q267 412 355 381','none',9,blue)}
  {line('M176 325Q165 303 184 277','none',13,paper)}
  {line('M600 412L482 314 436 334 498 438 611 514',mint)}
  <g transform="rotate(-35 418 264)">
    {box(412,200,27,246,coral,5,5)}{box(357,183,144,68,blue,7,6)}{box(351,176,28,82,paper,2,5)}
    {repeat(3,i=>box(392,313+i*23,64,25,mint,13,4))}
  </g>
  {line('M369 255l-26 19 6 12-24 20 7 6-27 37m24-45-26-5','none',2)}
  {repeat(3,i=><g transform={`rotate(${i*24} 339 296)`}>{line('M330 297l-8 9M347 294l7 5','none',1.3)}</g>)}
  {dot(337,297,11,coral,1.4)}{line('M337 289v18','none',1)}
  {dot(338,285,7,ink,1)}{dot(335,284,1.4,paper,0)}{dot(341,284,1.4,paper,0)}
  {line('M346 293q10 0 9-11m-2-7 2 4 3-5','none',1.4)}{dot(355,281,3,pink,1)}
</>,64,218,350,277)
