import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdminClient } from "@/lib/services/supabaseServer";

const updateSchema = z.object({
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]).optional(),
  trackingNumber: z.string().min(3).max(100).optional(),
});

export async function PATCH(request: NextRequest, context: { params?: { orderId: string } | Promise<{ orderId: string }> }) {
  try {
    const body = await request.json().catch(() => ({}));
    const payload = updateSchema.parse(body);

    if (!payload.status && !payload.trackingNumber) {
      return NextResponse.json({ message: "No updates provided." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (payload.status) {
      updates.status = payload.status;
    }
    if (payload.trackingNumber) {
      updates.tracking_number = payload.trackingNumber;
    }

    const supabase = getSupabaseAdminClient();
    const resolvedParams = typeof context.params === "object" && "then" in context.params ? await context.params : context.params;
    const orderId = resolvedParams?.orderId;
    if (!orderId) {
      return NextResponse.json({ message: "Missing order id" }, { status: 400 });
    }

    const { error } = await supabase.from("orders").update(updates).eq("id", orderId);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Failed to update order`, error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
    }
    return NextResponse.json({ message: "Unable to update order." }, { status: 500 });
  }
}
