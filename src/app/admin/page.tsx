"use client";

import { lowStockAlerts, products, recentOrders, salesMetrics } from "@/lib/data/products";
import { LowStockAlert, Order, OrderStatus, Product } from "@/lib/types";
import { useEffect, useMemo, useState } from "react";

const statusFilters: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

export default function AdminPage() {
  const [inventory, setInventory] = useState<Product[]>(products);
  const [orders, setOrders] = useState<Order[]>(recentOrders);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [draftProduct, setDraftProduct] = useState({
    name: "",
    category: "atta" as Product["category"],
    price: "",
  });
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productSaveMessage, setProductSaveMessage] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((order) => order.status === filter);
  }, [orders, filter]);

  const fileToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

  const handleInventorySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draftProduct.name || !draftProduct.price) return;

    if (!imageFile) {
      setProductSaveMessage("Please upload at least one product image.");
      return;
    }

    const formData = new FormData();
    formData.append("name", draftProduct.name);
    formData.append("category", draftProduct.category);
    formData.append("price", draftProduct.price);
    formData.append("image", imageFile);

    const fallbackPreview = imagePreview;
    setIsSavingProduct(true);
    setProductSaveMessage(null);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });

      const result = (await response.json()) as {
        product?: { id: string; name: string; category: Product["category"]; price: number; imageDataUrl?: string };
        message?: string;
      };

      if (!response.ok || !result.product) {
        throw new Error(result.message ?? "Unable to save product.");
      }

      const product = result.product;
      const storedImage = product.imageDataUrl ?? fallbackPreview ?? undefined;

      setInventory((prev) => [
        ...prev,
        {
          id: product.id,
          name: product.name,
          category: product.category,
          shortDescription: "Admin added item",
          longDescription: "Editable inside ERP",
          heroCopy: "",
          badges: [],
          featured: false,
          images: storedImage ? [storedImage] : [],
          nutritionalFacts: [],
          variants: [
            {
              id: `${product.id}-std`,
              label: "Standard Pack",
              weight: 1,
              unit: "kg",
              price: Number(product.price),
              stockStatus: "in-stock",
            },
          ],
          storageTips: "",
        },
      ]);

      setDraftProduct({ name: "", category: "atta", price: "" });
      setImageFile(null);
      setImagePreview(null);
      setProductSaveMessage("Product saved to Supabase.");
    } catch (error) {
      console.error("Product save failed", error);
      setProductSaveMessage(error instanceof Error ? error.message : "Unable to save product.");
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const file = files[0];
      const preview = await fileToDataUrl(file);
      setImageFile(file);
      setImagePreview(preview);
    } catch (error) {
      console.error("Failed to read image", error);
      setProductSaveMessage("Unable to read the selected image.");
    }
  };

  const persistOrderUpdate = async (orderId: string, payload: Record<string, unknown>) => {
    if (orderId.startsWith("ORD-")) return;
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Unable to sync order change");
      }
      setOrdersError(null);
    } catch (error) {
      console.error("Order sync failed", error);
      setOrdersError("Supabase sync failed. Showing cached state.");
    }
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
    void persistOrderUpdate(orderId, { status });
  };

  const updateTrackingId = (orderId: string, trackingId: string) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, courierTrackingId: trackingId } : order)));
    if (!trackingId) return;
    void persistOrderUpdate(orderId, { trackingNumber: trackingId });
  };

  const handleInvoice = (order: Order) => {
    window.print();
    alert(`Packing slip for ${order.id} queued for printer.`);
  };

  useEffect(() => {
    const controller = new AbortController();
    const loadOrders = async () => {
      setIsLoadingOrders(true);
      try {
        const response = await fetch("/api/orders", { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }
        const payload = (await response.json()) as { orders?: Order[] };
        if (payload.orders && payload.orders.length > 0) {
          setOrders(payload.orders);
        }
        setOrdersError(null);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.warn("Falling back to seed orders", error);
          setOrdersError("Live orders unavailable. Showing seed data.");
        }
      } finally {
        setIsLoadingOrders(false);
      }
    };

    loadOrders();
    return () => controller.abort();
  }, []);

  return (
    <main className="bg-[#fff9ef] px-4 py-6 text-[#2d1608]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="rounded-[32px] bg-gradient-to-r from-[#2f1b0e] to-[#5e3311] p-6 text-[#ffe9c5]">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ffdb58]">Admin panel</p>
          <h1 className="font-serif text-3xl">Instant revenue, inventory & order control</h1>
          <p className="mt-2 text-sm text-[#fcdcb1]">
            OTP and 2FA enforced logins. Upcoming Razorpay settlements are reconciled hourly via Supabase functions.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          {salesMetrics.map((metric) => (
            <div key={metric.label} className="rounded-3xl border border-[#f2d6a2] bg-white p-4">
              <p className="text-xs uppercase text-[#c25400]">{metric.label}</p>
              <p className="font-serif text-2xl">{metric.value}</p>
              {metric.sublabel && <p className="text-xs text-[#7a5a36]">{metric.sublabel}</p>}
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[32px] border border-[#ffe0a3] bg-white p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Inventory management</h2>
              <p className="text-xs text-[#c25400]">Stock auto-deducts on every successful checkout</p>
            </div>
            <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={handleInventorySubmit}>
              <input
                name="name"
                placeholder="Product name"
                className="rounded-2xl border border-[#f2d6a2] bg-[#fff9ef] p-3 text-sm"
                value={draftProduct.name}
                onChange={(event) => setDraftProduct((prev) => ({ ...prev, name: event.target.value }))}
                required
              />
              <select
                name="category"
                className="rounded-2xl border border-[#f2d6a2] bg-[#fff9ef] p-3 text-sm"
                value={draftProduct.category}
                onChange={(event) =>
                  setDraftProduct((prev) => ({ ...prev, category: event.target.value as Product["category"] }))
                }
              >
                <option value="atta">Atta</option>
                <option value="oil">Oil</option>
                <option value="masala">Masala</option>
              </select>
              <input
                name="price"
                type="number"
                placeholder="Price"
                className="rounded-2xl border border-[#f2d6a2] bg-[#fff9ef] p-3 text-sm"
                value={draftProduct.price}
                onChange={(event) => setDraftProduct((prev) => ({ ...prev, price: event.target.value }))}
                required
              />
              <label className="text-xs text-[#7a5a36]">
                Upload pack shots
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => void handleImageUpload(event.target.files)}
                  className="mt-1 w-full rounded-2xl border border-dashed border-[#f2d6a2] bg-white p-2 text-xs"
                />
              </label>
              {imagePreview && (
                <div className="flex items-center gap-3 rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-3 sm:col-span-2">
                  <img src={imagePreview} alt="Product preview" className="h-16 w-16 rounded-xl object-cover" />
                  <p className="text-xs text-[#7a5a36]">Preview stored before upload</p>
                </div>
              )}
              <button
                type="submit"
                disabled={isSavingProduct}
                className={`rounded-full px-6 py-3 text-sm font-semibold text-white sm:col-span-2 ${isSavingProduct ? "bg-[#c7a488]" : "bg-[#8a3600]"}`}
              >
                {isSavingProduct ? "Saving..." : "Add / Update product"}
              </button>
              {productSaveMessage && (
                <p className={`text-xs sm:col-span-2 ${productSaveMessage.includes("saved") ? "text-green-600" : "text-red-600"}`}>
                  {productSaveMessage}
                </p>
              )}
            </form>
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#c25400]">Live catalog snapshot</p>
              <div className="mt-3 max-h-48 overflow-y-auto rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-4 text-sm">
                {inventory.slice(-5).map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-[#f7e3c6] py-2 last:border-0">
                    <div>
                      <p className="font-semibold text-[#2d1608]">{item.name}</p>
                      <p className="text-xs text-[#7a5a36]">{item.category.toUpperCase()} • {item.variants.length} variants</p>
                    </div>
                    <p className="text-xs text-[#7a5a36]">₹{item.variants[0]?.price ?? 0}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-[32px] border border-[#ffe0a3] bg-white p-6">
            <h3 className="font-serif text-2xl">Critical stock alerts</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#5f4127]">
              {lowStockAlerts.map((alert: LowStockAlert) => (
                <li key={alert.productName} className="rounded-2xl border border-[#ffe0a3] bg-[#fff9ef] p-3">
                  <p className="font-semibold text-[#2d1608]">{alert.productName}</p>
                  <p>{alert.variantLabel}</p>
                  <p className="text-xs text-[#c25400]">Only {alert.unitsLeft} units left</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-[32px] border border-[#ffe0a3] bg-white p-6" id="orders">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-serif text-2xl">Orders & fulfillment</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                onClick={() => setFilter("all")}
                className={`rounded-full px-3 py-1 ${filter === "all" ? "bg-[#8a3600] text-white" : "bg-[#f7d9b0]"}`}
              >
                All
              </button>
              {statusFilters.map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`rounded-full px-3 py-1 capitalize ${filter === status ? "bg-[#8a3600] text-white" : "bg-[#f7d9b0]"}`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          {ordersError && <p className="mt-2 text-xs text-red-600">{ordersError}</p>}
          <div className="mt-4 overflow-x-auto text-sm">
            <table className="min-w-full">
              <thead>
                <tr className="text-xs uppercase tracking-[0.2em] text-[#c25400]">
                  <th className="py-2 text-left">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Payment</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingOrders && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-[#7a5a36]">
                      Fetching latest orders...
                    </td>
                  </tr>
                )}
                {!isLoadingOrders && filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-[#7a5a36]">
                      No orders match this filter.
                    </td>
                  </tr>
                )}
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-t border-[#ffe0a3]">
                    <td className="py-3 font-semibold">{order.id}</td>
                    <td className="py-3">{order.userName}</td>
                    <td className="py-3 capitalize">
                      <select
                        value={order.status}
                        onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)}
                        className="rounded-full border border-[#f2d6a2] bg-[#fff9ef] px-3 py-1 text-xs"
                      >
                        {statusFilters.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-center capitalize">{order.paymentStatus}</td>
                    <td className="py-3">
                      <div className="flex flex-col gap-2">
                        <input
                          placeholder="Tracking ID"
                          defaultValue={order.courierTrackingId ?? ""}
                          onBlur={(event) => updateTrackingId(order.id, event.target.value)}
                          className="rounded-2xl border border-[#f2d6a2] px-3 py-1 text-xs"
                        />
                        <div className="flex gap-2">
                          <button className="rounded-full border border-[#8a3600] px-3 py-1 text-xs" onClick={() => handleInvoice(order)}>
                            Print Invoice
                          </button>
                          <button className="rounded-full bg-[#8a3600] px-3 py-1 text-xs text-white" onClick={() => alert("WhatsApp notification pushed!")}>
                            Notify
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[32px] border border-[#ffe0a3] bg-white p-6">
            <h3 className="font-serif text-2xl">Two-factor security</h3>
            <p className="mt-2 text-sm text-[#5f4127]">Admin logins require OTP plus authenticator app. Emergency scratch codes stored in vault.</p>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#fff9ef] p-4">
              <div>
                <p className="font-semibold">2FA status</p>
                <p className="text-xs text-[#7a5a36]">{twoFactorEnabled ? "Active" : "Disabled"}</p>
              </div>
              <button
                onClick={() => setTwoFactorEnabled((prev) => !prev)}
                className={`rounded-full px-5 py-2 text-sm font-semibold ${twoFactorEnabled ? "bg-[#8a3600] text-white" : "bg-[#f2d6a2]"}`}
              >
                {twoFactorEnabled ? "Disable" : "Enable"}
              </button>
            </div>
          </div>
          <div className="rounded-[32px] border border-[#ffe0a3] bg-white p-6">
            <h3 className="font-serif text-2xl">Sales analytics snapshot</h3>
            <p className="mt-2 text-sm text-[#5f4127]">Track SKU contribution, payment split, and low-stock warnings at a glance.</p>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-2xl bg-[#fff3dd] p-4">
                <p className="text-xs uppercase text-[#c25400]">UPI share</p>
                <p className="font-serif text-2xl">68%</p>
              </div>
              <div className="rounded-2xl bg-[#fff3dd] p-4">
                <p className="text-xs uppercase text-[#c25400]">Card share</p>
                <p className="font-serif text-2xl">21%</p>
              </div>
              <div className="rounded-2xl bg-[#fff3dd] p-4">
                <p className="text-xs uppercase text-[#c25400]">Netbanking</p>
                <p className="font-serif text-2xl">11%</p>
              </div>
              <div className="rounded-2xl bg-[#fff3dd] p-4">
                <p className="text-xs uppercase text-[#c25400]">Repeat rate</p>
                <p className="font-serif text-2xl">74%</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
