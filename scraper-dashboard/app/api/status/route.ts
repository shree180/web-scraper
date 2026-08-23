import { NextResponse } from "next/server";
import { fetchDataset } from "@/lib/brightdata";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id || !/^j_/.test(id)) {
    return NextResponse.json(
      { error: "A collection id (j_...) is required" },
      { status: 400 },
    );
  }

  try {
    const status = await fetchDataset(id);
    return NextResponse.json(status);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
