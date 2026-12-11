import { getMeService, loginService } from "../services/auth.service.js";

export async function login(req, res, next) {
  console.log("test");
  
  try {
    const { email, password } = req.body;

    const result = await loginService(email, password);

    res.cookie("jwt", result.token, {
      httpOnly: true,
      maxAge: 14 * 24 * 60 * 60 * 1000,
      secure: process.env.MODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      success: true,
      message: "Login successfully",
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
}

export const getMe = async (req, res, next) => {
  try {
    const user = await getMeService(req.user.userId);

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};


export async function logout(req, res, next) {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successfully",
    });
  } catch (error) {
    next(error);
  }
}