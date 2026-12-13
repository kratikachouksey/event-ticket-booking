require "test_helper"

class AuthenticationTest < ActionDispatch::IntegrationTest
  test "registers a customer without exposing their password or accepting an admin role" do
    post "/api/auth/register", params: {
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "correct-horse-battery",
      role: "admin"
    }

    assert_response :created
    assert response.parsed_body["token"].present?
    assert_equal "ada@example.com", response.parsed_body.dig("user", "email")
    assert_equal "user", response.parsed_body.dig("user", "role")
    assert_nil response.parsed_body.dig("user", "password")
  end

  test "rejects duplicate email addresses" do
    register

    post "/api/auth/register", params: {
      name: "Another Ada",
      email: "ada@example.com",
      password: "correct-horse-battery"
    }

    assert_response :unprocessable_entity
    assert_includes response.parsed_body.dig("errors", "email"), "has already been taken"
  end

  test "logs in with valid credentials and rejects an incorrect password" do
    register

    post "/api/auth/login", params: {
      email: "ada@example.com",
      password: "correct-horse-battery"
    }

    assert_response :ok
    assert response.parsed_body["token"].present?

    post "/api/auth/login", params: {
      email: "ada@example.com",
      password: "incorrect-password"
    }

    assert_response :unauthorized
    assert_equal "Invalid email or password", response.parsed_body["error"]
  end

  test "requires a valid bearer token for event access" do
    get "/api/auth/me"

    assert_response :unauthorized
  end

  private

  def register
    post "/api/auth/register", params: {
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "correct-horse-battery",
      role: "admin"
    }
  end
end
