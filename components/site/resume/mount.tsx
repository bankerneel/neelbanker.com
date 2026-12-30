'use client'
import { useEffect } from 'react'
import { mountResume } from './engine'

export function ResumeMount() {
  useEffect(() => mountResume(document.querySelector<HTMLElement>('.rs')!), [])
  return null
}
