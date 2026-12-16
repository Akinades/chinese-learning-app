import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import Modal from './Modal'
import { Button } from './ui'

type Opts = { title: string; message: string; confirmText?: string }
const Ctx = createContext<(o: Opts) => Promise<boolean>>(() => Promise.resolve(false))

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<Opts | null>(null)
  const resolver = useRef<(v: boolean) => void>(() => {})

  const confirm = useCallback((o: Opts) => new Promise<boolean>((resolve) => {
    resolver.current = resolve
    setOpts(o)
  }), [])
  const close = (v: boolean) => { resolver.current(v); setOpts(null) }

  return (
    <Ctx.Provider value={confirm}>
      {children}
      <Modal
        open={!!opts}
        title={opts?.title ?? ''}
        onClose={() => close(false)}
        footer={<>
          <Button variant="ghost" onClick={() => close(false)}>ยกเลิก</Button>
          <Button variant="danger" onClick={() => close(true)}>{opts?.confirmText ?? 'ยืนยัน'}</Button>
        </>}
      >
        <p>{opts?.message}</p>
      </Modal>
    </Ctx.Provider>
  )
}

export const useConfirm = () => useContext(Ctx)
