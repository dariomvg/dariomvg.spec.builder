import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/lib/config";

function redirectTo(
  request: NextRequest,
  response: NextResponse,
  pathname: string
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";

  const redirectResponse = NextResponse.redirect(url);
  // Conserva las cookies de sesión refrescadas
  response.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getClaims valida la firma del token en cada llamada
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);
  const { pathname } = request.nextUrl;
  const isPublicRoute = authConfig.publicRoutes.includes(pathname);

  // Solo se redirigen navegaciones (GET/HEAD). Los Server Actions son POST:
  // redirigirlos desde el proxy rompe su respuesta ("unexpected response").
  // La seguridad de los datos la da RLS; cada action verifica su sesión.
  const isNavigation = request.method === "GET" || request.method === "HEAD";

  if (isNavigation && !isAuthenticated && !isPublicRoute) {
    return redirectTo(request, supabaseResponse, authConfig.loginRoute);
  }

  if (isNavigation && isAuthenticated && authConfig.authRoutes.includes(pathname)) {
    return redirectTo(request, supabaseResponse, authConfig.homeRoute);
  }

  return supabaseResponse;
}

