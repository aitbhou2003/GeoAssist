import { bcrypt } from "bcryptjs";

export async function hashPass(password) {
  const salt = await bcrypt.genSalt(10);
  const hashPassword = await bcrypt.hash(password, salt);
  return hashPassword;
}

export async function comparePass(password, hashPass) {
  return await bcrypt.compare(password, hashPass);
}
