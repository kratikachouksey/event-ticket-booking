class CreateEventsAndBookings < ActiveRecord::Migration[8.1]
  def change
    create_table :events do |t|
      t.string :event_code, null: false
      t.string :name, null: false
      t.string :venue, null: false
      t.string :category, null: false
      t.datetime :starts_at, null: false
      t.decimal :ticket_price, precision: 10, scale: 2, null: false
      t.integer :seats_available, null: false

      t.timestamps
    end
    add_index :events, :event_code, unique: true
    add_index :events, :starts_at
    add_check_constraint :events, "ticket_price >= 0", name: "events_ticket_price_nonnegative"
    add_check_constraint :events, "seats_available >= 0", name: "events_seats_nonnegative"

    create_table :bookings do |t|
      t.references :user, null: false, foreign_key: true
      t.references :event, null: false, foreign_key: true
      t.integer :tickets, null: false
      t.decimal :total_price, precision: 12, scale: 2, null: false
      t.datetime :booked_at, null: false
      t.string :status, null: false, default: "confirmed"

      t.timestamps
    end
    add_index :bookings, :status
    add_check_constraint :bookings, "tickets > 0", name: "bookings_tickets_positive"
    add_check_constraint :bookings, "status IN ('confirmed', 'cancelled')", name: "bookings_status_valid"
  end
end
