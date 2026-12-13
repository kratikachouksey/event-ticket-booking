module Api
  class EventsController < ApplicationController
    before_action :require_admin!, only: %i[create update destroy add_seats]
    before_action :set_event, only: %i[update destroy book add_seats]

    def index
      render json: { events: Event.upcoming.map { |event| event_json(event) } }
    end

    def search
      events = Event.upcoming
      events = events.where("LOWER(name) LIKE ?", like_value(params[:name])) if params[:name].present?
      events = events.where("LOWER(venue) LIKE ?", like_value(params[:venue])) if params[:venue].present?
      events = events.where("LOWER(category) = ?", params[:category].to_s.downcase) if params[:category].present?
      events = events.where("starts_at >= ?", Date.iso8601(params[:from]).beginning_of_day) if params[:from].present?
      events = events.where("starts_at <= ?", Date.iso8601(params[:to]).end_of_day) if params[:to].present?

      minimum = parse_price(params[:min_price])
      maximum = parse_price(params[:max_price])
      return render(json: { error: "Minimum price cannot exceed maximum price" }, status: :unprocessable_entity) if minimum && maximum && minimum > maximum

      events = events.where("ticket_price >= ?", minimum) if minimum
      events = events.where("ticket_price <= ?", maximum) if maximum
      render json: { events: events.map { |event| event_json(event) } }
    rescue ArgumentError
      render json: { error: "Invalid date or price filter" }, status: :unprocessable_entity
    end

    def create
      event = Event.new(event_params)
      if event.save
        render json: { event: event_json(event) }, status: :created
      else
        render json: { errors: event.errors.to_hash }, status: :unprocessable_entity
      end
    end

    def update
      if @event.update(event_params)
        render json: { event: event_json(@event) }
      else
        render json: { errors: @event.errors.to_hash }, status: :unprocessable_entity
      end
    end

    def destroy
      if @event.destroy
        head :no_content
      else
        render json: { errors: @event.errors.to_hash }, status: :unprocessable_entity
      end
    end

    def book
      tickets = ticket_count(params[:tickets])
      unless tickets
        return render(
          json: { error: "Tickets must be a whole number of at least 1", event: event_json(@event) },
          status: :unprocessable_entity
        )
      end

      booking = BookEvent.call(user: current_user, event: @event, tickets: tickets)
      @event.reload
      render json: { booking: booking_json(booking), event: event_json(@event) }, status: :created
    rescue BookEvent::Error => error
      @event.reload
      render json: { error: error.message, event: event_json(@event) }, status: :unprocessable_entity
    end

    def add_seats
      seats = ticket_count(params[:seats])
      unless seats
        return render(json: { error: "Seats must be a whole number of at least 1" }, status: :unprocessable_entity)
      end

      @event.with_lock do
        @event.update!(seats_available: @event.seats_available + seats)
      end
      render json: { event: event_json(@event.reload) }
    rescue ActiveRecord::RecordInvalid => error
      render json: { errors: error.record.errors.to_hash }, status: :unprocessable_entity
    end

    private

    def set_event
      @event = Event.find(params[:id])
    end

    def event_params
      source = params[:event].presence || params
      source.permit(:event_code, :name, :venue, :category, :starts_at, :ticket_price, :seats_available)
    end

    def event_json(event)
      event.as_json(only: %i[id event_code name venue category starts_at ticket_price seats_available])
    end

    def booking_json(booking)
      booking.as_json(only: %i[id event_id tickets total_price booked_at status])
    end

    def ticket_count(value)
      return value if value.is_a?(Integer) && value.positive?
      return unless value.is_a?(String) && value.match?(/\A[1-9]\d*\z/)

      value.to_i
    end

    def like_value(value)
      "%#{Event.sanitize_sql_like(value.to_s.downcase)}%"
    end

    def parse_price(value)
      return if value.blank?

      price = BigDecimal(value.to_s)
      raise ArgumentError unless price.finite? && price >= 0

      price
    end
  end
end
