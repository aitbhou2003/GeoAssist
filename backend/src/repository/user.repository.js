import User from "../models/user.model.js";

export async function findByEmail(email) {
  return await User.findOne({ email: email }).select("+password");
}



export const findUserById = async (userId) => {
  return await User.findById(userId).select("-password");
};
