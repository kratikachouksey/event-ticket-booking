admin_email = ENV["ADMIN_EMAIL"].to_s.strip.downcase
admin_password = ENV["ADMIN_PASSWORD"]

if admin_email.present? != admin_password.present?
  raise ArgumentError, "Set both ADMIN_EMAIL and ADMIN_PASSWORD to create an admin user"
end

if admin_email.present?
  admin = User.find_or_initialize_by(email: admin_email)
  admin.assign_attributes(name: "Event Admin", role: "admin", password: admin_password)
  admin.save!
end

if Rails.env.development?
  demo_events = [
    { event_code: "GATH-MUSIC-01", name: "An Evening of Live Music", venue: "The Grand Hall", category: "concert", days: 7, ticket_price: 42, seats_available: 120 },
    { event_code: "GATH-ARTS-02", name: "Stories on Stage", venue: "Downtown Theatre", category: "theatre", days: 12, ticket_price: 35, seats_available: 80 },
    { event_code: "GATH-SPORT-03", name: "City Lights Football", venue: "Harbor Arena", category: "sports", days: 18, ticket_price: 58, seats_available: 250 },
    { event_code: "GATH-TALK-04", name: "Ideas Worth Sharing", venue: "The Foundry", category: "conference", days: 24, ticket_price: 75, seats_available: 160 }
  ]

  demo_events.each do |attributes|
    event = Event.find_or_initialize_by(event_code: attributes.fetch(:event_code))
    event.assign_attributes(
      attributes.except(:days).merge(starts_at: attributes.fetch(:days).days.from_now)
    )
    event.save!
  end
end
