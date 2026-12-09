import { NextResponse } from "next/server";
export async function GET() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return new NextResponse(null, { status: 404 });
  return NextResponse.redirect(`${base}/storage/v1/object/public/cafe-assets/public/brand-logo.png`);
}