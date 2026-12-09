import { useState, type FormEvent } from 'react'
import { QUICK_LOGIN_ACCOUNTS } from '../constants/cooperatives'
import { getErrorMessage, loginByEmail } from '../services/api'
import type { User } from '../types/api'

interface LoginViewProps {
  onAuthenticated: (user: User) => void
}

export function LoginView({ onAuthenticated }: LoginViewProps) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function submitEmail(targetEmail: string): Promise<void> {
    const trimmed = targetEmail.trim()
    if (!trimmed) {
      setErrorMessage('Ingresá un correo electrónico para continuar.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)

    try {
      const user = await loginByEmail(trimmed)
      onAuthenticated(user)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    void submitEmail(email)
  }

  return (
    <section className="stack-lg">
      <div className="card hero-card">
        <span className="eyebrow">Mercado cooperativo</span>
        <h1>Ingresá a Feria Andina</h1>
        <p className="muted">
          Elegí una cuenta de prueba para cambiar rápido entre comprador y
          cooperativa, o ingresá con tu correo.
        </p>
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="card stack-md">
        <h2>Acceso rápido por rol</h2>
        <div className="stack-sm">
          {QUICK_LOGIN_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              className="quick-account-btn"
              disabled={isLoading}
              onClick={() => {
                setEmail(account.email)
                void submitEmail(account.email)
              }}
            >
              <span className="quick-account-main">
                <strong>{account.label}</strong>
                <span className="quick-account-email">{account.email}</span>
              </span>
              <span
                className={`badge ${
                  account.role === 'buyer' ? 'badge-buyer' : 'badge-coop'
                }`}
              >
                {account.roleLabel}
              </span>
            </button>
          ))}
        </div>
      </div>

      <form className="card stack-md" onSubmit={handleFormSubmit}>
        <h2>Ingresar con correo</h2>
        <div className="field">
          <label htmlFor="login-email">Correo electrónico</label>
          <input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="ej. rosa@manosdelaquebrada.org"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isLoading}
        >
          {isLoading ? 'Ingresando...' : 'Continuar'}
        </button>
      </form>
    </section>
  )
}
