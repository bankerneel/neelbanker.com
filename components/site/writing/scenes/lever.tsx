import {scene,repeat,box,dot,line,label,tick,paper,coral,mint,gold,blue,ink} from './art'
export default scene(419,250,<>
  {box(51,411,501,82,blue,18)}
  {line('M96 412a110 110 0 0 1 220 0Z',gold)}
  {line('M205 410L134 168','none',38)}{line('M205 410L134 168','none',21,paper)}
  {dot(206,402,28,mint)}{dot(135,160,65,coral)}
  {line('M-5 308L71 203Q56 153 100 137L161 117Q184 112 185 138L141 164 96 199 162 176 194 254 128 287 72 371Z',mint)}
  {repeat(3,i=><g transform={`translate(${113+i*9} ${181+i*27}) rotate(-20)`}>{box(0,0,80-i*6,29,mint,15,5)}</g>)}
  {line('M373 380l-51-41v-68m146 102 51-35v-74','none',19)}
  {box(349,328,129,90,coral,25)}{box(368,347,91,42,ink,16,3)}
  {dot(390,367,8,mint,1)}{dot(451,367,8,mint,1)}
  {box(297,144,242,153,gold,9)}
  {label(418,189,28,'why this one')}
  {box(335,204,168,78,paper,3,3)}
  {repeat(3,i=><g transform={`translate(420 ${240+i*12})`}>{dot(-21,-2,4.5,mint,.7)}{tick(-21,-2)}{label(5,0,6,['same field','free Tuesday','met before'][i])}</g>)}
  {dot(322,277,17,mint,5)}{dot(520,277,17,mint,5)}
</>,62,258,416,225)
