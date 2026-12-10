
import { getSectorStatisticsService } from "../services/statistique.service.js";


export async function getSectorStatisticsController(req, res, next) {
  try {
    const statistics = await getSectorStatisticsService(
      req.user.userId,
      req.query
    );

    return res.status(200).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    next(error);
  }
}
