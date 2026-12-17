import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getProductAccess } from "@/lib/product-access";
import { PARTNER_ACCESS_COOKIE, verifyPartnerAccessToken } from "@/lib/partner-access";

const featureProtectedPaths: Record<string, string> = {
  "/journal": "journal_tools",
  "/ai-coach": "journal_tools",
  "/risk-manager": "journal_tools",
  "/funded-account-wealth-builder": "paid_product",
  "/analyzer": "analyzer",
  "/scanner-automation": "scanner",
  "/automated-trader": "automation",
  "/copy": "copy_trading",
  "/referral-vault": "referral",
  "/vaulttrades-community": "community",
  "/founders-mentorship": "founders_mentorship",
  "/winning-strategy": "community",
  "/strategies": "analyzer",
};
const publicPagePaths = [
  "/", "/products", "/plans", "/opportunity", "/contact-partner", "/reseller-return", "/privacy-policy", "/community", "/womens-provincial-founders", "/global-opportunity", "/global-founders", "/membership/checkout", "/vt-global-access-7K4M9Q2X",
];
const authenticatedPaths = ["/profile"];
const adminOnlyPaths = ["/dashboard", "/membership", "/how-it-works", "/admin/partner-websites", "/mentor-portal"];
const partnerEntryPaths = ["/start", "/subscription"];

