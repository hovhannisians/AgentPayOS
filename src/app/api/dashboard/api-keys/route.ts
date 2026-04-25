import { createHash, randomBytes } from "crypto";
import { getMissingSupabaseBrowserEnv } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CreateKeyRequest = {
  name?: string;
};

function hashApiKey(apiKey: string) {
  return createHash("sha256").update(apiKey).digest("hex");
}

async function getUser() {
  const missingEnv = getMissingSupabaseBrowserEnv();

  if (missingEnv.length > 0) {
    return { error: Response.json({ error: "missing_supabase_env", missing: missingEnv }, { status: 500 }) };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: Response.json({ error: "unauthorized" }, { status: 401 }) };
  }

  return { user };
}

export async function GET() {
  const result = await getUser();
  if (result.error) return result.error;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("api_keys")
    .select("id, name, prefix, last_used_at, created_at, revoked_at")
    .eq("user_id", result.user.id)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ apiKeys: data ?? [] });
}

export async function POST(request: Request) {
  const result = await getUser();
  if (result.error) return result.error;

  const admin = createSupabaseAdminClient();

  if (!admin) {
    return Response.json(
      {
        error: "missing_service_role",
        message: "Set SUPABASE_SERVICE_ROLE_KEY to create and store API keys.",
      },
      { status: 501 },
    );
  }

  let body: CreateKeyRequest = {};

  try {
    body = (await request.json()) as CreateKeyRequest;
  } catch {
    body = {};
  }

  const name = body.name?.trim() || "Default API key";
  const apiKey = `ap_${randomBytes(24).toString("hex")}`;
  const prefix = `${apiKey.slice(0, 10)}...`;
  const keyHash = hashApiKey(apiKey);

  const { data, error } = await admin
    .from("api_keys")
    .insert({
      user_id: result.user.id,
      name,
      key_hash: keyHash,
      prefix,
    })
    .select("id, name, prefix, created_at")
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ apiKey, record: data });
}

export async function DELETE(request: Request) {
  const result = await getUser();
  if (result.error) return result.error;

  const admin = createSupabaseAdminClient();

  if (!admin) {
    return Response.json(
      {
        error: "missing_service_role",
        message: "Set SUPABASE_SERVICE_ROLE_KEY to revoke API keys.",
      },
      { status: 501 },
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "missing_id" }, { status: 400 });
  }

  const { error } = await admin
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", result.user.id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true });
}
