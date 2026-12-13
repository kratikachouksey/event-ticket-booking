class CancelBooking
  class Error < StandardError; end
  class Forbidden < StandardError; end

  def self.call(user:, booking_id:)
    Booking.transaction do
      booking = Booking.find(booking_id)
      raise Forbidden unless booking.user_id == user.id
      raise Error, "Booking has already been cancelled" unless booking.status == "confirmed"

      now = Time.current
      event = booking.event
      raise Error, "This event has already started" if event.starts_at <= now

      changed = Booking.where(id: booking.id, status: "confirmed").update_all(status: "cancelled", updated_at: now)
      raise Error, "Booking has already been cancelled" unless changed == 1

      Event.where(id: event.id).update_all(
        ["seats_available = seats_available + ?, updated_at = ?", booking.tickets, now]
      )
      booking.reload
      event.reload
      [booking, event]
    end
  end
end
