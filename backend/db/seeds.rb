admin_email = ENV["ADMIN_EMAIL"].to_s.strip.downcase
admin_password = ENV["ADMIN_PASSWORD"]

if admin_email.present? != admin_password.present?
  raise ArgumentError, "Set both ADMIN_EMAIL and ADMIN_PASSWORD to create an admin user"
end

if admin_email.present?
  admin = User.find_or_initialize_by(email: admin_email)
  admin.assign_attributes(name: "Event Admin", role: "admin", password: admin_password)
  admin.save!
end
