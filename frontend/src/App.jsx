import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, LogOut, Ticket, UserRound } from 'lucide-react'
import { api, clearToken, getToken, saveToken } from './api'
import AuthScreen from './components/AuthScreen'
import AdminPanel from './components/AdminPanel'
import BookingsPage from './components/BookingsPage'
import EventsPage from './components/EventsPage'
import './App.css'

function App() {
  const [token, setToken] = useState(getToken())
  const [user, setUser] = useState(null)
  const [events, setEvents] = useState([])
  const [activePage, setActivePage] = useState('events')
  const [loading, setLoading] = useState(Boolean(getToken()))
  const [notice, setNotice] = useState('')

  const loadEvents = useCallback(async (filters = {}) => {
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value !== '' && value != null),
    )
    const path = query.size ? `/api/events/search?${query}` : '/api/events'
    const result = await api(path, { token })
    setEvents(result.events)
  }, [token])

  useEffect(() => {
    if (!token) return
    let active = true
    Promise.all([api('/api/auth/me', { token }), api('/api/events', { token })])
      .then(([identity, eventResult]) => {
        if (!active) return
        setUser(identity.user)
        setEvents(eventResult.events)
      })
      .catch(() => {
        if (!active) return
        clearToken()
        setToken(null)
        setUser(null)
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [token])

  const handleAuth = ({ user: signedInUser, token: accessToken }) => {
    saveToken(accessToken)
    setToken(accessToken)
    setUser(signedInUser)
    setLoading(true)
    setActivePage('events')
  }

  const handleLogout = () => {
    clearToken()
    setToken(null)
    setUser(null)
    setEvents([])
    setActivePage('events')
  }

  const announce = (message) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3500)
  }

  if (!token) return <AuthScreen onAuth={handleAuth} />
  if (loading || !user) return <main className="loading-screen"><span className="spinner" />Preparing your event list...</main>

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" onClick={(event) => { event.preventDefault(); setActivePage('events') }}>
          <span className="brand-mark"><Ticket size={21} strokeWidth={2.2} /></span>
          <span>Gather<span className="brand-period">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={activePage === 'events' ? 'nav-link active' : 'nav-link'} onClick={() => setActivePage('events')}>Discover</button>
          <button className={activePage === 'bookings' ? 'nav-link active' : 'nav-link'} onClick={() => setActivePage('bookings')}>My bookings</button>
          {user.role === 'admin' && (
            <button className={activePage === 'admin' ? 'nav-link active' : 'nav-link'} onClick={() => setActivePage('admin')}>Manage events</button>
          )}
        </nav>
        <div className="account-menu">
          <span className="account-avatar"><UserRound size={17} /></span>
          <span className="account-name">{user.name}</span>
          <button className="icon-button logout-button" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={18} /></button>
        </div>
      </header>

      <main className="page-content">
        {notice && <div className="toast" role="status">{notice}</div>}
        {activePage === 'events' && (
          <EventsPage
            events={events}
            onSearch={loadEvents}
            onBooked={async () => { await loadEvents(); announce('Your tickets are confirmed. See you there!') }}
            token={token}
            onError={(message) => announce(message)}
          />
        )}
        {activePage === 'bookings' && <BookingsPage token={token} onChanged={loadEvents} onNotice={announce} />}
        {activePage === 'admin' && user.role === 'admin' && (
          <AdminPanel events={events} token={token} onChanged={loadEvents} onNotice={announce} />
        )}
      </main>
      <footer className="site-footer">
        <span><CalendarDays size={15} /> Make a night of it.</span>
        <span>Gather · Find your next favorite thing</span>
      </footer>
    </div>
  )
}

export default App
