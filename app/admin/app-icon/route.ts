export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return new Response("Logo unavailable", { status: 404 });

  try {
    const settingsResponse = await fetch(
      `${base}/rest/v1/site_settings?id=eq.1&select=logo_path`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" }
    );
    if (!settingsResponse.ok) return new Response("Logo unavailable", { status: 404 });
    const settings = await settingsResponse.json();
    const logoPath = settings?.[0]?.logo_path;
    if (!logoPath || typeof logoPath !== "string") return new Response("Logo unavailable", { status: 404 });

    const logoResponse = await fetch(
      `${base}/storage/v1/object/public/cafe-assets/${logoPath.split("/").map(encodeURIComponent).join("/")}`,
      { cache: "no-store" }
    );
    if (!logoResponse.ok) return new Response("Logo unavailable", { status: 404 });
    const contentType = logoResponse.headers.get("content-type") || "image/png";
    return new Response(await logoResponse.arrayBuffer(), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Logo unavailable", { status: 404 });
  }
}
