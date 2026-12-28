'use client'
import { useEffect } from 'react'
import { mountReader } from './reader-engine'

export function Reader(){
  useEffect(()=>mountReader(document.querySelector('.ln-reader')!),[])
  return null
}
