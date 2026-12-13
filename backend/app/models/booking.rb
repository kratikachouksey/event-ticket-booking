class Booking < ApplicationRecord
  belongs_to :user
  belongs_to :event

  STATUSES = %w[confirmed cancelled].freeze

  validates :tickets, numericality: { only_integer: true, greater_than: 0 }
  validates :total_price, numericality: { greater_than_or_equal_to: 0 }
  validates :booked_at, presence: true
  validates :status, inclusion: { in: STATUSES }
end
