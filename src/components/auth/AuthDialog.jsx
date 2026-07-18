import { useEffect, useRef, useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import ForgotPasswordForm from './ForgotPasswordForm.jsx'
import LoginForm from './LoginForm.jsx'
import RegisterForm from './RegisterForm.jsx'
import UpdatePasswordForm from './UpdatePasswordForm.jsx'

export default function AuthDialog({ open, initialMode = 'sign-in', onClose, returnFocusRef }) {
  const { recoveryMode, clearAuthError } = useAuth()
  const [mode, setMode] = useState(initialMode)
  const dialogRef = useRef(null)
  const isOpen = open || recoveryMode
  const titleIds = {
    'sign-in': 'login-dialog-title',
    'sign-up': 'register-dialog-title',
    'forgot-password': 'forgot-dialog-title',
    'update-password': 'update-dialog-title',
  }

  useEffect(() => {
    if (recoveryMode) setMode('update-password')
    else if (open) setMode(initialMode)
  }, [recoveryMode, open, initialMode])

  useEffect(() => {
    if (!isOpen) return undefined
    const returnFocusElement = returnFocusRef.current
    document.body.classList.add('modal-open')
    window.requestAnimationFrame(() => dialogRef.current?.querySelector('input, button')?.focus())

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !recoveryMode) onClose()
      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.classList.remove('modal-open')
      window.removeEventListener('keydown', handleKeyDown)
      window.requestAnimationFrame(() => returnFocusElement?.focus())
    }
  }, [isOpen, onClose, recoveryMode, returnFocusRef])

  if (!isOpen) return null

  const changeMode = (nextMode) => {
    clearAuthError()
    setMode(nextMode)
  }

  return (
    <div className="auth-dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !recoveryMode && onClose()}>
      <section ref={dialogRef} className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby={titleIds[mode]} id="auth-dialog">
        {!recoveryMode && (
          <button className="auth-dialog-close" type="button" onClick={onClose} aria-label="Cerrar autenticación" id="close-auth-dialog">×</button>
        )}
        <div className="auth-dialog-art" aria-hidden="true">
          <div>
            <span className="brand-mark">A</span>
            <p>Tu viaje continúa aquí.</p>
          </div>
        </div>
        <div className="auth-dialog-form-wrap">
          {mode === 'sign-in' && <LoginForm onChangeMode={changeMode} onSuccess={onClose} />}
          {mode === 'sign-up' && <RegisterForm onChangeMode={changeMode} onSuccess={onClose} />}
          {mode === 'forgot-password' && <ForgotPasswordForm onChangeMode={changeMode} />}
          {mode === 'update-password' && <UpdatePasswordForm onSuccess={onClose} />}
        </div>
      </section>
    </div>
  )
}
