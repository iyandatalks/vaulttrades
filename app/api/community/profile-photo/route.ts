import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "partner-website-media";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  try {
    const auth = await createClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before uploading a profile photo." }, { status: 401 });

    const form = await request.formData();
    const photo = form.get("photo");
    if (!(photo instanceof File)) return NextResponse.json({ error: "Choose a profile photo first." }, { status: 400 });
    const extension = TYPES[photo.type];
    if (!extension || photo.size < 1 || photo.size > MAX_BYTES) {
      return NextResponse.json({ error: "Use a JPG, PNG or WebP image up to 5 MB." }, { status: 400 });
    }

    const path = `community-avatars/${user.id}/${crypto.randomUUID()}.${extension}`;
    const admin = createAdminClient();
    const { error: uploadError } = await admin.storage.from(BUCKET).upload(path, photo, {
      contentType: photo.type,
      cacheControl: "31536000",
      upsert: false,
    });
    if (uploadError) {
      console.error("Community profile photo upload failed", uploadError);
      return NextResponse.json({ error: "Your profile photo could not be uploaded. Please try again." }, { status: 500 });
    }

    const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ ok: true, avatarUrl: data.publicUrl });
  } catch (error) {
    console.error("Community profile photo error", error);
    return NextResponse.json({ error: "Unable to upload your profile photo." }, { status: 500 });
  }
}
