import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,loose,shade,ink} from './art'
const chest=<>{box(-54,-81,108,80,gold,19,6)}{box(-54,-50,108,50,coral,3,6)}{box(-28,-63,56,12,paper,5,3)}{line('M-39-45v40M39-45v40','none',4)}</>
export default scene(421,426,<>
  {line('M0 352Q200 304 600 351V600H0Z',blue)}
  {line('M0 258L156 276 203 365 0 450Z',mint)}
  {line('M90 345H298V370H90ZM245 370v65h22v-65',gold)}
  {line('M103 128v88h110v-88','none',6,loose)}
  {line('M78 130Q39 83 112 77Q164 4 208 84Q280 87 233 130Z',paper)}
  <g transform="translate(158 214)">{chest}</g><g transform="translate(217 342)">{chest}</g>
  {line('M283 392L344 275H478L555 441 464 518 313 472Z',shade)}
  {box(310,264,200,146,paper,46)}
  <g transform="translate(409 335)">{chest}</g>
  {box(296,364,225,87,mint,16)}
  {repeat(5,i=>box(300+i*46,336,34,35,mint,0,5))}
  {line('M379 450v-37a31 31 0 0 1 62 0v37Z',coral,5)}
  {dot(401,416,6,ink,1)}{line('M401 415h19v4h-13v4h-4v-4h-2Z',gold,1)}
  {dot(423,417,6,gold,1.4)}{line('M423 420q17 5 5 10','none',1)}
  {box(412,428,29,13,paper,3,1)}{label(426,437,9,'you')}
</>,66,246,404,368)
