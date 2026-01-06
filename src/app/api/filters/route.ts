import { NextResponse } from "next/server";

// In-memory mock store for dev only. Resets on server restart.
let settings: { showFilterPanel?: boolean } = { showFilterPanel: true };

export async function GET() {
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (typeof body.showFilterPanel === "boolean") {
      settings.showFilterPanel = body.showFilterPanel;
    }
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Failed to update filter settings", error);
    return NextResponse.json({ message: "Unable to persist settings" }, { status: 500 });
  }
}
