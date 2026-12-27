'use client'

import { useEffect } from 'react'
import { mountAce } from './ace-engine'

export function AceMount() {
  useEffect(() => mountAce(document.getElementById('ace-track')!), [])
  return null
}
