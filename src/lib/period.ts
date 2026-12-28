/** Nothing on the site is older. Also keeps a mistyped year from asking for thousands of days. */
export const FIRST_DAY = "2026-01-01";

/** Today in Bangladesh, like "2026-12-29". */
export const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });

const isDay = (day: string) =>
  /^\d{4}-\d\d-\d\d$/.test(day) && new Date(`${day.slice(0, 8)}01`).getUTCMonth() === new Date(day).getUTCMonth() && day >= FIRST_DAY && day <= today();

/** The days chosen in the address of the page, in either order. Nothing when they are no real days. */
export const readPeriod = ({ from, to }: Record<string, unknown>) => {
  const [first, last] = [String(from), String(to)].toSorted();
  return isDay(first) && isDay(last) ? { from: first, to: last } : undefined;
};

/** One column per day, or per 7 or 30 days when there would be too many to point at. Counted from the end, so only the oldest group can be shorter. */
export const groupDays = <Day>(days: Day[]) => {
  const size = days.length <= 31 ? 1 : days.length <= 31 * 7 ? 7 : 30;
  return { size, groups: [...Map.groupBy(days, (_, i) => Math.floor((i - days.length) / size)).values()] };
};
