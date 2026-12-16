const configuredBonus = Number(process.env.NEARBY_PRIORITY_BONUS_KM);

export const NEARBY_PRIORITY_BONUS_KM =
  Number.isFinite(configuredBonus) && configuredBonus >= 0
    ? configuredBonus
    : 0.5;

export const PRIORITY_RANK = {
  low: 0,
  normal: 1,
  high: 2,
  critical: 3,
};
