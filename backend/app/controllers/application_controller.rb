class ApplicationController < ActionController::API
  before_action :authenticate_user!

  attr_reader :current_user

  rescue_from ActiveRecord::RecordNotFound do
    render json: { error: "Resource not found" }, status: :not_found
  end

  private

  def authenticate_user!
    token = request.headers["Authorization"].to_s[/\ABearer (\S+)\z/, 1]
    return render(json: { error: "Authentication required" }, status: :unauthorized) unless token

    payload, = JWT.decode(token, Rails.application.secret_key_base, true, algorithm: "HS256")
    @current_user = User.find(payload.fetch("sub"))
  rescue JWT::DecodeError, KeyError, ActiveRecord::RecordNotFound
    render json: { error: "Authentication required" }, status: :unauthorized
  end

  def require_admin!
    return if current_user&.admin?

    render json: { error: "Admin access required" }, status: :forbidden
  end

  def issue_token(user)
    JWT.encode(
      { sub: user.id, exp: 24.hours.from_now.to_i },
      Rails.application.secret_key_base,
      "HS256"
    )
  end

  def user_json(user)
    user.as_json(only: %i[id name email role])
  end
end
