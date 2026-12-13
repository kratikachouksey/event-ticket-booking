import { useState } from 'react'
import { ArrowRight, CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../api'

const freshEvent = () => ({
  event_code: '', name: '', venue: '', category: 'concert', starts_at: '',
  ticket_price: '', seats_available: '',
})

function localDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

function AdminPanel({ events, token, onChanged, onNotice }) {
  const [form, setForm] = useState(freshEvent())
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const edit = (event) => {
    setEditingId(event.id)
    setForm({ ...event, starts_at: localDateTime(event.starts_at) })
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setEditingId(null)
    setForm(freshEvent())
    setError('')
  }

  const save = async (submitEvent) => {
    submitEvent.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      ...form,
      starts_at: new Date(form.starts_at).toISOString(),
      ticket_price: Number(form.ticket_price),
      seats_available: Number(form.seats_available),
    }
    try {
      await api(editingId ? `/api/events/${editingId}` : '/api/events', {
        method: editingId ? 'PUT' : 'POST',
        body: payload,
        token,
      })
      reset()
      await onChanged()
      onNotice(editingId ? 'Event details updated.' : 'Your event is live.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (event) => {
    if (!window.confirm(`Delete “${event.name}”? This cannot be undone.`)) return
    try {
      await api(`/api/events/${event.id}`, { method: 'DELETE', token })
      await onChanged()
      onNotice('Event deleted.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const addSeats = async (event) => {
    const amount = window.prompt(`How many seats should be added to ${event.name}?`)
    if (amount === null) return
    try {
      await api(`/api/events/${event.id}/add-seats`, { method: 'POST', body: { seats: Number(amount) }, token })
      await onChanged()
      onNotice('Seats added.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="content-page">
      <div className="page-intro">
        <p className="eyebrow">HOST SOMETHING MEMORABLE</p>
        <h1>Manage events<span className="brand-period">.</span></h1>
        <p>Create, update and keep an eye on what’s happening.</p>
      </div>
      <div className="admin-layout">
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form-heading">
            <span className="admin-form-icon"><Plus size={19} /></span>
            <div><h2>{editingId ? 'Edit event' : 'Add an event'}</h2><p>Give people a good reason to go out.</p></div>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="form-grid">
            <label>Event code<input name="event_code" required value={form.event_code} onChange={update} placeholder="MUSIC-001" /></label>
            <label>Event name<input name="name" required value={form.name} onChange={update} placeholder="Friday Night Live" /></label>
            <label>Venue<input name="venue" required value={form.venue} onChange={update} placeholder="The Grand Hall" /></label>
            <label>Category<select name="category" value={form.category} onChange={update}><option value="concert">Concert</option><option value="conference">Conference</option><option value="sports">Sports</option><option value="theatre">Theatre</option></select></label>
            <label>Date &amp; time<input name="starts_at" type="datetime-local" required value={form.starts_at} onChange={update} /></label>
            <label>Ticket price<input name="ticket_price" type="number" min="0" step="0.01" required value={form.ticket_price} onChange={update} placeholder="45.00" /></label>
            <label>Seats available<input name="seats_available" type="number" min="0" step="1" required value={form.seats_available} onChange={update} placeholder="120" /></label>
          </div>
          <div className="admin-form-actions">
            <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish event'} <ArrowRight size={16} /></button>
            {editingId && <button className="button button-outline" type="button" onClick={reset}>Cancel edit</button>}
          </div>
        </form>
        <div className="admin-events">
          <div className="admin-list-heading"><div><p className="eyebrow">UP NEXT</p><h2>Your events</h2></div><span className="event-count">{events.length} live</span></div>
          {events.length ? events.map((event) => (
            <article className="admin-event-row" key={event.id}>
              <span className="admin-event-icon"><CalendarDays size={18} /></span>
              <div className="admin-event-info"><strong>{event.name}</strong><span>{event.venue} · {event.seats_available} seats · ${Number(event.ticket_price).toFixed(2)}</span></div>
              <div className="admin-event-actions">
                <button className="icon-button" title="Add seats" aria-label={`Add seats to ${event.name}`} onClick={() => addSeats(event)}><Plus size={16} /></button>
                <button className="icon-button" title="Edit event" aria-label={`Edit ${event.name}`} onClick={() => edit(event)}><Pencil size={15} /></button>
                <button className="icon-button delete-icon" title="Delete event" aria-label={`Delete ${event.name}`} onClick={() => remove(event)}><Trash2 size={15} /></button>
              </div>
            </article>
          )) : <p className="admin-empty">No upcoming events yet. Add one to get started.</p>}
        </div>
      </div>
    </section>
  )
}

export default AdminPanel
