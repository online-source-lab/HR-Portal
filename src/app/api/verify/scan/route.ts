import { NextRequest, NextResponse } from 'next/server';
import { rateLimiter } from '@/lib/rate-limit';
import { getPublicVerificationBaseUrl } from '@/lib/utils';
import { verifySignedQrToken } from '@/lib/verification-token';

function resolveOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get('x-forwarded-host')?.split(',')[0].trim();
  const host = forwardedHost || req.headers.get('host')?.split(',')[0].trim();
  const forwardedProto = req.headers.get('x-forwarded-proto')?.split(',')[0].trim();

  if (host) {
    const proto = forwardedProto || (host.includes('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  return getPublicVerificationBaseUrl();
}

export async function GET(req: NextRequest) {
  const origin = resolveOrigin(req);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const rateCheck = rateLimiter.check(`verify-scan:${ip}`, 20, 60 * 1000);
  if (!rateCheck.allowed) {
    return NextResponse.redirect(new URL('/verify?qr_error=rate_limited', origin), { status: 302 });
  }

  const token = req.nextUrl.searchParams.get('t') || '';
  const verificationId = verifySignedQrToken(token);

  if (!verificationId) {
    return NextResponse.redirect(new URL('/verify?qr_error=invalid', origin), { status: 302 });
  }

  return NextResponse.redirect(new URL(`/verify?t=${encodeURIComponent(token.trim())}`, origin), {
    status: 302,
  });
}
