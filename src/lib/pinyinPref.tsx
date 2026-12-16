import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

const KEY = 'show-pinyin'
type Ctx = { show: boolean; setShow: (v: boolean) => void; toggle: () => void }
const PinyinCtx = createContext<Ctx>({ show: true, setShow: () => {}, toggle: () => {} })

/** App-wide "show pinyin" preference (default on, remembered in this browser). */
export function PinyinProvider({ children }: { children: ReactNode }) {
  const [show, setShowState] = useState(() => localStorage.getItem(KEY) !== '0')
  const setShow = useCallback((v: boolean) => { setShowState(v); localStorage.setItem(KEY, v ? '1' : '0') }, [])
  const value = useMemo(() => ({ show, setShow, toggle: () => setShow(!show) }), [show, setShow])
  return <PinyinCtx.Provider value={value}>{children}</PinyinCtx.Provider>
}
export const usePinyin = () => useContext(PinyinCtx)
