const register_validator = (payload) => {
  if (!payload.user_name) {
    throw { status: 400, message: "user name is required" };
  }
  if (!payload.user_email) {
    throw { status: 400, message: "user email is required" };
  }
  if (!payload.user_password) {
    throw { status: 400, message: "user password is required" };
  }
};
