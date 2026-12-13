import type { NextRequest } from 'next/server';
import type { StationCategory, StreamFormat } from '@/types/radio';

const RADIO_BROWSER_MIRRORS = [
  'https://de1.api.radio-browser.info',
  'https://nl1.api.radio-browser.info',
  'https://at1.api.radio-browser.info',
];

interface RawRadioBrowserStation {
  stationuuid?: string;
  name?: string;
  url_resolved?: string;
  url?: string;
  homepage?: string;
  favicon?: string;
  tags?: string;
  country?: string;
  countrycode?: string;
  codec?: string;
  bitrate?: number;
  hls?: number;
  votes?: number;
  lastcheckok?: number;
}

export interface DiscoverStationResult {
  externalId: string;
  name: string;
  streamUrl: string;
  websiteUrl?: string;
  logoUrl?: string;
  category: StationCategory;
  tags: string[];
  country: string;
  countryCode: string;
  bitrate?: number;
  codec: StreamFormat;
  accentColor: string;
  description: string;
  votes: number;
  isIosCompatible: boolean;
}

const ACCENT_COLORS = [
  '#ec4899',
  '#6366f1',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#f43f5e',
];

function mapCodec(rawCodec: string | undefined, hlsFlag: number | undefined, url: string): StreamFormat {
  if (hlsFlag === 1 || url.toLowerCase().includes('.m3u8')) {
    return 'hls';
  }
  const c = (rawCodec ?? '').toUpperCase();
  if (c.includes('MP3')) return 'mp3';
  if (c.includes('AAC')) return 'aac';
  if (c.includes('OGG') || c.includes('OPUS') || c.includes('VORBIS')) return 'ogg';
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('.mp3')) return 'mp3';
  if (lowerUrl.includes('.aac')) return 'aac';
  if (lowerUrl.includes('.ogg') || lowerUrl.includes('.opus')) return 'ogg';
  return 'unknown';
}

function mapCategory(tags: string[]): StationCategory {
  const joined = tags.join(' ').toLowerCase();
  if (joined.includes('jazz') || joined.includes('soul') || joined.includes('funk') || joined.includes('blues')) {
    return 'Jazz & Soul';
  }
  if (
    joined.includes('electro') ||
    joined.includes('chill') ||
    joined.includes('ambient') ||
    joined.includes('house') ||
    joined.includes('techno') ||
    joined.includes('lofi') ||
    joined.includes('synthwave')
  ) {
    return 'Electronic & Chill';
  }
  if (joined.includes('rock') || joined.includes('indie') || joined.includes('punk') || joined.includes('metal')) {
    return 'Rock & Indie';
  }
  if (joined.includes('classic') || joined.includes('opera') || joined.includes('symphon')) {
    return 'Classical';
  }
  if (joined.includes('news') || joined.includes('talk') || joined.includes('culture') || joined.includes('public')) {
    return 'Culture & Talk';
  }
  if (joined.includes('world') || joined.includes('latin') || joined.includes('reggae') || joined.includes('afro')) {
    return 'World & Groove';
  }
  return 'Eclectic';
}

function pickAccentColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return ACCENT_COLORS[Math.abs(hash) % ACCENT_COLORS.length] ?? '#6366f1';
}

async function fetchFromMirrors(pathWithQuery: string): Promise<RawRadioBrowserStation[]> {
  let lastError: Error | null = null;

  for (const baseUrl of RADIO_BROWSER_MIRRORS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(`${baseUrl}${pathWithQuery}`, {
        headers: {
          'User-Agent': 'ikho-radio-portal/1.0',
          Accept: 'application/json',
        },
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timeoutId);
      if (!response.ok) {
        lastError = new Error(`Mirror ${baseUrl} responded with ${response.status}`);
        continue;
      }
      const data = (await response.json()) as unknown;
      if (Array.isArray(data)) {
        return data as RawRadioBrowserStation[];
      }
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err instanceof Error ? err : new Error('Mirror request failed');
    }
  }

  throw lastError ?? new Error('All Radio Browser mirrors failed');
}

export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const q = (searchParams.get('q') ?? '').trim();
  const country = (searchParams.get('country') ?? '').trim().toUpperCase();
  const tag = (searchParams.get('tag') ?? '').trim().toLowerCase();
  const iosCompatibleOnly = searchParams.get('iosCompatible') === '1';
  const rawLimit = Number.parseInt(searchParams.get('limit') ?? '24', 10);
  const limit = Number.isNaN(rawLimit) ? 24 : Math.max(1, Math.min(50, rawLimit));

  const query = new URLSearchParams({
    hidebroken: 'true',
    order: 'votes',
    reverse: 'true',
    limit: String(iosCompatibleOnly ? Math.min(80, limit * 2) : limit),
  });

  if (q) query.set('name', q);
  if (country && country !== 'ALL') query.set('countrycode', country);
  if (tag) query.set('tag', tag);

  try {
    const rawStations = await fetchFromMirrors(`/json/stations/search?${query.toString()}`);

    const seenUrls = new Set<string>();
    const results: DiscoverStationResult[] = [];

    for (const raw of rawStations) {
      const streamUrl = (raw.url_resolved || raw.url || '').trim();
      const name = (raw.name || '').trim();
      if (!name || !streamUrl) continue;
      if (!streamUrl.startsWith('http://') && !streamUrl.startsWith('https://')) continue;

      const normalizedUrl = streamUrl.toLowerCase();
      if (seenUrls.has(normalizedUrl)) continue;
      seenUrls.add(normalizedUrl);

      const codec = mapCodec(raw.codec, raw.hls, streamUrl);
      const isIosCompatible =
        codec === 'mp3' || codec === 'aac' || codec === 'hls';

      if (iosCompatibleOnly && !isIosCompatible) {
        continue;
      }

      const rawTags = (raw.tags ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0 && t.length <= 24)
        .slice(0, 4);

      const countryName = (raw.country || 'International').trim();
      const countryCode = (raw.countrycode || 'INT').trim().toUpperCase();
      const category = mapCategory(rawTags);
      const bitrate =
        typeof raw.bitrate === 'number' && raw.bitrate > 0 ? raw.bitrate : undefined;

      results.push({
        externalId: raw.stationuuid ?? normalizedUrl,
        name,
        streamUrl,
        websiteUrl: raw.homepage?.trim() || undefined,
        logoUrl: raw.favicon?.trim() || undefined,
        category,
        tags: rawTags.length > 0 ? rawTags : [category],
        country: countryName,
        countryCode,
        bitrate,
        codec,
        accentColor: pickAccentColor(name),
        description: `${countryName}${rawTags.length > 0 ? ` • ${rawTags.slice(0, 3).join(', ')}` : ''}`,
        votes: typeof raw.votes === 'number' ? raw.votes : 0,
        isIosCompatible,
      });

      if (results.length >= limit) break;
    }

    return Response.json(
      { stations: results, total: results.length },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Impossible de contacter Radio Browser.';
    return Response.json(
      { error: message, stations: [] },
      { status: 502 }
    );
  }
}
