frontend_origins = ENV.fetch("FRONTEND_ORIGINS", "").split(",").map(&:strip).reject(&:empty?)

if frontend_origins.any?
  Rails.application.config.middleware.insert_before 0, Rack::Cors do
    allow do
      origins(*frontend_origins)

      resource "/api/*",
        headers: :any,
        methods: %i[get post put patch delete options head]
    end
  end
end
