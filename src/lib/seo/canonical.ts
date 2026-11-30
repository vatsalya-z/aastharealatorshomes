/**
 * Aastha Realators Homes - Master Canonical URL Helper
 */

export const SITE_URL = "https://www.aastharealatorshomes.com";

export function getCanonicalUrl(path = ""): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (cleanPath === "/") return SITE_URL;
  return `${SITE_URL}${cleanPath.replace(/\/+$/, "")}`;
}
