import { findByEmail } from "../repository/user.repository.js";
import { generateToken } from "../utils/token.js";
import { comparePass } from "../utils/password.js";

export async function loginService(email, password) {
  const user = await findByEmail(email);

  if (!user) {
    throw new Error("user not found", 404);
  }

  const matchPass = await comparePass(password, user.password);

  if (!matchPass) {
    throw new Error("invalide email or password", 400);
  }

  const token = generateToken(user._id, user.role, user.name);

  return {
    token,
    user,
  };
}

export async function getMeService(userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw new Error("User not found", 400);
  }

  return user;
}
