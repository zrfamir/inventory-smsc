import * as React from "react"

const MOBILE_BREAKPOINT = 768

// Check if running in Capacitor/native mobile app
function isCapacitorApp(): boolean {
  return typeof window !== 'undefined' && 
    (window as any).Capacitor !== undefined
}

// Check if on a mobile device via user agent
function isMobileUserAgent(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

export function useIsMobile() {
  // Initialize with a better default for mobile detection
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    // For Capacitor apps or mobile user agents, default to true
    if (isCapacitorApp() || isMobileUserAgent()) return true
    return window.innerWidth < MOBILE_BREAKPOINT
  })

  React.useEffect(() => {
    const checkMobile = () => {
      // Always consider Capacitor apps and mobile user agents as mobile
      if (isCapacitorApp() || isMobileUserAgent()) {
        setIsMobile(true)
        return
      }
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => checkMobile()
    
    mql.addEventListener("change", onChange)
    checkMobile()
    
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return isMobile
}
