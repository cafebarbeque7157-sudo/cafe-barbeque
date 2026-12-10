export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return new Response("Logo unavailable", { status: 404 });
  const requestedSize = new URL(request.url).searchParams.get("size");
  const size = requestedSize === "192" ? 192 : 512;

  try {
    const settingsResponse = await fetch(
      `${base}/rest/v1/site_settings?id=eq.1&select=logo_path`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" }
    );
    if (!settingsResponse.ok) return new Response("Logo unavailable", { status: 404 });
    const settings = await settingsResponse.json();
    const logoPath = settings?.[0]?.logo_path;
    if (!logoPath || typeof logoPath !== "string") return new Response("Logo unavailable", { status: 404 });

    const encodedPath = logoPath.split("/").map(encodeURIComponent).join("/");
    const imageUrl = `${base}/storage/v1/render/image/public/cafe-assets/${encodedPath}?width=${size}&height=${size}&resize=contain&format=png`;
    const logoResponse = await fetch(imageUrl, { cache: "no-store" });
    if (!logoResponse.ok) return new Response("Logo image transformation unavailable", { status: 502 });
    return new Response(await logoResponse.arrayBuffer(), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Logo unavailable", { status: 404 });
  }
}
