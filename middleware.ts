import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Panel privado:
 *  - El panel vive internamente en /admin, pero SOLO es accesible a través de la
 *    ruta secreta ADMIN_PATH (por defecto /panel-eli). /admin directo responde 404.
 *  - Refresca la sesión de Supabase y redirige al login si no hay sesión.
 *  - La autorización definitiva (correo = ADMIN_EMAIL) se valida en el servidor
 *    en cada página y cada acción (requireAdmin), no solo aquí.
 */
function adminPath() {
  const raw = (process.env.ADMIN_PATH || "/panel-eli").trim();
  const p = "/" + raw.replace(/^\/+|\/+$/g, "");
  return p === "/" ? "/panel-eli" : p;
}

export async function middleware(req: NextRequest) {
  const base = adminPath();
  const { pathname } = req.nextUrl;

  const isInternalAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isInternalAdmin && base !== "/admin") {
    return NextResponse.rewrite(new URL("/__no-existe", req.url), { status: 404 });
  }

  const isAdmin = pathname === base || pathname.startsWith(base + "/");
  if (!isAdmin) return NextResponse.next();

  const rest = pathname.slice(base.length) || "";
  const target = req.nextUrl.clone();
  target.pathname = "/admin" + rest;

  let res = NextResponse.rewrite(target, { request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.rewrite(target, { request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();

  const isLogin = rest === "/login";
  if (!data.user && !isLogin) {
    const login = req.nextUrl.clone();
    login.pathname = base + "/login";
    login.search = "";
    return NextResponse.redirect(login);
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|api/|.*\\.(?:png|jpg|jpeg|svg|webp|avif|ico)$).*)"],
};
