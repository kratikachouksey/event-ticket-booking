import { useState } from 'react'
import { ArrowRight, CalendarDays, Search, Sparkles, Ticket } from 'lucide-react'
import EventCard from './EventCard'

const categories = ['All events', 'Concert', 'Conference', 'Sports', 'Theatre']

function EventsPage({ events, onSearch, onBooked, token, onError }) {
  const [filters, setFilters] = useState({ name: '', venue: '', category: '', from: '', to: '', min_price: '', max_price: '' })
  const [loading, setLoading] = useState(false)

  const update = (event) => setFilters({ ...filters, [event.target.name]: event.target.value })

  const search = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      await onSearch(filters)
    } catch (error) {
      onError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const categoryFilter = async (category) => {
    const next = { ...filters, category: category === 'All events' ? '' : category.toLowerCase() }
    setFilters(next)
    setLoading(true)
    try {
      await onSearch(next)
    } catch (error) {
      onError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <section className="discover-hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> YOUR CITY, A LITTLE MORE ALIVE</p>
          <h1>Good things<br />happen <em>out there.</em></h1>
          <p className="hero-description">Find a reason to get together. Explore live music, local culture and unforgettable nights.</p>
          <a className="hero-link" href="#upcoming">Explore what’s on <ArrowRight size={16} /></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-sun" />
          <div className="hero-ticket"><Ticket size={46} strokeWidth={1.4} /><span>LIVE<br />A LITTLE</span></div>
          <span className="hero-star star-one">✳</span><span className="hero-star star-two">✳</span>
          <span className="hero-note">Make<br />a night<br />of it.</span>
        </div>
        <div className="hero-stat"><span className="stat-number">{events.length.toString().padStart(2, '0')}</span><span>ways to make<br />tonight count</span></div>
      </section>

      <section className="search-section" aria-label="Search events">
        <div className="section-heading search-heading">
          <div><p className="eyebrow">FIND YOUR NEXT FAVORITE</p><h2>What sounds like you?</h2></div>
          <p className="section-aside"><Sparkles size={16} /> Something worth looking forward to</p>
        </div>
        <form className="search-form" onSubmit={search}>
          <label className="search-field search-wide">
            <span>Event name</span>
            <div className="input-with-icon"><Search size={17} /><input name="name" value={filters.name} onChange={update} placeholder="Artist, event, or keyword" /></div>
          </label>
          <label className="search-field">
            <span>Venue</span>
            <input name="venue" value={filters.venue} onChange={update} placeholder="Anywhere" />
          </label>
          <label className="search-field">
            <span>From</span>
            <input name="from" type="date" value={filters.from} onChange={update} />
          </label>
          <label className="search-field">
            <span>To</span>
            <input name="to" type="date" value={filters.to} onChange={update} />
          </label>
          <label className="search-field">
            <span>Min price</span>
            <input name="min_price" type="number" min="0" step="0.01" value={filters.min_price} onChange={update} placeholder="$0" />
          </label>
          <label className="search-field">
            <span>Max price</span>
            <input name="max_price" type="number" min="0" step="0.01" value={filters.max_price} onChange={update} placeholder="Any" />
          </label>
          <button className="button button-primary search-button" disabled={loading}>
            {loading ? 'Searching' : 'Search'} <ArrowRight size={16} />
          </button>
        </form>
      </section>

      <section className="events-section" id="upcoming">
        <div className="section-heading events-heading">
          <div><p className="eyebrow">THE GOOD STUFF</p><h2>Upcoming events</h2></div>
          <span className="event-count">{events.length} {events.length === 1 ? 'event' : 'events'}</span>
        </div>
        <div className="category-tabs" role="group" aria-label="Filter by category">
          {categories.map((category) => (
            <button
              key={category}
              className={(category === 'All events' && !filters.category) || filters.category === category.toLowerCase() ? 'category-tab selected' : 'category-tab'}
              onClick={() => categoryFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
        {events.length ? (
          <div className="event-grid">
            {events.map((event) => (
              <EventCard key={event.id} event={event} token={token} onBooked={onBooked} onError={onError} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><CalendarDays size={22} /></span>
            <h3>No events found just yet</h3>
            <p>Try a different search, or check back soon for something new.</p>
            <button className="text-button" onClick={() => { setFilters({ name: '', venue: '', category: '', from: '', to: '', min_price: '', max_price: '' }); onSearch({}) }}>
              Show all upcoming events <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>
      <section className="bottom-callout">
        <div><p className="eyebrow">MAKE IT A MOMENT</p><h2>Good plans start with a ticket.</h2></div>
        <span>Find your people. Find your place. <ArrowRight size={17} /></span>
      </section>
    </>
  )
}

export default EventsPage
