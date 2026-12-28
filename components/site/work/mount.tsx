'use client'
import { useEffect } from 'react'
import { mountWork } from './engine'

export function WorkMount() {
  useEffect(mountWork,[])
  return null
}
