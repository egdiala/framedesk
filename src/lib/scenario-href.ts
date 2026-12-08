/** Links keep the `scenario` param so a reproduced failure survives navigation. */
export function scenarioHref(path: string): string {
  if (typeof window === "undefined") return path;
  const scenario = new URLSearchParams(window.location.search).get("scenario");
  return scenario ? `${path}?scenario=${encodeURIComponent(scenario)}` : path;
}