const isPath = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  // Partner subdomains host partner-facing acquisition pages. Their homepage must
  // enter the partner funnel on the same host; central destinations stay on main domain.
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwardedHost || request.headers.get("host") || request.nextUrl.hostname).split(":")[0].toLowerCase();
  const isPartnerSubdomain = host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com";
  const isMainOrPreviewHost = host === "vaulttradesve.com" || host === "www.vaulttradesve.com" || host.endsWith(".vercel.app") || host === "localhost" || host === "127.0.0.1";
  let isCustomPartnerDomain = false;
  if (!isPartnerSubdomain && !isMainOrPreviewHost && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const domainDb = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: assignedSite } = await domainDb.from("member_website_requests").select("id")
      .eq("assigned_domain", host).eq("status", "ready").maybeSingle();
    isCustomPartnerDomain = Boolean(assignedSite);
  }
  const isPartnerDomain = isPartnerSubdomain || isCustomPartnerDomain;
  if (pathname === "/mentor-portal" || pathname.startsWith("/mentor-portal/")) {
    if (!isMainOrPreviewHost) return new NextResponse(null, { status: 404 });
  }

  if (isPartnerDomain && pathname === "/") {
    const destination = request.nextUrl.clone();
    destination.pathname = "/start";
    return NextResponse.redirect(destination, 308);
  }
  if (isPartnerDomain && (pathname === "/subscription" || pathname === "/products")) {
    const destination = new URL("https://vaulttradesve.com" + (pathname === "/products" ? "/subscription?promo=1" : pathname));
    if (pathname === "/subscription") destination.search = request.nextUrl.search;
    else destination.search = "?promo=1";
    return NextResponse.redirect(destination, 308);
  }

  // The opportunity and membership checkout are fulfilled through an authorised partner website.
  // Main-domain visitors are sent to the partner directory with their intended destination preserved.
  if (!isPartnerDomain && (pathname === "/opportunity" || pathname === "/membership/checkout")) {
    const destination = request.nextUrl.clone();
    destination.pathname = "/contact-partner";
    destination.search = "";
    destination.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(destination, 307);
  }

  if (pathname === "/api/ai-scanner") {
    const url = request.nextUrl.clone();
    url.pathname = "/api/ai-scanner-state";
    return NextResponse.rewrite(url);
  }

  // Acquisition and checkout journeys must carry a verified, signed partner referral.
  const hasPartnerAccess = await verifyPartnerAccessToken(request.cookies.get(PARTNER_ACCESS_COOKIE)?.value);
  if (partnerEntryPaths.some(path => isPath(pathname, path))) {
    if (!hasPartnerAccess && pathname === "/subscription") {
      const subscriptionAuth = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { getAll() { return request.cookies.getAll(); }, setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        } } }
      );
      const { data: { user: subscriber } } = await subscriptionAuth.auth.getUser();
      if (subscriber) return response;
    }
    if (!hasPartnerAccess) {
      if (isPartnerDomain && pathname === "/start") {
        // Partner landing pages are the only entry point allowed to bootstrap the referral cookie.
      } else if (isPartnerDomain) {
        const destination = request.nextUrl.clone();
        destination.pathname = "/start";
        destination.search = "";
        destination.searchParams.set("next", pathname + request.nextUrl.search);
        return NextResponse.redirect(destination);
      } else {
        const destination = request.nextUrl.clone();
        destination.pathname = "/contact-partner";
        destination.search = "";
        destination.searchParams.set("next", pathname + request.nextUrl.search);
        return NextResponse.redirect(destination);
      }
    } else {
      // The signed referral cookie is the gate; the destination page handles its own
      // authentication, checkout and entitlement checks after this point.
    }
    return response;
  }

  // The activation information page is an admin-only preview until verified
  // marketplace purchase-token redemption is implemented. Everyone else receives
  // a clear marketplace-confirmation notice; the route itself never grants access.
  if (pathname === "/vt-global-access-7K4M9Q2X") {
    const previewAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return request.cookies.getAll(); }, setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      } } }
    );
    const { data: { user: previewUser } } = await previewAuth.auth.getUser();
    let isPreviewAdmin = false;
    if (previewUser && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const previewDb = createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { persistSession: false, autoRefreshToken: false } }
      );
      const { data: previewProfile } = await previewDb.from("users")
        .select("role").eq("auth_user_id", previewUser.id).maybeSingle();
      isPreviewAdmin = previewProfile?.role === "admin";
    }
    if (!isPreviewAdmin) {
      const noticeUrl = request.nextUrl.clone();
      noticeUrl.pathname = "/vt-global-access-7K4M9Q2X/marketplace-required";
      noticeUrl.search = "";
      return NextResponse.rewrite(noticeUrl);
    }
    return response;
  }

  // Lead capture is intentionally public. The handler validates consent, input and honeypot.
  if (pathname === "/api/marketing-leads") {
    return request.method === "POST" ? response : new NextResponse(null, { status: 404 });
  }

  // Public marketing and checkout pages never grant product access.
  if (publicPagePaths.some(path => isPath(pathname, path)) || pathname.startsWith("/auth/")) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    if (pathname === "/profile") {
      const destination = request.nextUrl.clone();
      destination.pathname = "/auth/register";
      destination.search = "";
      destination.searchParams.set("next", "/profile");
      return NextResponse.redirect(destination);
    }
    if (!hasPartnerAccess) {
      const destination = request.nextUrl.clone();
      destination.pathname = isPartnerDomain ? "/start" : "/contact-partner";
      destination.search = "";
      destination.searchParams.set("next", pathname + request.nextUrl.search);
      return NextResponse.redirect(destination);
    }
    const destination = request.nextUrl.clone();
    destination.pathname = "/auth/login";
    destination.search = "";
    destination.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(destination);
  }

  if (authenticatedPaths.some(path => isPath(pathname, path))) return response;

  // Resolve authorization state with the server-only service client when available.
  // The public/anon client may be blocked by users-table RLS and incorrectly make an
  // approved partner appear to have no profile, which previously produced a 404.
  const accessDb = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { persistSession: false, autoRefreshToken: false } }
      )
    : supabase;
  const { data: profile, error: profileError } = await accessDb
    .from("users")
    .select("id,license_status,is_active,role")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  const isAdmin = !profileError && profile?.role === "admin";
  if (adminOnlyPaths.some(path => isPath(pathname, path))) {
    return isAdmin ? response : new NextResponse(null, { status: 404 });
  }

  // The public partner directory is available only to administrators and partners
  // whose separate Partner Portal entitlement is currently active.
  if (isPath(pathname, "/partners")) {
    if (isAdmin) return response;
    const isPartnerRole = profile?.role === "partner" || profile?.role === "reseller";
    if (!isPartnerRole || !process.env.SUPABASE_SERVICE_ROLE_KEY) return new NextResponse(null, { status: 404 });
    const { data: portalOverride } = await accessDb
      .from("partner_portal_access_overrides")
      .select("decision")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    if (portalOverride?.decision === "revoke") return new NextResponse(null, { status: 404 });

    const { data: globalRights } = await accessDb.from("product_licenses")
      .select("status,start_at,end_at")
      .eq("user_id", profile.id)
      .eq("entitlement_code", "global_master_reseller")
      .eq("status", "active");
    const now = Date.now();
    const globalRightsActive = (globalRights ?? []).some((row: any) => {
      const start = row.start_at ? new Date(row.start_at).getTime() : 0;
      const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
      return start <= now && end > now;
    });
    if (globalRightsActive) return response;

    const { data: partnerServices } = await accessDb
      .from("partner_service_entitlements")
      .select("service_code,status,start_at,end_at")
      .eq("auth_user_id", user.id);
    const serviceActive = (code: string) => (partnerServices ?? []).some((row: any) => {
      const start = row.start_at ? new Date(row.start_at).getTime() : 0;
      const end = row.end_at ? new Date(row.end_at).getTime() : 0;
      return row.service_code === code && row.status === "active" && start <= now && end > now;
    });
    return serviceActive("domain_setup") && serviceActive("website_setup")
      ? response
      : new NextResponse(null, { status: 404 });
  }

  if (isPath(pathname, "/member-portal")) {
    if (isAdmin) return response;
    if (!profile?.id) return new NextResponse(null, { status: 404 });

    // Partner Portal approval is a separate entitlement from a paid Nexus licence.
    // The override table is service-role-only, so read it with a server-side client
    // after verifying the signed-in user's partner/reseller role above.
    const isPartnerRole = profile.role === "partner" || profile.role === "reseller";
    if (isPartnerRole) {
      if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return new NextResponse(null, { status: 404 });
      const adminDb = accessDb;
      const { data: portalOverride } = await adminDb
        .from("partner_portal_access_overrides")
        .select("decision")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (portalOverride?.decision === "revoke") return new NextResponse(null, { status: 404 });
      const { data: globalRights } = await adminDb.from("product_licenses")
        .select("status,start_at,end_at")
        .eq("user_id", profile.id)
        .eq("entitlement_code", "global_master_reseller")
        .eq("status", "active");
      const globalRightsActive = (globalRights ?? []).some((row: any) => {
        const start = row.start_at ? new Date(row.start_at).getTime() : 0;
        const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
        return start <= Date.now() && end > Date.now();
      });
      if (globalRightsActive) return response;
      const { data: partnerServices } = await adminDb
        .from("partner_service_entitlements")
        .select("service_code,status,start_at,end_at")
        .eq("auth_user_id", user.id);
      const now = Date.now();
      const serviceActive = (code: string) => (partnerServices ?? []).some((row: any) => {
        const start = row.start_at ? new Date(row.start_at).getTime() : 0;
        const end = row.end_at ? new Date(row.end_at).getTime() : 0;
        return row.service_code === code && row.status === "active" && start <= now && end > now;
      });
      if (serviceActive("domain_setup") && serviceActive("website_setup")) return response;
      return new NextResponse(null, { status: 404 });
    }

    // Preserve the existing automatic access path for active commercial memberships.
    const { data: resellerLicences } = await accessDb
      .from("product_licenses")
      .select("entitlement_code,status,start_at,end_at")
      .eq("user_id", profile.id)
      .eq("status", "active")
      .in("entitlement_code", ["nexus", "vaulttrades_nexus", "nexus_plus", "vaulttrades_nexus_plus", "vortex", "vaulttrades_vortex"]);
    const now = Date.now();
    const hasResellerAccess = (resellerLicences ?? []).some(row => {
      const start = row.start_at ? new Date(row.start_at).getTime() : 0;
      const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
      return Number.isFinite(start) && start <= now && end > now;
    });
    return hasResellerAccess ? response : new NextResponse(null, { status: 404 });
  }

  const matchedFeaturePath = Object.keys(featureProtectedPaths).find(path => isPath(pathname, path));
  if (matchedFeaturePath) {
    if (isAdmin) return response;
    const featureCode = featureProtectedPaths[matchedFeaturePath];
    const access = await getProductAccess(user.id);
    let allowed = false;

    if (featureCode === "analyzer") allowed = access.analyzer;
    else if (featureCode === "journal_tools") allowed = access.tools;
    else if (featureCode === "copy_trading") allowed = access.copy;
    else if (featureCode === "founders_mentorship") allowed = access.foundersMentorship;
    else if (featureCode === "referral" || featureCode === "paid_product") allowed = access.anyPaidProduct;
    else if (featureCode === "community") {
      // Partner/reseller identities may enter the Community route to request or use
      // their separately approved Community profile. The Community API still enforces
      // administrator approval before exposing private workspace content.
      const isPartnerRole = profile?.role === "partner" || profile?.role === "reseller";
      const { data: featureAccess } = await supabase.rpc("has_feature_access", {
        p_auth_user_id: user.id,
        p_feature_code: "community",
      });
      if (isPartnerRole) {
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
          allowed = false;
        } else {
        const { data: partnerServices } = await accessDb.from("partner_service_entitlements")
          .select("service_code,status,start_at,end_at")
          .eq("auth_user_id", user.id);
        const now = Date.now();
        const activeService = (code: string) => (partnerServices ?? []).some((row: any) => {
          const start = row.start_at ? new Date(row.start_at).getTime() : 0;
          const end = row.end_at ? new Date(row.end_at).getTime() : 0;
          return row.service_code === code && row.status === "active" && start <= now && end > now;
        });
        allowed = activeService("domain_setup") && activeService("website_setup");
        }
      } else {
        allowed = featureAccess === true;
      }

      // Existing community/mentorship licences are also accepted as the entitlement source.
      if (!allowed && profile?.id && !isPartnerRole) {
        const { data: licences } = await supabase
          .from("product_licenses")
          .select("entitlement_code,status,start_at,end_at")
          .eq("user_id", profile.id)
          .eq("status", "active")
          .in("entitlement_code", ["community", "vaulttrades_community", "founders_mentorship"]);
        const now = Date.now();
        allowed = (licences ?? []).some(row => {
          const start = row.start_at ? new Date(row.start_at).getTime() : 0;
          const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
          return Number.isFinite(start) && start <= now && end > now;
        });
      }
    } else {
      const { data: featureAccess } = await supabase.rpc("has_feature_access", {
        p_auth_user_id: user.id,
        p_feature_code: featureCode,
      });
      allowed = featureAccess === true;
    }

    if (!allowed) {
      const destination = request.nextUrl.clone();
      destination.pathname = "/subscription";
      destination.search = "";
      destination.searchParams.set("required", featureCode);
      return NextResponse.redirect(destination);
    }
    return response;
  }

  const hasActiveMembership = !profileError && profile?.is_active === true && profile?.license_status === "active";
  if (!hasActiveMembership && !isAdmin) {
    const destination = request.nextUrl.clone();
    destination.pathname = "/subscription";
    destination.search = "";
    return NextResponse.redirect(destination);
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)",
    "/api/ai-scanner",
    "/api/marketing-leads",
  ],
};
