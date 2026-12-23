import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const isHome = request.nextUrl.pathname === '/';
  const confirmationCode = isHome ? request.nextUrl.searchParams.get('code') : null;
  if (isHome && !confirmationCode) return NextResponse.next();

  const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey } = process.env;

  if (!url || !anonKey) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anonKey, {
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
    const redirect = NextResponse.redirect(new URL(error ? '/?confirmation=failed' : '/account', request.url));
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  }

  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ['/', '/account'], runtime: 'nodejs' };
