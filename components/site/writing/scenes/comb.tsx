import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,pink,ink} from './art'
export default scene(377,323,<>
  {repeat(5,i=><g transform={`translate(0 ${176+i*60})`}>
    {[ink,[pink,blue,mint,coral,gold][i]].map((color,j)=><path key={j}
      d={`M-20 ${i*38-90} C301 ${260-i*110} 42 ${-200+i*64} 199 ${130-54*i} S44 ${400-210*i} 123 ${42-i*33} S219 ${230-i*102} 319 0 H650`}
      stroke={color} strokeWidth={j?24:37}/>)}
  </g>)}
  {box(301,103,165,50,blue,12)}
  {repeat(5,i=>line(`M309 ${162+i*60}h133l22 13-22 12H309Z`,paper,5))}
  {box(288,119,38,351,blue,14)}
  {line('M344 303C367 307 416 269 392 298S345 265 362 298S391 302 417 302','none',10)}
  {line('M344 303C367 307 416 269 392 298S345 265 362 298S391 302 417 302','none',6,mint)}
  {line('M377 303q-14 8-1 18','none',1)}
  {line('M361 326l15-10 15 10v22h-30Z',gold,1.4)}
  {dot(376,322,2,paper,1)}{label(376,343,22,'?')}
</>,78,232,376,300)
