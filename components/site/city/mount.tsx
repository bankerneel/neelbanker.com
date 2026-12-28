'use client'

import { useEffect } from 'react'
import { mountMap } from './map-engine'
import { mountRooms } from './room-engine'

export function CityMount({rooms=false}:{rooms?:boolean}){
  useEffect(()=>rooms ? mountRooms(document.querySelector('.rm-house')!) : mountMap(document.querySelector('.ct-city')!),[rooms])
  return null
}
