const validate_user_payload = (payload) => {
    if (!payload.user_name) {
        throw { status: 400, message: "User name is required" };
    }
    if (!payload.user_email) {
        throw { status: 400, message: "User email is required" };
    }
    if (!payload.user_password) {
        throw { status: 400, message: "User password is required" };
    }
};

module.exports = { validate_user_payload };