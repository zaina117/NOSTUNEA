import { createClient } from '@/lib/supabase-server';

export async function POST(request: Request) {
  const fetchSite = request.headers.get('sec-fetch-site');
  const origin = request.headers.get('origin');
  if (fetchSite === 'cross-site' || fetchSite === 'same-site' ||
      (!fetchSite && origin && origin !== new URL(request.url).origin)) {
    return new Response(null, { status: 403 });
  }

  const supabase = await createClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error && error.name !== 'AuthSessionMissingError') {
      return new Response(null, { status: 303, headers: { Location: '/account?signout=failed' } });
    }
  }

  return new Response(null, { status: 303, headers: { Location: '/?mode=in' } });
}
