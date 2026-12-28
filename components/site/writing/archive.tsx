'use client'
import { useEffect } from 'react'
import { mountArchive } from './archive-engine'

export function Archive(){
  useEffect(()=>mountArchive(document.querySelector('.ln-archive')!),[])
  return null
}
