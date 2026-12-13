class Event < ApplicationRecord
  has_many :bookings, dependent: :restrict_with_error

  before_validation :normalize_event_code

  validates :event_code, presence: true, uniqueness: { case_sensitive: false }
  validates :name, :venue, :category, :starts_at, presence: true
  validates :ticket_price, numericality: { greater_than_or_equal_to: 0 }
  validates :seats_available, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  scope :upcoming, -> { where("starts_at > ?", Time.current).order(:starts_at) }

  private

  def normalize_event_code
    self.event_code = event_code.to_s.strip.upcase
  end
end
