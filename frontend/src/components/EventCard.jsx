import { useState } from 'react'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { api } from '../api'
import useCurrentTime from '../useCurrentTime'

const palettes = ['card-rose', 'card-blue', 'card-gold', 'card-green']

function EventCard({ event, token, onBooked, onError }) {
  const [tickets, setTickets] = useState(1)
  const [booking, setBooking] = useState(false)
  const startsAt = Date.parse(event.starts_at)
  const now = useCurrentTime()
  const started = startsAt <= now
  const soldOut = event.seats_available < 1
  const date = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(startsAt)
  const time = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(startsAt)
  const palette = palettes[(event.id - 1) % palettes.length]

  const book = async () => {
    setBooking(true)
    try {
      await api(`/api/events/${event.id}/book`, { method: 'POST', body: { tickets }, token })
      await onBooked()
    } catch (error) {
      onError(error.message)
    } finally {
      setBooking(false)
    }
  }

  return (
    <article className="event-card">
      <div className={`event-art ${palette}`}>
        <span className="event-category">{event.category}</span>
        <div className="event-art-shape shape-main" />
        <div className="event-art-shape shape-small" />
        <span className="art-mark">G.</span>
        <span className="event-code">{event.event_code}</span>
      </div>
      <div className="event-card-body">
        <div className="event-meta">
          <span><CalendarDays size={14} /> {date} · {time}</span>
          <span className="event-seats">{soldOut ? 'Sold out' : `${event.seats_available} seats left`}</span>
        </div>
        <h3>{event.name}</h3>
        <p className="event-venue"><MapPin size={15} /> {event.venue}</p>
        <div className="event-card-footer">
          <div className="event-price"><strong>${Number(event.ticket_price).toFixed(2)}</strong><span> / ticket</span></div>
          <div className="event-book-control">
            {!soldOut && !started && (
              <input aria-label={`Tickets for ${event.name}`} type="number" min="1" max={event.seats_available} value={tickets} onChange={(e) => setTickets(Math.max(1, Number(e.target.value)))} />
            )}
            <button className="book-button" disabled={soldOut || started || booking} onClick={book}>
              {started ? 'Started' : soldOut ? 'Sold out' : booking ? 'Booking…' : 'Book'} {!started && !soldOut && <ArrowRight size={15} />}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default EventCard
