import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase-config';

export async function middleware(request: NextRequest) {
  const isHome = request.nextUrl.pathname === '/';
  const confirmationCode = isHome ? request.nextUrl.searchParams.get('code') : null;
  const confirmationError = isHome && request.nextUrl.searchParams.has('error_code');
  const failurePath = '/?mode=in&confirmation=failed';
  if (confirmationError) return NextResponse.redirect(new URL(failurePath, request.url));
  if (isHome && !confirmationCode) return NextResponse.next();

  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.redirect(new URL(isHome ? failurePath : '/?mode=in', request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        const refreshedResponse = NextResponse.next({ request });
        for (const cookie of response.cookies.getAll()) {
          refreshedResponse.cookies.set(cookie);
        }
        for (const { name, value, options } of cookiesToSet) {
          refreshedResponse.cookies.set(name, value, options);
        }
        response = refreshedResponse;
      },
    },
  });

  if (confirmationCode) {
    const { error } = await supabase.auth.exchangeCodeForSession(confirmationCode);
    const redirect = NextResponse.redirect(new URL(error ? failurePath : '/account', request.url));
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  }

  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ['/', '/account'], runtime: 'nodejs' };
