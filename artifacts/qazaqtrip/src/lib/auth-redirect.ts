// Verified published origin. Never derive production OAuth callbacks from a
// Preview domain or REPLIT_DEV_DOMAIN/REPLIT_DOMAINS during the build.
export const PRODUCTION_AUTH_ORIGIN = "https://qazaq-trip.replit.app";

export interface AuthUrlContext {
  production: boolean;
  browserOrigin: string;
  basePath: string;
  productionOrigin?: string;
}

function targetOrigin(context: AuthUrlContext) {
  return new URL(context.production
    ? context.productionOrigin ?? PRODUCTION_AUTH_ORIGIN
    : context.browserOrigin).origin;
}

function appPath(basePath: string, path: string) {
  return `${basePath.replace(/\/$/, "")}${path}`;
}

export function authRedirectUrl(path: string, context: AuthUrlContext) {
  if (path !== "/callback" && path !== "/reset-password") {
    throw new Error("Unsupported authentication callback path");
  }
  const url = new URL(targetOrigin(context));
  url.pathname = appPath(context.basePath, path);
  return url.href;
}

export function canonicalAuthEntry(
  context: AuthUrlContext,
  pathname: string,
): string | null {
  const origin = targetOrigin(context);
  if (!context.production || context.browserOrigin === origin) return null;

  // PKCE verifier and sessions are origin-bound. Move BEFORE creating the SDK
  // client; never forward callback codes, hashes, tokens, or a saved session.
  // An old callback must start a fresh login on the published site.
  const entry = ["/signup", "/forgot-password"].find(path =>
    pathname === appPath(context.basePath, path)) ?? "/login";
  const url = new URL(origin);
  url.pathname = appPath(context.basePath, entry);
  return url.href;
}
