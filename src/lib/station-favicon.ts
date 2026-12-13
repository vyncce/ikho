export function getStationFaviconUrl(station: {
  logoUrl?: string;
  websiteUrl?: string;
}): string | null {
  const logo = station.logoUrl?.trim();
  if (logo && (logo.startsWith('http://') || logo.startsWith('https://'))) {
    return logo;
  }

  const website = station.websiteUrl?.trim();
  if (!website) return null;

  try {
    const { hostname } = new URL(website);
    if (!hostname) return null;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`;
  } catch {
    return null;
  }
}
