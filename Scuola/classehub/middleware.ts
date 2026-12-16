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
  if (path === "/prova.html") return NextResponse.next();
  // Il pilota senza configurazione completa usa soltanto dati sintetici locali.
  if (process.env.NODE_ENV === "production" &&
      (!process.env.SUPABASE_SECRET_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL ||
       !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse("Servizio in preparazione", { status: 503 });
    }
    return NextResponse.redirect(new URL("/prova.html", request.url));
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
