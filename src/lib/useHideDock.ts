import { useEffect } from 'react'

/** Hides the floating mascot companion while the calling page is mounted (the page shows its own mascot). */
export function useHideDock() {
  useEffect(() => {
    document.body.setAttribute('data-hide-dock', '')
    return () => document.body.removeAttribute('data-hide-dock')
  }, [])
}
