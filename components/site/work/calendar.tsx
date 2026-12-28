'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/use-theme'

const colors = {
  light: {
    'cal-brand': '#193fff', 'cal-bg': '#ffffff', 'cal-bg-muted': '#f1f2fb',
    'cal-bg-subtle': '#e6ebfc', 'cal-bg-emphasis': '#d5def8',
    'cal-border': '#b9c4df', 'cal-border-subtle': '#dae1f3', 'cal-border-emphasis': '#8191bc',
    'cal-text': '#232a40', 'cal-text-emphasis': '#101116',
  },
  dark: {
    'cal-brand': '#7f95ff', 'cal-bg': '#11141d', 'cal-bg-muted': '#1b2030',
    'cal-bg-subtle': '#242e45', 'cal-bg-emphasis': '#324164',
    'cal-border': '#485779', 'cal-border-subtle': '#313b55', 'cal-border-emphasis': '#788ab1',
    'cal-text': '#e0e7ff', 'cal-text-emphasis': '#f5f4ee',
  },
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
      style={{width:'100%', colorScheme:'light'}}
      config={{layout:'month_view', useSlotsViewOnSmallScreen:'true', theme}}/>}
  </div>
}
