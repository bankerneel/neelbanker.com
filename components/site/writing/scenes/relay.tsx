import {scene,repeat,box,line,label,paper,coral,mint,gold,blue,pink} from './art'
export default scene(300,306,<>
  {box(-10,140,620,480,coral)}
  {repeat(7,i=>line(`M${252+i*15} 142L${-700+i*331} 601`,'none',9,paper))}
  {line('M-20 261L119 275 162 230 253 237Q284 239 262 267L205 276 237 346 208 382 97 358-14 380Z',gold)}
  {line('M635 133L471 191 407 221 364 270 407 354 483 297 622 263Z',pink)}
  <g transform="rotate(-10 300 300)">
    {box(124,270,355,68,blue,29)}{line('M156 285h286','none',6,paper)}
    {repeat(4,i=>box(151+i*28,281,30,86-i*5,gold,15,4))}
    {repeat(4,i=>box(335+i*27,245,29,70+i*6,pink,15,4))}
    {box(270,268,60,74,paper,2,2)}{line('M274 278h50m-50 55h50','none',1)}
    {label(300,300,10,'Read this')}{label(300,315,13,'first')}
  </g>
  {line('M64 231h61m-39-25h95M439 382h111m-80 24h51','none',7,paper)}
  {line('M14 266L92 274 75 371 0 380ZM490 178L584 135 600 258 526 290Z',mint)}
</>,78,251,300,303)
