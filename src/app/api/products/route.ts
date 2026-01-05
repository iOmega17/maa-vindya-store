import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdminClient } from "@/lib/services/supabaseServer";

const productFormSchema = z.object({
  name: z.string().min(2),
  category: z.enum(["atta", "oil", "masala"]),
  price: z.coerce.number().positive(),
  description: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image");

    if (!(imageFile instanceof File) || imageFile.size === 0) {
      return NextResponse.json({ message: "Product image is required." }, { status: 400 });
    }

    const payload = productFormSchema.parse({
      name: formData.get("name"),
      category: formData.get("category"),
      price: formData.get("price"),
      description: formData.get("description") ?? undefined,
    });

    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const mimeType = imageFile.type || "application/octet-stream";
    const supabase = getSupabaseAdminClient();

    const { data, error } = await supabase
      .from("products")
      .insert({
        name: payload.name,
        description: payload.description ?? "Admin added item",
        category: payload.category,
        price: payload.price,
        stock_quantity: 100,
        is_active: true,
        image_url: null,
        image_blob: buffer,
        image_mime: mimeType,
      })
      .select("id,name,category,price")
      .single();

    if (error) {
      throw error;
    }

    const imageDataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;

    return NextResponse.json({
      product: {
        ...data,
        imageDataUrl,
      },
    });
  } catch (error) {
    console.error("Failed to save product", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Unable to save product.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
