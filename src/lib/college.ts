export const COLLEGE_DOMAIN = "pccoer.in";

export function isCollegeEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const parts = email.toLowerCase().split("@");
  return parts.length === 2 && parts[0] !== "" && parts[1] === COLLEGE_DOMAIN;
}
