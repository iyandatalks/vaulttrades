import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MEMBERSHIP_CODES = ["nexus", "vaulttrades_nexus", "nexus_plus", "vaulttrades_nexus_plus", "vortex", "vaulttrades_vortex"];

function isActive(row: any) {
  const now = Date.now();
  const start = row.start_at ? new Date(row.start_at).getTime() : 0;
  const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
  return row.status === "active" && Number.isFinite(start) && start <= now && end > now;
}

export async function GET() {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  const db = createAdminClient();
  const { data: profile } = await db.from("users").select("id").eq("auth_user_id", user.id).maybeSingle();
  if (!profile) return NextResponse.json({ error: "PROFILE_NOT_FOUND" }, { status: 404 });
  const { data, error } = await db.from("member_website_requests")
    .select("id,domain_preference,preferred_name_1,preferred_name_2,preferred_name_3,custom_domain,custom_domain_verification_token,custom_domain_verification_status,custom_domain_verified_at,status,admin_notes,assigned_domain,submitted_at")
    .eq("user_id", profile.id)
    .order("submitted_at", { ascending: false });
  if (error) return NextResponse.json({ error: "REQUESTS_UNAVAILABLE" }, { status: 500 });
  return NextResponse.json({ requests: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Submit the website setup form using the supported upload format." }, { status: 400 });
  const value = (key: string) => String(form.get(key) ?? "").trim();
  const domainPreference = value("domainPreference");
  const clean = (input: string) => input.trim().toLowerCase();
  const names = [clean(value("preferredName1")), clean(value("preferredName2")), clean(value("preferredName3"))];
  const customDomain = clean(value("customDomain"));
  const whatsapp = value("generalWhatsApp").replace(/[^+0-9]/g, "");
  const storyTitle = value("storyTitle").slice(0, 100);
  const storyBody = value("storyBody").trim();
  const media = form.get("media") ?? form.get("photo");
  const mediaType = media instanceof File && media.type.startsWith("video/") ? "video" : "image";
  const clipDuration = Number(form.get("clipDurationSeconds") || 0);
  const validName = (input: string) => /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(input);

  if (domainPreference === "vaulttrades_subdomain" && (!names.every(validName) || new Set(names).size !== 3)) {
    return NextResponse.json({ error: "Enter three different website names using letters, numbers and hyphens only. Each name must be 3–30 characters." }, { status: 400 });
  }
  if (domainPreference === "custom_domain" && !/^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$/i.test(customDomain)) {
    return NextResponse.json({ error: "Enter a valid domain you own, such as yourname.com. Do not include https:// or a page path." }, { status: 400 });
  }
  if (!["vaulttrades_subdomain", "custom_domain"].includes(domainPreference)) {
    return NextResponse.json({ error: "Choose a website domain option." }, { status: 400 });
  }
  if (whatsapp.replace(/\\D/g, "").length < 7 || whatsapp.replace(/\\D/g, "").length > 18) {
    return NextResponse.json({ error: "Enter a valid WhatsApp business number including country code." }, { status: 400 });
  }
  if (storyBody.length < 40 || storyBody.length > 500) return NextResponse.json({ error: "Your partner story must contain between 1 and 500 characters." }, { status: 400 });
  const allowedImage = media instanceof File && ["image/jpeg", "image/png", "image/webp"].includes(media.type);
  const allowedVideo = media instanceof File && ["video/mp4", "video/webm", "video/quicktime"].includes(media.type);
  if (!(media instanceof File) || (!allowedImage && !allowedVideo) ||
      (allowedImage && media.size > 5 * 1024 * 1024) || (allowedVideo && media.size > 50 * 1024 * 1024)) {
    return NextResponse.json({ error: "Upload a JPG, PNG or WebP image up to 5 MB, or an MP4, WebM or MOV video up to 50 MB." }, { status: 400 });
  }
  if (allowedVideo && (!(clipDuration > 0) || clipDuration > 30)) {
    return NextResponse.json({ error: "The partner introduction video must be 30 seconds or shorter." }, { status: 400 });
  }

  const db = createAdminClient();
  const { data: profile } = await db.from("users").select("id,email,role").eq("auth_user_id", user.id).maybeSingle();
  if (!profile) return NextResponse.json({ error: "PROFILE_NOT_FOUND" }, { status: 404 });
  if (profile.role !== "admin") {
    const { data: licenses } = await db.from("product_licenses").select("entitlement_code,status,start_at,end_at")
      .eq("user_id", profile.id).in("entitlement_code", MEMBERSHIP_CODES).eq("status", "active");
    if (!(licenses ?? []).some(isActive)) return NextResponse.json({ error: "An active VaultTrades membership is required." }, { status: 403 });
  }

  const bucket = "partner-website-media";
  const { data: existingBucket } = await db.storage.getBucket(bucket);
  if (!existingBucket) return NextResponse.json({ error: "Partner photo storage is not configured. Please contact VaultTrades support." }, { status: 503 });
  const extension = media.type === "image/png" ? "png" : media.type === "image/webp" ? "webp" : media.type === "video/mp4" ? "mp4" : media.type === "video/webm" ? "webm" : media.type === "video/quicktime" ? "mov" : "jpg";
  const storagePath = profile.id + "/" + crypto.randomUUID() + "." + extension;
  const { error: uploadError } = await db.storage.from(bucket).upload(storagePath, await media.arrayBuffer(), {
    contentType: media.type, upsert: false, cacheControl: "31536000",
  });
  if (uploadError) {
    console.error("Partner website media upload failed:", uploadError.message);
    return NextResponse.json({ error: "The partner media could not be uploaded. Please try again." }, { status: 500 });
  }
  const { data: mediaUrl } = db.storage.from(bucket).getPublicUrl(storagePath);

  const verificationToken = domainPreference === "custom_domain" ? "vaulttrades-verification=" + crypto.randomUUID() : null;
  const payload = {
    user_id: profile.id,
    auth_user_id: user.id,
    member_email: profile.email ?? user.email ?? "",
    domain_preference: domainPreference,
    preferred_name_1: domainPreference === "vaulttrades_subdomain" ? names[0] : null,
    preferred_name_2: domainPreference === "vaulttrades_subdomain" ? names[1] : null,
    preferred_name_3: domainPreference === "vaulttrades_subdomain" ? names[2] : null,
    custom_domain: domainPreference === "custom_domain" ? customDomain : null,
    custom_domain_verification_token: verificationToken,
    custom_domain_verification_status: domainPreference === "custom_domain" ? "pending" : "not_required",
    custom_domain_verified_at: null,
    general_contact_whatsapp: whatsapp,
    story_title: storyTitle || "My VaultTrades journey",
    story_body: storyBody,
    story_image_url: mediaType === "image" ? mediaUrl.publicUrl : null,
    story_video_url: mediaType === "video" ? mediaUrl.publicUrl : null,
    story_media_type: mediaType,
    story_updated_at: new Date().toISOString(),
  };

  const selectedFields = "id,domain_preference,preferred_name_1,preferred_name_2,preferred_name_3,custom_domain,custom_domain_verification_token,custom_domain_verification_status,custom_domain_verified_at,general_contact_whatsapp,story_title,story_body,story_image_url,story_video_url,story_media_type,status,assigned_domain,submitted_at";
  const { data: existingRequest } = await db.from("member_website_requests")
    .select("id,status,assigned_domain").eq("user_id", profile.id)
    .in("status", ["submitted", "in_progress", "ready"])
    .order("submitted_at", { ascending: false }).limit(1).maybeSingle();
  let created: any = null;
  let error: any = null;
  if (existingRequest?.id) {
    const result = await db.from("member_website_requests").update({
      ...payload,
      ...(existingRequest.status === "ready" ? { status: "ready", assigned_domain: existingRequest.assigned_domain } : { status: "submitted" }),
      updated_at: new Date().toISOString(),
    }).eq("id", existingRequest.id).select(selectedFields).single();
    created = result.data; error = result.error;
  } else {
    const result = await db.from("member_website_requests").insert(payload).select(selectedFields).single();
    created = result.data; error = result.error;
  }
  if (error || !created) {
    await db.storage.from(bucket).remove([storagePath]);
    if (error?.code === "23505") return NextResponse.json({ error: "A website setup request is already open. Please refresh and try again." }, { status: 409 });
    console.error("Website request save failed:", error?.message);
    return NextResponse.json({ error: "Unable to submit your website request." }, { status: 500 });
  }

  await db.from("admin_inbox_notifications").insert({
    event_type: "member_website_request_submitted",
    title: "New partner website setup request",
    body: `${profile.email ?? user.email ?? "A partner"} submitted website preferences, WhatsApp details, a partner story and profile media (photograph or short video).`,
    severity: "normal",
    auth_user_id: user.id,
    customer_email: profile.email ?? user.email ?? null,
    related_id: created.id,
    action_href: "/admin/website-requests",
    metadata: { domain_preference: domainPreference, preferred_names: names, custom_domain: customDomain || null, whatsapp },
  });

  const domainMessage = domainPreference === "custom_domain"
    ? " Add the DNS TXT record shown below, then select Verify Domain. After ownership is confirmed, VaultTrades will connect the domain to its centrally managed hosting."
    : " VaultTrades will review the three name choices and confirm the approved address.";
  return NextResponse.json({
    ok: true,
    request: created,
    message: "Your business website setup request has been submitted." + domainMessage,
    verification: domainPreference === "custom_domain" ? {
      recordType: "TXT",
      recordName: "_vaulttrades-verify",
      recordHost: "_vaulttrades-verify." + customDomain,
      recordValue: verificationToken,
    } : null,
  }, { status: 201 });
}
