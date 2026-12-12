import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LEGACY_IOS_UA_REGEX = /(?:iPad|iPhone|iPod).*?(?:CPU )?OS (\d+)_/;
const PREFER_MODERN_COOKIE = 'ikho_prefer_modern';

function isLegacyIosUserAgent(userAgent: string): boolean {
  const match = LEGACY_IOS_UA_REGEX.exec(userAgent);
  if (!match) return false;
  const majorVersion = Number.parseInt(match[1], 10);
  return !Number.isNaN(majorVersion) && majorVersion <= 10;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname.startsWith('/ipad')) {
    return NextResponse.next();
  }

  // Allow users on legacy iOS to explicitly opt into the modern app
  if (searchParams.get('modern') === '1') {
    const response = NextResponse.next();
    response.cookies.set(PREFER_MODERN_COOKIE, '1', {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    });
    return response;
  }

  if (request.cookies.get(PREFER_MODERN_COOKIE)?.value === '1') {
    return NextResponse.next();
  }

  const userAgent = request.headers.get('user-agent') ?? '';
  if (isLegacyIosUserAgent(userAgent)) {
    const ipadUrl = new URL('/ipad', request.url);
    return NextResponse.redirect(ipadUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)',
  ],
};
