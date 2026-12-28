import { expect,test } from 'vitest'
import { changePlace,locate } from '@/components/site/writing/place'

test('return to the precise offset after an omitted section or sentence detour',()=>{
  const here=locate([-500,-200,0,600],275)
  const short=changePlace('full','short',here,[1,3],{})
  expect(short.target).toEqual({index:1,offset:0})
  const out=changePlace('short','sentence',short.target!,[1,3],short.memory)
  expect(changePlace('sentence','full',here,[1,3],out.memory).target).toEqual({index:2,offset:275})
  expect(changePlace('short','full',{index:3,offset:50},[1,3],short.memory).target).toEqual({index:3,offset:0})
})
