import { ritorno } from "@/lib/auth/ritorno";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Rinnovo della sessione Supabase (schema consigliato da @supabase/ssr):
 * i Server Component non possono scrivere cookie, quindi il token
 * d'accesso scaduto viene rinnovato qui, prima di ogni richiesta.
 */
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/prova.html" || path === "/pilota") return NextResponse.next();
  // L'attivazione del prodotto completo richiede un rilascio separato.
  if (process.env.NODE_ENV === "production") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse("Servizio in preparazione", { status: 503 });
    }
    return NextResponse.redirect(new URL("/pilota", request.url));
  }
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Il solo chiamare getUser() rinnova il token se serve.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const next = ritorno(request.nextUrl.pathname);
  if (!user && next && request.method === "GET") {
    const dest = new URL("/accedi", request.url);
    dest.searchParams.set("next", next);
    const redirect = NextResponse.redirect(dest);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  }

  return response;
}

export const config = {
  runtime: "nodejs",
  // Tutto tranne asset statici e immagini ottimizzate.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|ico)$).*)",
  ],
};
