import User from "../models/user.model.js";

export async function findByEmail(email) {
  return await User.findOne({ email: email });
}
