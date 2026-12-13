class BookEvent
  class Error < StandardError; end

  def self.call(user:, event:, tickets:)
    now = Time.current

    Booking.transaction do
      updated = Event.where(id: event.id)
        .where("starts_at > ? AND seats_available >= ?", now, tickets)
        .update_all(["seats_available = seats_available - ?, updated_at = ?", tickets, now])

      if updated.zero?
        event.reload
        raise Error, "This event has already started" if event.starts_at <= now

        raise Error, "Not enough seats available"
      end

      event.reload
      user.bookings.create!(
        event: event,
        tickets: tickets,
        total_price: event.ticket_price * tickets,
        booked_at: now,
        status: "confirmed"
      )
    end
  end
end
