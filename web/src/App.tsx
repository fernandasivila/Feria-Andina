import { useState } from 'react'
import './App.css'
import { BuyerView } from './components/BuyerView'
import { CooperativeView } from './components/CooperativeView'
import { LoginView } from './components/LoginView'
import { ROLE_LABELS } from './constants/cooperatives'
import type { User } from './types/api'

const STORAGE_KEY = 'feria-andina.user'

function parseStoredUser(raw: string | null): User | null {
  if (!raw) {
    return null
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return null
    }
    const candidate = parsed as Partial<User>
    if (
      typeof candidate.id === 'string' &&
      typeof candidate.name === 'string' &&
      typeof candidate.email === 'string' &&
      (candidate.role === 'buyer' || candidate.role === 'cooperative') &&
      (candidate.cooperativeId === null ||
        typeof candidate.cooperativeId === 'string')
    ) {
      return {
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        role: candidate.role,
        cooperativeId: candidate.cooperativeId,
      }
    }
    return null
  } catch {
    return null
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') {
      return null
    }
    return parseStoredUser(window.localStorage.getItem(STORAGE_KEY))
  })

  function handleAuthenticated(nextUser: User): void {
    setUser(nextUser)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    }
  }

  function handleLogout(): void {
    setUser(null)
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              FA
            </span>
            <div>
              <strong className="brand-title">Feria Andina</strong>
              {user && (
                <div className="user-subtitle">
                  <span>{user.name}</span>
                  <span
                    className={`badge ${
                      user.role === 'buyer' ? 'badge-buyer' : 'badge-coop'
                    }`}
                  >
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>
              )}
            </div>
          </div>

          {user && (
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={handleLogout}
            >
              Cambiar cuenta
            </button>
          )}
        </div>
      </header>

      <main className="main-content">
        {!user ? (
          <LoginView onAuthenticated={handleAuthenticated} />
        ) : user.role === 'buyer' ? (
          <BuyerView user={user} />
        ) : (
          <CooperativeView user={user} />
        )}
      </main>
    </div>
  )
}

export default App
