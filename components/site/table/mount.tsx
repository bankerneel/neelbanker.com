'use client'

import { useEffect } from 'react'
import { flipTheme } from '../theme-button'
import { mountTable } from './engine'

export function TableMount() {
  useEffect(() => mountTable(document.getElementById('facts')!, document.getElementById('move')!, flipTheme), [])
  return null
}
