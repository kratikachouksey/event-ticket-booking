module Api
  class BookingsController < ApplicationController
    def me
      bookings = current_user.bookings.includes(:event).order(created_at: :desc)
      render json: {
        bookings: bookings.map do |booking|
          booking.as_json(only: %i[id event_id tickets total_price booked_at status])
            .merge(event: booking.event.as_json(only: %i[id event_code name venue category starts_at ticket_price]))
        end
      }
    end

    def cancel
      booking, event = CancelBooking.call(user: current_user, booking_id: params[:id])
      render json: {
        booking: booking.as_json(only: %i[id event_id tickets total_price booked_at status]),
        event: event.as_json(only: %i[id event_code name venue category starts_at ticket_price seats_available])
      }
    rescue CancelBooking::Forbidden
      render json: { error: "You can only cancel your own bookings" }, status: :forbidden
    rescue CancelBooking::Error => error
      render json: { error: error.message }, status: :unprocessable_entity
    end
  end
end
