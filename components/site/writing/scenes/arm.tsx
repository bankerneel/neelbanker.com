import {scene,repeat,box,dot,line,label,paper,coral,mint,gold,blue,ink,loose} from './art'
export default scene(381,386,<>
  {box(-10,436,620,167,blue)}
  {line('M154 401H401L495 523H191Z',paper)}
  {repeat(4,i=>line(`M${208+i*8} ${431+i*22}h${133+i*9}`,'none',4))}
  {box(40,375,135,69,coral,9)}
  {line('M105 376L205 148 392 226','none',82)}
  {line('M105 376L205 148 392 226','none',64,gold)}
  {dot(205,148,59,blue)}{dot(205,148,26,mint)}
  {dot(512,202,33,coral)}{dot(512,202,16,paper,5)}
  {line('M511 218Q479 324 399 252','none',9,loose)}
  {line('M437 163L389 337 363 368 355 328 402 153Z',blue,6)}
  {line('M357 327L389 337 363 368Z',gold,4)}
  {dot(393,230,45,mint)}{dot(393,230,16,ink)}
  {box(316,383,151,29,coral,4,3)}
  {box(316,379,15,58,ink,2,3)}{box(453,379,15,58,ink,2,3)}
  {box(356,386,50,17,paper,6,1.5)}{label(381,398,10,'Approve')}
  {line('M400 352L424 330 440 346 415 368Z',blue,1.6)}{line('M397 350l5-5 17 17-5 6Z',paper,1.4)}
  {line('M377 379V359Q377 349 387 348L399 350 413 365Q411 375 401 375L386 372V379Q386 384 381.500 384T377 379Z',mint,1.6)}
  {line('M391 372v-7m6 9v-7m6 7v-6','none',1.2)}{line('M379.500 380.500q2-2 4 0','none',.8)}
  {line('M379 382l-3-3m11 3 3-3','none',1)}
</>,74,235,387,342)
