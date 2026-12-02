export { cn } from "cn";

export function getCurrentYear(now = new Date()) {
  return now.getFullYear();
}

/** Age is the calendar year difference, not a birthday-adjusted age. */
export function calculateAge(birthYear: number, year = getCurrentYear()) {
  return year - birthYear;
}

export function birthYearFromAge(age: number, year = getCurrentYear()) {
  return year - age;
}
