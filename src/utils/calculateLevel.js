import { LEVELS } from '../data/constants';

export function getLevelInfo(totalPoints = 0) {
  const current = [...LEVELS].reverse().find((item) => totalPoints >= item.points) || LEVELS[0];
  const next = LEVELS.find((item) => item.points > totalPoints) || null;
  const previousPoints = current.points;
  const nextPoints = next?.points ?? current.points;
  const range = Math.max(nextPoints - previousPoints, 1);
  const progressToNext = next ? Math.round(((totalPoints - previousPoints) / range) * 100) : 100;

  return {
    current,
    next,
    progressToNext,
    remainingPoints: next ? Math.max(next.points - totalPoints, 0) : 0
  };
}
