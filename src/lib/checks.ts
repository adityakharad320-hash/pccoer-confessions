// Blocks contact details. Names are allowed; the admin reviews them.
const contactPatterns = [
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, // email address
  /\+?\d(?:[\s().-]{0,2}\d){9,}/, // phone number (10 or more digits)
  /https?:\/\/|www\./i, // link
  /\b[\w-]+\.(?:com|me|gg|ee)\b/i, // link written without http
  /@(?=[\w.]*[\d_]|\w+\.\w)[\w.]{2,}/, // handle such as @rahul_07
  /\b(?:insta(?:gram)?|ig|snap(?:chat)?|telegram|twitter)\s*(?:id|handle)?\s*[:=]\s*\S+/i,
];

export function hasContactDetails(text: string): boolean {
  return contactPatterns.some((pattern) => pattern.test(text));
}

export function mentionsPerson(text: string): boolean {
  return (
    /\b(?:[Mm]rs?|[Mm][Ss]|[Pp]rof|[Dd][Rr])\b\.?\s*\p{Lu}/u.test(text) ||
    /(?<![\w.])@\p{L}/u.test(text)
  );
}
