import { getMeService, loginService } from "../services/auth.service.js";

export async function login(req, res,next) {
  try {
    const { email, password } = req.body;

    const result = await loginService(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successfully",
      token: result.token,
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
