'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/use-theme'

const colors = {
  light: { 'cal-brand': '#193fff', 'cal-bg': '#ffffff', 'cal-bg-muted': '#f1f2fb' },
  dark: { 'cal-brand': '#7f95ff', 'cal-bg': '#11141d', 'cal-bg-muted': '#1b2030' },
}

export function Calendar() {
  const frame = useRef<HTMLDivElement>(null)
  const theme = useTheme()
  const [Cal, setCal] = useState<typeof import('@calcom/embed-react').default>()
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    let active = true
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      import('@calcom/embed-react').then(async module => {
        if (!active) return
        setCal(() => module.default)
        const cal = await module.getCalApi({namespace:'15min'})
        if (active) cal('ui', {hideEventTypeDetails:true, layout:'month_view', cssVarsPerTheme:colors})
      }).catch(() => { /* The direct booking link stays available. */ })
    },{rootMargin:'360px'})
    observer.observe(frame.current!)
    return () => { active = false; observer.disconnect() }
  },[])
  return <div className="wk-calendar" ref={frame}>
    {Cal && theme && <Cal key={theme} namespace="15min" calLink="neelbanker/15min"
      style={{width:'100%', height:'100%', overflow:'scroll'}}
      config={{layout:'month_view', useSlotsViewOnSmallScreen:'true', theme}}/>}
  </div>
}
