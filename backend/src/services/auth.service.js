import { findByEmail, findUserById } from "../repository/user.repository.js";
import { generateToken } from "../utils/token.js";
import { comparePass } from "../utils/password.js";
import AppError from "../utils/AppError.js";

export async function loginService(email, password) {
  const user = await findByEmail(email);

  if (!user) {
    throw new AppError("user not found", 404);
  }

  const matchPass = await comparePass(password, user.password);

  if (!matchPass) {
    throw new AppError("invalide email or password", 400);
  }

  const token = generateToken(user._id, user.role, user.nom);
  user.password = undefined;

  return {
    token,
    user,
  };
}

export async function getMeService(userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("User not found", 400);
  }

  return user;
}
