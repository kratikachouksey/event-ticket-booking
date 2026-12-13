Rails.application.routes.draw do
  get "api/health", to: "api/health#show"
  post "api/auth/register", to: "api/auth#register"
  post "api/auth/login", to: "api/auth#login"
  get "api/auth/me", to: "api/auth#me"
  get "api/events/search", to: "api/events#search"
  get "api/events", to: "api/events#index"
  post "api/events", to: "api/events#create"
  put "api/events/:id", to: "api/events#update"
  delete "api/events/:id", to: "api/events#destroy"
  post "api/events/:id/book", to: "api/events#book"
  post "api/events/:id/add-seats", to: "api/events#add_seats"
  get "api/bookings/me", to: "api/bookings#me"
  post "api/bookings/:id/cancel", to: "api/bookings#cancel"

  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
end
