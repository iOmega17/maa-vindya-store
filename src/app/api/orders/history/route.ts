import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/services/supabaseServer";
import type { Order } from "@/lib/types";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ message: "Missing access token" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");
  const supabase = getSupabaseAdminClient();

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user?.email) {
      throw authError ?? new Error("Unable to resolve Supabase user");
    }

    const { data: customer, error: lookupError } = await supabase
      .from("users")
      .select("id, full_name")
      .eq("email", user.email)
      .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    if (!customer) {
      return NextResponse.json({ orders: [] });
    }

    const { data: rows, error: ordersError } = await supabase
      .from("orders")
      .select("id,total_amount,status,payment_transaction_id,created_at,tracking_number")
      .eq("user_id", customer.id)
      .order("created_at", { ascending: false })
      .limit(25);

    if (ordersError) {
      throw ordersError;
    }

    const orders: Order[] = (rows ?? []).map((row) => ({
      id: row.id,
      userName: customer.full_name ?? user.email!,
      date: row.created_at ?? new Date().toISOString(),
      amount: Number(row.total_amount ?? 0),
      status: row.status ?? "pending",
      paymentStatus: row.payment_transaction_id ? "paid" : "cod",
      courierTrackingId: row.tracking_number ?? undefined,
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Failed to load personal orders", error);
    return NextResponse.json({ message: "Unable to fetch order history." }, { status: 500 });
  }
}
