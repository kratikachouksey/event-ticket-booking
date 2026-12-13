require "test_helper"

class EventsAndBookingsTest < ActionDispatch::IntegrationTest
  setup do
    @admin_token = register_user("admin@example.com")
    User.find_by!(email: "admin@example.com").update!(role: "admin")
    @user_token = register_user("customer@example.com")
  end

  test "admin creates and updates events while customers cannot manage them" do
    post "/api/events", params: event_attributes, headers: auth_header(@admin_token)

    assert_response :created
    event = response.parsed_body.fetch("event")
    assert_equal "NIGHT-001", event.fetch("event_code")

    put "/api/events/#{event.fetch('id')}", params: { name: "Updated Night" }, headers: auth_header(@admin_token)

    assert_response :ok
    assert_equal "Updated Night", response.parsed_body.dig("event", "name")

    post "/api/events", params: event_attributes(event_code: "CUSTOMER-001"), headers: auth_header(@user_token)

    assert_response :forbidden
  end

  test "rejects duplicate event codes and supports event search" do
    create_event
    second_event = create_event(event_code: "SPORT-001", name: "City Football", category: "sports", ticket_price: 80)

    post "/api/events", params: event_attributes(event_code: "night-001"), headers: auth_header(@admin_token)

    assert_response :unprocessable_entity
    assert_includes response.parsed_body.dig("errors", "event_code"), "has already been taken"

    put "/api/events/#{second_event.fetch('id')}", params: { event_code: "night-001" },
      headers: auth_header(@admin_token)

    assert_response :unprocessable_entity

    get "/api/events/search", params: { name: "football", category: "sports", min_price: 50, max_price: 100 },
      headers: auth_header(@user_token)

    assert_response :ok
    assert_equal ["City Football"], response.parsed_body.fetch("events").pluck("name")
  end

  test "searches by venue and date range" do
    create_event(venue: "Harbor Arena", starts_at: 4.days.from_now)
    create_event(event_code: "OTHER-001", venue: "Downtown Theatre", starts_at: 2.days.from_now)

    get "/api/events/search",
      params: { venue: "harbor", from: 3.days.from_now.to_date.iso8601, to: 5.days.from_now.to_date.iso8601 },
      headers: auth_header(@user_token)

    assert_response :ok
    assert_equal ["Harbor Arena"], response.parsed_body.fetch("events").pluck("venue")
  end

  test "lists upcoming events and excludes events that have started" do
    create_event
    create_event(event_code: "PAST-001", starts_at: 2.hours.ago)

    get "/api/events", headers: auth_header(@user_token)

    assert_response :ok
    assert_equal ["Live Music Night"], response.parsed_body.fetch("events").pluck("name")
  end

  test "books tickets at the current price and records the booking" do
    event = create_event(ticket_price: 125, seats_available: 4)

    post "/api/events/#{event.fetch('id')}/book", params: { tickets: 2 }, headers: auth_header(@user_token)

    assert_response :created
    booking = response.parsed_body.fetch("booking")
    assert_equal 2, booking.fetch("tickets")
    assert_equal "250.0", booking.fetch("total_price")
    assert_equal "confirmed", booking.fetch("status")
    assert_equal 2, response.parsed_body.dig("event", "seats_available")

    get "/api/bookings/me", headers: auth_header(@user_token)

    assert_response :ok
    assert_equal booking.fetch("id"), response.parsed_body.fetch("bookings").first.fetch("id")
  end

  test "rejects non-positive, fractional, and over-capacity ticket counts without changing seats" do
    event = create_event(seats_available: 3)

    [0, -1, 1.5, 4].each do |tickets|
      post "/api/events/#{event.fetch('id')}/book", params: { tickets: tickets }, headers: auth_header(@user_token)

      assert_response :unprocessable_entity
      assert_equal 3, response.parsed_body.dig("event", "seats_available")
    end
  end

  test "does not allow booking an event that has already started" do
    event = create_event(starts_at: 1.hour.ago)

    post "/api/events/#{event.fetch('id')}/book", params: { tickets: 1 }, headers: auth_header(@user_token)

    assert_response :unprocessable_entity
    assert_equal "This event has already started", response.parsed_body["error"]
  end

  test "cancels a booking once, returns seats, and prevents another user cancelling it" do
    event = create_event(seats_available: 3)
    booking = book(event, 2)

    post "/api/bookings/#{booking.fetch('id')}/cancel", headers: auth_header(@admin_token)

    assert_response :forbidden

    post "/api/bookings/#{booking.fetch('id')}/cancel", headers: auth_header(@user_token)

    assert_response :ok
    assert_equal "cancelled", response.parsed_body.dig("booking", "status")
    assert_equal 3, response.parsed_body.dig("event", "seats_available")

    post "/api/bookings/#{booking.fetch('id')}/cancel", headers: auth_header(@user_token)

    assert_response :unprocessable_entity
  end

  test "admin can add seats and only before-start bookings can be cancelled" do
    event = create_event(seats_available: 1)

    post "/api/events/#{event.fetch('id')}/add-seats", params: { seats: 5 }, headers: auth_header(@admin_token)

    assert_response :ok
    assert_equal 6, response.parsed_body.dig("event", "seats_available")

    event_to_start = create_event(event_code: "PAST-002")
    booking = book(event_to_start, 1)
    Event.find(event_to_start.fetch("id")).update!(starts_at: 1.hour.ago)

    post "/api/bookings/#{booking.fetch('id')}/cancel", headers: auth_header(@user_token)

    assert_response :unprocessable_entity
    assert_equal "This event has already started", response.parsed_body["error"]

    get "/api/bookings/me", headers: auth_header(@user_token)

    assert_equal "confirmed", response.parsed_body.dig("bookings", 0, "status")
    assert_equal 9, Event.find(event_to_start.fetch("id")).seats_available
  end

  test "admin can delete an event and non-admins cannot add seats" do
    event = create_event

    post "/api/events/#{event.fetch('id')}/add-seats", params: { seats: 2 }, headers: auth_header(@user_token)

    assert_response :forbidden

    delete "/api/events/#{event.fetch('id')}", headers: auth_header(@admin_token)

    assert_response :no_content
  end

  private

  def register_user(email)
    post "/api/auth/register", params: {
      name: email.split("@").first,
      email: email,
      password: "correct-horse-battery"
    }

    response.parsed_body.fetch("token")
  end

  def auth_header(token)
    { "Authorization" => "Bearer #{token}" }
  end

  def event_attributes(overrides = {})
    {
      event_code: "NIGHT-001",
      name: "Live Music Night",
      venue: "The Grand Hall",
      category: "concert",
      starts_at: 2.days.from_now.iso8601,
      ticket_price: 50,
      seats_available: 10
    }.merge(overrides)
  end

  def create_event(**overrides)
    post "/api/events", params: event_attributes(**overrides), headers: auth_header(@admin_token)
    assert_response :created
    response.parsed_body.fetch("event")
  end

  def book(event, tickets)
    post "/api/events/#{event.fetch('id')}/book", params: { tickets: tickets }, headers: auth_header(@user_token)
    assert_response :created
    response.parsed_body.fetch("booking")
  end
end
