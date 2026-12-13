import { useState } from 'react'
import { ArrowRight, CalendarDays, Ticket } from 'lucide-react'
import { api } from '../api'

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isRegistering = mode === 'register'

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { user, token } = await api(`/api/auth/${isRegistering ? 'register' : 'login'}`, {
        token: null,
        method: 'POST',
        body: form,
      })
      onAuth({ user, token })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="auth-story-overlay" />
        <div className="auth-story-content">
          <a className="brand brand-light" href="/">
            <span className="brand-mark"><Ticket size={21} /></span>
            <span>Gather<span className="brand-period">.</span></span>
          </a>
          <div className="story-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> A little more life, live</p>
            <h1>Make room<br />for <em>memories.</em></h1>
            <p className="story-description">Find the shows, gatherings and big nights that bring people together.</p>
          </div>
          <div className="story-foot"><CalendarDays size={17} /> Your next favorite night is out there.</div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <p className="eyebrow auth-eyebrow">{isRegistering ? 'START SOMETHING GOOD' : 'WELCOME BACK'}</p>
          <h2>{isRegistering ? 'Create your account' : 'Sign in to Gather'}</h2>
          <p className="form-subtitle">{isRegistering ? 'One account. A calendar full of possibilities.' : 'Your next great night is just around the corner.'}</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            {isRegistering && (
              <label>
                Your name
                <input name="name" autoComplete="name" required value={form.name} onChange={update} placeholder="Jordan Lee" />
              </label>
            )}
            <label>
              Email address
              <input name="email" type="email" autoComplete="email" required value={form.email} onChange={update} placeholder="you@example.com" />
            </label>
            <label>
              Password
              <input name="password" type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} minLength={isRegistering ? 8 : undefined} required value={form.password} onChange={update} placeholder={isRegistering ? 'At least 8 characters' : 'Enter your password'} />
            </label>
            <button className="button button-primary auth-submit" disabled={submitting}>
              {submitting ? 'One moment…' : isRegistering ? 'Create account' : 'Sign in'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="switch-mode">
            {isRegistering ? 'Already have an account?' : 'New to Gather?'}
            <button onClick={() => { setError(''); setMode(isRegistering ? 'login' : 'register') }}>
              {isRegistering ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="auth-terms">By continuing, you agree to keep the good times rolling responsibly.</p>
        </div>
      </section>
    </main>
  )
}

export default AuthScreen
