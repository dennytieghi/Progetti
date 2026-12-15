/** I link condivisi puntano solo al post della classe o alla sua cassa. */
export function ritorno(value: unknown, classe?: string) {
  if (typeof value !== "string") return "";
  const match = /^\/c\/([A-Z0-9]{6})\/(?:p\/[a-z0-9]{4}|cassa)$/.exec(value);
  return match && (!classe || match[1] === classe) ? value : "";
}
