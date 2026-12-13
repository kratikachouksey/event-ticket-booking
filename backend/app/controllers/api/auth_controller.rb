module Api
  class AuthController < ApplicationController
    skip_before_action :authenticate_user!, only: %i[register login]

    def register
      user = User.new(
        name: params[:name],
        email: params[:email],
        password: params[:password]
      )

      if user.save
        render json: { user: user_json(user), token: issue_token(user) }, status: :created
      else
        render json: { errors: user.errors.to_hash }, status: :unprocessable_entity
      end
    end

    def login
      user = User.find_by(email: params[:email].to_s.strip.downcase)

      if user&.authenticate(params[:password])
        render json: { user: user_json(user), token: issue_token(user) }
      else
        render json: { error: "Invalid email or password" }, status: :unauthorized
      end
    end

    def me
      render json: { user: user_json(current_user) }
    end
  end
end
