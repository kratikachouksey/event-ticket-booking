import { useEffect, useState } from 'react'
import { ArrowRight, CircleCheck, MapPin, Ticket } from 'lucide-react'
import { api } from '../api'
import useCurrentTime from '../useCurrentTime'

function BookingsPage({ token, onChanged, onNotice }) {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const now = useCurrentTime()

  useEffect(() => {
    let active = true
    api('/api/bookings/me', { token })
      .then((result) => {
        if (active) {
          setBookings(result.bookings)
          setError('')
        }
      })
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [token])

  const cancel = async (booking) => {
    setCancelling(booking.id)
    setError('')
    try {
      await api(`/api/bookings/${booking.id}/cancel`, { method: 'POST', token })
      const result = await api('/api/bookings/me', { token })
      setBookings(result.bookings)
      await onChanged()
      onNotice('Booking cancelled. Your seats are back on sale.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setCancelling(null)
    }
  }

  return (
    <section className="content-page">
      <div className="page-intro">
        <p className="eyebrow">YOUR PLANS, ALL IN ONE PLACE</p>
        <h1>My bookings<span className="brand-period">.</span></h1>
        <p>Everything you’re looking forward to.</p>
      </div>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading ? <div className="empty-state">Loading your bookings…</div> : bookings.length ? (
        <div className="booking-list">
          {bookings.map((booking) => {
            const startsAt = Date.parse(booking.event.starts_at)
            const canCancel = booking.status === 'confirmed' && startsAt > now
            return (
              <article className="booking-card" key={booking.id}>
                <div className="booking-date">
                  <span>{new Intl.DateTimeFormat('en', { month: 'short' }).format(startsAt)}</span>
                  <strong>{new Intl.DateTimeFormat('en', { day: '2-digit' }).format(startsAt)}</strong>
                </div>
                <div className="booking-info">
                  <div className="booking-status">{booking.status === 'confirmed' ? <><CircleCheck size={14} /> Confirmed</> : 'Cancelled'}</div>
                  <h3>{booking.event.name}</h3>
                  <p><MapPin size={14} /> {booking.event.venue} <span>·</span> {new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(startsAt)}</p>
                </div>
                <div className="booking-detail"><Ticket size={15} /> {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}<strong>${Number(booking.total_price).toFixed(2)}</strong></div>
                <button className="button button-outline cancel-button" disabled={!canCancel || cancelling === booking.id} onClick={() => cancel(booking)}>
                  {cancelling === booking.id ? 'Cancelling…' : canCancel ? 'Cancel booking' : booking.status === 'cancelled' ? 'Cancelled' : 'Event started'}
                  {canCancel && <ArrowRight size={15} />}
                </button>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon"><Ticket size={22} /></span>
          <h3>Your next great night is waiting</h3>
          <p>When you book an event, you’ll find it here.</p>
        </div>
      )}
    </section>
  )
}

export default BookingsPage
