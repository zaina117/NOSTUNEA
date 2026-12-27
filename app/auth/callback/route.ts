import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const authError = requestUrl.searchParams.get('error');

  if (authError || !code) {
    return NextResponse.redirect(new URL('/?mode=in&auth_error=callback', requestUrl.origin));
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/?mode=in&auth_error=configuration', requestUrl.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/?mode=in&auth_error=exchange', requestUrl.origin));
  }

  return NextResponse.redirect(new URL('/account', requestUrl.origin));
}
