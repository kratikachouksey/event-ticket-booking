require "test_helper"

class HealthTest < ActionDispatch::IntegrationTest
  test "returns an API health status" do
    get "/api/health"

    assert_response :ok
    assert_equal({ "status" => "ok" }, response.parsed_body)
  end
end
