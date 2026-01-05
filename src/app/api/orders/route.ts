import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/services/supabaseServer";
import { getProductById, getProductVariant, simulateStockReservation, validatePinCode } from "@/lib/services/storefrontService";
import type { CartItem, Order, Product } from "@/lib/types";

type OrderStatusFromDb = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

type SupabaseOrderRow = {
  id: string;
  total_amount: number;
  status: OrderStatusFromDb;
  payment_provider: string | null;
  payment_transaction_id: string | null;
  created_at: string | null;
  tracking_number: string | null;
  users?: { full_name?: string | null } | null;
};

type EnrichedCartItem = CartItem & {
  price: number;
  product: Product;
};

const checkoutSchema = z.object({
  customerName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10).max(20),
  pinCode: z.string().regex(/^[0-9]{6}$/),
  addressSummary: z.string().min(5),
  addressLabel: z.string().min(3),
  paymentMode: z.enum(["upi", "card", "netbanking"]),
  subtotal: z.number().positive(),
  notes: z.string().max(500).optional(),
  razorpayOrderId: z.string().min(4),
  paymentReference: z.string().min(4),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id,total_amount,status,payment_provider,payment_transaction_id,created_at,tracking_number,shipping_address, users:users!orders_user_id_fkey(full_name)",
      )
      .order("created_at", { ascending: false })
      .limit(40);

    if (error) {
      throw error;
    }

    const typedData = (data ?? []) as SupabaseOrderRow[];

    const orders: Order[] = typedData.map((entry) => ({
      id: entry.id,
      userName: entry.users?.full_name ?? "Customer",
      date: entry.created_at ?? new Date().toISOString(),
      amount: Number(entry.total_amount ?? 0),
      status: entry.status ?? "pending",
      paymentStatus: entry.payment_transaction_id ? "paid" : "cod",
      courierTrackingId: entry.tracking_number ?? undefined,
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Failed to load orders from Supabase", error);
    return NextResponse.json({ message: "Unable to load orders." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = checkoutSchema.parse(body);

    if (!validatePinCode(payload.pinCode)) {
      return NextResponse.json({ message: "Pin code is not serviceable." }, { status: 400 });
    }

    const slimItems: CartItem[] = payload.items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    }));

    if (!simulateStockReservation(slimItems)) {
      return NextResponse.json({ message: "One or more variants just went out of stock." }, { status: 409 });
    }

    const enrichedItems: EnrichedCartItem[] = slimItems.map((item) => {
      const variant = getProductVariant(item.productId, item.variantId);
      if (!variant) {
        throw new Error("Variant not found in catalog");
      }
      const product = getProductById(item.productId);
      if (!product) {
        throw new Error("Product not found in catalog");
      }
      return {
        ...item,
        price: variant.price,
        product,
      };
    });

    const verifiedSubtotal = enrichedItems.reduce((total, line) => total + line.price * line.quantity, 0);
    if (Math.abs(verifiedSubtotal - payload.subtotal) > 1) {
      return NextResponse.json({ message: "Cart total changed. Please refresh." }, { status: 409 });
    }

    const supabase = getSupabaseAdminClient();

    const { data: existingUser, error: lookupError } = await supabase
      .from("users")
      .select("id")
      .eq("email", payload.email)
      .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    let userId = existingUser?.id;

    if (!userId) {
      const { data: insertedUser, error: userInsertError } = await supabase
        .from("users")
        .insert({
          full_name: payload.customerName,
          email: payload.email,
          phone_number: payload.phone,
          password_hash: randomBytes(32).toString("hex"),
          role: "customer",
        })
        .select("id")
        .single();

      if (userInsertError) {
        throw userInsertError;
      }

      userId = insertedUser.id;
    } else {
      await supabase
        .from("users")
        .update({ full_name: payload.customerName, phone_number: payload.phone })
        .eq("id", userId);
    }

    const shippingAddress = {
      label: payload.addressLabel,
      summary: payload.addressSummary,
      pinCode: payload.pinCode,
      phone: payload.phone,
      notes: payload.notes ?? "",
    };

    const { data: orderRecord, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        total_amount: verifiedSubtotal,
        status: "paid",
        payment_provider: "razorpay",
        payment_transaction_id: payload.paymentReference,
        shipping_address: shippingAddress,
        tracking_number: null,
      })
      .select("id, status, created_at")
      .single();

    if (orderError) {
      throw orderError;
    }

    const productIdMap = await ensureSupabaseProductMap(enrichedItems, supabase);

    const orderItemsPayload = enrichedItems.map((item) => ({
      order_id: orderRecord.id,
      product_id: productIdMap[item.productId] ?? null,
      quantity: item.quantity,
      price_at_purchase: item.price,
    }));

    const { error: orderItemsError } = await supabase.from("order_items").insert(orderItemsPayload);

    if (orderItemsError) {
      throw orderItemsError;
    }

    return NextResponse.json({
      order: {
        id: orderRecord.id,
        status: orderRecord.status,
        createdAt: orderRecord.created_at,
      },
    });
  } catch (error) {
    console.error("Failed to persist order", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Unable to save order.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

async function ensureSupabaseProductMap(
  items: EnrichedCartItem[],
  supabase: SupabaseClient,
): Promise<Record<string, string>> {
  const uniqueProducts = new Map<string, Product>();
  for (const item of items) {
    if (!uniqueProducts.has(item.productId)) {
      uniqueProducts.set(item.productId, item.product);
    }
  }

  if (uniqueProducts.size === 0) {
    return {};
  }

  const productEntries = Array.from(uniqueProducts.entries()).map(([productId, product]) => {
    const primaryVariant = product.variants[0];
    return {
      productId,
      product,
      insertPayload: {
        name: product.name,
        description: product.longDescription || product.shortDescription,
        category: product.category,
        image_url: product.images[0] ?? null,
        price: Number(primaryVariant?.price ?? 0),
        stock_quantity: primaryVariant ? 100 : 0,
        is_active: true,
      },
    };
  });

  const uniqueNames = Array.from(new Set(productEntries.map((entry) => entry.product.name)));
  const nameToId = new Map<string, string>();

  if (uniqueNames.length > 0) {
    const { data: existingProducts, error } = await supabase
      .from("products")
      .select("id,name")
      .in("name", uniqueNames);

    if (error) {
      throw error;
    }

    (existingProducts ?? []).forEach((row) => {
      nameToId.set(row.name, row.id);
    });
  }

  const slugToId: Record<string, string> = {};

  for (const entry of productEntries) {
    const existingId = nameToId.get(entry.product.name);
    if (existingId) {
      slugToId[entry.productId] = existingId;
      continue;
    }

    const { data: insertedProduct, error: insertError } = await supabase
      .from("products")
      .insert(entry.insertPayload)
      .select("id")
      .single();

    if (insertError) {
      throw insertError;
    }

    slugToId[entry.productId] = insertedProduct.id;
  }

  return slugToId;
}
