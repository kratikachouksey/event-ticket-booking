# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_13_091000) do
  create_table "bookings", force: :cascade do |t|
    t.integer "user_id", null: false
    t.integer "event_id", null: false
    t.integer "tickets", null: false
    t.decimal "total_price", precision: 12, scale: 2, null: false
    t.datetime "booked_at", null: false
    t.string "status", default: "confirmed", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["event_id"], name: "index_bookings_on_event_id"
    t.index ["status"], name: "index_bookings_on_status"
    t.index ["user_id"], name: "index_bookings_on_user_id"
    t.check_constraint "status IN ('confirmed', 'cancelled')", name: "bookings_status_valid"
    t.check_constraint "tickets > 0", name: "bookings_tickets_positive"
  end

  create_table "events", force: :cascade do |t|
    t.string "event_code", null: false
    t.string "name", null: false
    t.string "venue", null: false
    t.string "category", null: false
    t.datetime "starts_at", null: false
    t.decimal "ticket_price", precision: 10, scale: 2, null: false
    t.integer "seats_available", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["event_code"], name: "index_events_on_event_code", unique: true
    t.index ["starts_at"], name: "index_events_on_starts_at"
    t.check_constraint "seats_available >= 0", name: "events_seats_nonnegative"
    t.check_constraint "ticket_price >= 0", name: "events_ticket_price_nonnegative"
  end

  create_table "users", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", null: false
    t.string "password_digest", null: false
    t.string "role", default: "user", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index "LOWER(email)", name: "index_users_on_lower_email", unique: true
  end

  add_foreign_key "bookings", "events"
  add_foreign_key "bookings", "users"
end
