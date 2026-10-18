import { STATION_CATEGORIES } from '@/data/default-stations';
import type {
  NewStationInput,
  RadioStation,
  StationCategory,
  StreamFormat,
} from '@/types/radio';

const ACCENT_PALETTE = [
  '#6366f1',
  '#10b981',
  '#ec4899',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#f43f5e',
];

export function inferStreamCodec(url: string): StreamFormat {
  const lower = url.toLowerCase();
  if (lower.includes('.m3u8') || lower.includes('/hls/')) return 'hls';
  if (lower.includes('.aac') || lower.includes('.m4a') || lower.includes('aac')) return 'aac';
  if (lower.includes('.ogg') || lower.includes('.opus')) return 'ogg';
  if (lower.includes('.mp3') || lower.includes('mp3')) return 'mp3';
  return 'mp3';
}

function normalizeCategory(rawGroup: string | undefined): StationCategory {
  if (!rawGroup) return 'Eclectic';
  const found = STATION_CATEGORIES.find(
    (cat) => cat.toLowerCase() === rawGroup.trim().toLowerCase()
  );
  if (found) return found;

  const lower = rawGroup.toLowerCase();
  if (lower.includes('jazz') || lower.includes('soul') || lower.includes('funk')) {
    return 'Jazz & Soul';
  }
  if (
    lower.includes('electro') ||
    lower.includes('chill') ||
    lower.includes('ambient') ||
    lower.includes('synth')
  ) {
    return 'Electronic & Chill';
  }
  if (lower.includes('rock') || lower.includes('indie') || lower.includes('pop')) {
    return 'Rock & Indie';
  }
  if (lower.includes('talk') || lower.includes('news') || lower.includes('culture')) {
    return 'Culture & Talk';
  }
  if (lower.includes('classic')) {
    return 'Classical';
  }
  if (lower.includes('world') || lower.includes('groove') || lower.includes('latin')) {
    return 'World & Groove';
  }
  return 'Eclectic';
}

function extractAttribute(line: string, attrName: string): string | undefined {
  const regex = new RegExp(`${attrName}="([^"]*)"`, 'i');
  const match = line.match(regex);
  return match?.[1]?.trim() || undefined;
}

/**
 * Generates a standard Extended M3U (.m3u8) playlist string compatible with VLC,
 * Apple Music, foobar2000, and ikho re-import.
 */
export function generateM3UContent(stations: RadioStation[], playlistTitle = 'ikho Radio Portal'): string {
  const lines: string[] = [
    '#EXTM3U',
    `#PLAYLIST:${playlistTitle}`,
    `#EXTENC:UTF-8`,
    '',
  ];

  for (const station of stations) {
    const attrs: string[] = [
      `tvg-id="${station.id}"`,
      `group-title="${station.category}"`,
      `tvg-country="${station.countryCode}"`,
      `ikho-codec="${station.codec}"`,
    ];

    if (station.bitrate) {
      attrs.push(`ikho-bitrate="${station.bitrate}"`);
    }
    if (station.logoUrl) {
      attrs.push(`tvg-logo="${station.logoUrl}"`);
    }
    if (station.websiteUrl) {
      attrs.push(`ikho-website="${station.websiteUrl}"`);
    }
    if (station.tags.length > 0) {
      attrs.push(`ikho-tags="${station.tags.join(',')}"`);
    }

    lines.push(`#EXTINF:-1 ${attrs.join(' ')},${station.name}`);
    if (station.description) {
      lines.push(`#EXTREM:${station.description.replace(/\r?\n/g, ' ')}`);
    }
    lines.push(station.streamUrl);
    lines.push('');
  }

  return lines.join('\n');
}

export function downloadM3UFile(stations: RadioStation[], filename = 'ikho-radios.m3u8'): void {
  const content = generateM3UContent(stations);
  const blob = new Blob([content], { type: 'audio/x-mpegurl;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Parses an M3U or M3U8 file content into an array of NewStationInput objects.
 */
export function parseM3UContent(rawContent: string): NewStationInput[] {
  const lines = rawContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const results: NewStationInput[] = [];
  let pendingInfoLine: string | null = null;
  let pendingDescription: string | null = null;

  for (const line of lines) {
    if (line.startsWith('#EXTINF:')) {
      pendingInfoLine = line;
      continue;
    }

    if (line.startsWith('#EXTREM:')) {
      pendingDescription = line.slice('#EXTREM:'.length).trim();
      continue;
    }

    if (line.startsWith('#')) {
      continue;
    }

    if (line.startsWith('http://') || line.startsWith('https://')) {
      const streamUrl = line;
      let name = `Station ${results.length + 1}`;
      let category: StationCategory = 'Eclectic';
      let countryCode = 'FR';
      let country = 'France';
      let logoUrl: string | undefined;
      let websiteUrl: string | undefined;
      let bitrate = 128;
      let codec: StreamFormat = inferStreamCodec(streamUrl);
      let tags: string[] = ['Custom', 'M3U'];

      if (pendingInfoLine) {
        const commaIndex = pendingInfoLine.lastIndexOf(',');
        if (commaIndex !== -1 && commaIndex < pendingInfoLine.length - 1) {
          name = pendingInfoLine.slice(commaIndex + 1).trim();
        }

        const groupAttr = extractAttribute(pendingInfoLine, 'group-title');
        category = normalizeCategory(groupAttr);

        const countryAttr = extractAttribute(pendingInfoLine, 'tvg-country');
        if (countryAttr) {
          countryCode = countryAttr.toUpperCase().slice(0, 2);
          country = countryCode === 'FR' ? 'France' : countryCode === 'US' ? 'United States' : countryCode;
        }

        logoUrl = extractAttribute(pendingInfoLine, 'tvg-logo');
        websiteUrl = extractAttribute(pendingInfoLine, 'ikho-website');

        const bitrateAttr = extractAttribute(pendingInfoLine, 'ikho-bitrate');
        if (bitrateAttr) {
          const parsedBitrate = Number.parseInt(bitrateAttr, 10);
          if (!Number.isNaN(parsedBitrate) && parsedBitrate > 0) {
            bitrate = parsedBitrate;
          }
        }

        const codecAttr = extractAttribute(pendingInfoLine, 'ikho-codec');
        if (
          codecAttr === 'mp3' ||
          codecAttr === 'aac' ||
          codecAttr === 'hls' ||
          codecAttr === 'ogg'
        ) {
          codec = codecAttr;
        }

        const tagsAttr = extractAttribute(pendingInfoLine, 'ikho-tags');
        if (tagsAttr) {
          tags = tagsAttr
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
        }
      } else {
        try {
          const parsedUrl = new URL(streamUrl);
          name = parsedUrl.hostname.replace(/^www\.|^icecast\.|^stream\./, '');
        } catch {
          name = `Flux Radio ${results.length + 1}`;
        }
      }

      const accentColor = ACCENT_PALETTE[results.length % ACCENT_PALETTE.length] ?? '#6366f1';

      results.push({
        name,
        streamUrl,
        websiteUrl,
        logoUrl,
        category,
        tags,
        country,
        countryCode,
        bitrate,
        codec,
        accentColor,
        description:
          pendingDescription ??
          `Flux radio importé via playlist M3U (${codec.toUpperCase()} • ${bitrate} kbps).`,
      });

      pendingInfoLine = null;
      pendingDescription = null;
    }
  }

  return results;
}
