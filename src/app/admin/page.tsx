"use client";

import { lowStockAlerts, products, recentOrders, salesMetrics } from "@/lib/data/products";
import { LowStockAlert, Order, OrderStatus, Product } from "@/lib/types";
import { useMemo, useState } from "react";

const statusFilters: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];

const generateId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 10);
};

export default function AdminPage() {
  const [inventory, setInventory] = useState<Product[]>(products);
  const [orders, setOrders] = useState<Order[]>(recentOrders);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [productImages, setProductImages] = useState<Record<string, string[]>>({});
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [draftProduct, setDraftProduct] = useState({
    name: "",
    category: "atta" as Product["category"],
    price: "",
  });

  const filteredOrders = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((order) => order.status === filter);
  }, [orders, filter]);

  const handleInventorySubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draftProduct.name || !draftProduct.price) return;
    const price = Number(draftProduct.price);
    setInventory((prev) => [
      ...prev,
      {
        id: generateId(),
        name: draftProduct.name,
        category: draftProduct.category,
        shortDescription: "Admin added item",
        longDescription: "Editable inside ERP",
        heroCopy: "",
        badges: [],
        featured: false,
        images: productImages[draftProduct.name] ?? [],
        nutritionalFacts: [],
        variants: [
          {
            id: `${draftProduct.name}-std`,
            label: "Standard Pack",
            weight: 1,
            unit: "kg",
            price,
            stockStatus: "in-stock",
          },
        ],
        storageTips: "",
      },
    ]);
    setDraftProduct({ name: "", category: "atta", price: "" });
  };

  const handleImageUpload = (productName: string, files: FileList | null) => {
    if (!files) return;
    const previews = Array.from(files).map((file) => URL.createObjectURL(file));
    setProductImages((prev) => ({ ...prev, [productName]: previews }));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
  };

  const updateTrackingId = (orderId: string, trackingId: string) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, courierTrackingId: trackingId } : order)));
  };

  const handleInvoice = (order: Order) => {
    window.print();
    alert(`Packing slip for ${order.id} queued for printer.`);
  };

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
                  multiple
                  onChange={(event) => handleImageUpload(draftProduct.name || "New product", event.target.files)}
                  className="mt-1 w-full rounded-2xl border border-dashed border-[#f2d6a2] bg-white p-2 text-xs"
                />
              </label>
              <button type="submit" className="rounded-full bg-[#8a3600] px-6 py-3 text-sm font-semibold text-white sm:col-span-2">
                Add / Update product
              </button>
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
