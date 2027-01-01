import type { GoodHabitDto, HabitsOverviewDto } from "@/services/openapi";

export type GoodHabitTodayProgress = {
  total: number;
  done: number;
  remaining: number;
  percent: number;
};

export function goodHabitTodayProgress(
  habit: GoodHabitDto,
): GoodHabitTodayProgress {
  if (!habit.scheduledToday) {
    return { total: 0, done: 0, remaining: 0, percent: 0 };
  }

  const total = habit.todaysTimes.length;
  const done = habit.todaysTimes.filter((time) =>
    habit.todaysCheckedTimes.includes(time),
  ).length;
  const remaining = Math.max(0, total - done);

  return {
    total,
    done,
    remaining,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export type TodayHabitsProgress = {
  scheduledCount: number;
  completedCount: number;
  totalTimes: number;
  doneTimes: number;
  remainingTimes: number;
  remainingHabits: number;
  percent: number;
  bestCurrentStreak: number;
};

export function todayHabitsProgress(
  overview: HabitsOverviewDto,
): TodayHabitsProgress {
  const scheduled = overview.goodHabits.filter((habit) => habit.scheduledToday);
  const completedCount = scheduled.filter(
    (habit) => habit.completedToday,
  ).length;
  const totals = scheduled.reduce(
    (sum, habit) => {
      const progress = goodHabitTodayProgress(habit);
      return {
        totalTimes: sum.totalTimes + progress.total,
        doneTimes: sum.doneTimes + progress.done,
        remainingTimes: sum.remainingTimes + progress.remaining,
      };
    },
    { totalTimes: 0, doneTimes: 0, remainingTimes: 0 },
  );
  const remainingHabits = scheduled.filter(
    (habit) => !habit.completedToday,
  ).length;
  const scheduledCount = scheduled.length;

  return {
    scheduledCount,
    completedCount,
    totalTimes: totals.totalTimes,
    doneTimes: totals.doneTimes,
    remainingTimes: totals.remainingTimes,
    remainingHabits,
    percent:
      totals.totalTimes === 0
        ? 0
        : Math.round((totals.doneTimes / totals.totalTimes) * 100),
    bestCurrentStreak: overview.goodHabits.reduce(
      (best, habit) => Math.max(best, habit.currentStreak),
      0,
    ),
  };
}
