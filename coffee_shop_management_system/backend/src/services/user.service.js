const Users = require("../models/users");
const bcrypt = require("bcrypt");
const { validate_user_payload } = require("../validators/user.validator");

const register_service = async (payload) => {
  // validate the payload  
  validate_user_payload(payload);

  // check if user with the same email already exists
  const existingUser = await Users.findOne({
    user_email: payload.user_email,
  });

  if (existingUser) {
    throw { status: 400, message: "User with this email already exists" };
  }

  const data = {
    user_name: payload.user_name,
    user_email: payload.user_email,
    user_password: await bcrypt.hash(payload.user_password, 10),
  };

//   return data;
 
  //return the created user
  return await Users.create(data);
};

module.exports = { register_service };