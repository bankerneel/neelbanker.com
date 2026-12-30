import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,pink} from './art'
export default scene(373,341,<>
  {repeat(4,i=><g transform={`rotate(${i*90} 300 300)`}>{box(228,25,144,130,[mint,coral,pink,gold][i],42)}{line('M253 51h94','none',8,paper)}</g>)}
  {dot(311,314,201)}{dot(300,300,201,blue)}
  {repeat(4,i=><g transform={`rotate(${i*90+45} 300 300) translate(300 137)`}>
    {box(-31,-27,62,60,paper,8,5)}{dot(0,0,21,[gold,mint,coral,pink][i],5)}{dot(-6,-6,7,paper,0)}
  </g>)}
  {box(169,219,271,178,gold,4)}
  {line('M171 204Q239 187 300 217Q359 187 429 204V375Q367 364 300 386Q242 364 171 375Z',paper,5)}
  {line('M300 217v166M193 234h84m-84 15h62m-62 15h77m-77 16h63m-63 15h81m-81 16h72m-72 16h65','none',3)}
  {repeat(4,i=><g transform={`translate(318 ${226+i*23})`}>{line(`M0 12Q${38-i*6} -15 21 8T38 4T59 9L${82+i*4} 6`,'none',1.7)}</g>)}
  {line('M360 355l-8 22 9-4 4 7 8-26 8 24 4-8 9 4-8-23Z',gold,1)}
  {dot(373,341,25,coral,1.5)}
  {repeat(32,i=><g transform={`rotate(${i*11.25} 373 341)`}>{line('M373 317v4','none',.8)}</g>)}
  {dot(373,341,18,coral,1)}{label(373,343,8,'agreed')}
</>,68,218,349,298)
