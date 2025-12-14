const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const getMinDueDate = (dueDate?: string, todayDateString?: string) => {
  if (!dueDate || !todayDateString) return undefined;

  const original = startOfDay(new Date(dueDate));
  const today = startOfDay(new Date());

  return original >= today ? todayDateString : undefined;
};
