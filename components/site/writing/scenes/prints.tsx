import {scene,repeat,box,dot,line,paper,coral,mint,gold,blue,ink} from './art'
const hex='90a12b34c56d78ef'
export default scene(328,416,<>
  {box(49,69,503,362,blue,17)}{box(78,99,443,278,mint)}
  {line('M137 171h118l31 31h154v151H137Z',gold)}
  {box(144,220,310,131,gold,4)}{line('M293 222v128M146 275h305')}
  {dot(293,275,37,coral)}{dot(293,275,23,coral,3)}
  {line('M112 206l71-73m-58 103 86-88m196 40 52-55','none',11,paper)}
  {box(-10,369,630,209,blue)}{box(155,349,284,47,ink,16)}
  {line('M203 379H395L453 512 136 512Z',paper,5)}
  {line('M175 494h96m85 0h58','none',3)}
  <g transform="translate(309 437)" stroke="none" fill={ink} fontFamily="JbmS" fontSize="4.6">
    {repeat(8,i=>{
      const r=6+5*i,x=.653*r,y=.871*r
      const id='ln-ridge'+i
      return <><path id={id} fill="none" d={`M${-x} ${y}A${r} ${1.15*r} 0 1 1 ${x} ${y}`}/>
        <text letterSpacing="2.2"><textPath href={'#'+id} startOffset="1">{hex.repeat(5).slice(i,i+Math.round((4.86*r*1.07)/5))}</textPath></text></>
    })}
  </g>
</>,55,225,301,419)
