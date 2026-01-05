"use client";

import { recentOrders } from "@/lib/data/products";
import { Address, Order } from "@/lib/types";
import { FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import { useAuth } from "@/context/auth-context";

const starterAddresses: Address[] = [
  {
    id: "home",
    label: "Home",
    recipient: "Anita Sharma",
    line1: "202 Saraswati Apartments",
    line2: "Tagore Town",
    city: "Prayagraj",
    state: "UP",
    pinCode: "211002",
    phone: "9876543210",
  },
  {
    id: "office",
    label: "Office",
    recipient: "Anita Sharma",
    line1: "Dhoomanganj Circle",
    city: "Prayagraj",
    state: "UP",
    pinCode: "211011",
    phone: "9876543210",
  },
];

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 9);
};

export function ProfilePanel() {
  const [addresses, setAddresses] = useState(starterAddresses);
  const [form, setForm] = useState<Address>({
    id: "",
    label: "",
    recipient: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pinCode: "",
    phone: "",
  });
  const { user, accessToken } = useAuth();
  const [orders, setOrders] = useState<Order[]>(recentOrders);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [isSyncing, startTransition] = useTransition();

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const controller = new AbortController();
    startTransition(() => {
      fetch("/api/orders/history", {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error("Unable to fetch orders");
          }
          const payload = (await response.json()) as { orders: Order[] };
          setOrders(payload.orders);
          setOrdersError(null);
        })
        .catch((error) => {
          if (error.name === "AbortError") return;
          setOrdersError("Falling back to sample order history.");
          setOrders(recentOrders);
        });
    });

    return () => controller.abort();
  }, [accessToken, startTransition]);

  const ordersToRender = useMemo(() => (user ? orders : recentOrders), [user, orders]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.label || !form.pinCode) return;
    setAddresses((prev) => [...prev, { ...form, id: createId() }]);
    setForm({ id: "", label: "", recipient: "", line1: "", line2: "", city: "", state: "", pinCode: "", phone: "" });
  };

  return (
    <section className="mt-16 grid gap-6 rounded-[36px] border border-[#ffe0a3] bg-white/90 p-4 shadow-inner lg:grid-cols-2">
      <div className="rounded-[28px] border border-[#ffe0a3] bg-[#fffaf3] p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Saved addresses</p>
        <h3 className="font-serif text-2xl text-[#2d1608]">Manage multiple delivery points</h3>
        <div className="mt-4 space-y-3 text-base text-[#5f4127]">
          {addresses.map((address) => (
            <div key={address.id} className="rounded-2xl border border-[#f2d6a2] bg-[#fff9ef] p-4">
              <p className="font-semibold text-[#2d1608]">{address.label}</p>
              <p>{address.recipient}</p>
              <p>
                {address.line1}, {address.line2 && `${address.line2}, `}
                {address.city} ({address.pinCode})
              </p>
              <p>{address.state}</p>
              <p className="text-xs text-[#a6784b]">Phone: {address.phone}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[28px] border border-[#ffe0a3] bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Add new address</p>
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          {[
            { name: "label", placeholder: "Label (Home, Parents)", required: true },
            { name: "recipient", placeholder: "Recipient", required: true },
            { name: "line1", placeholder: "Address line", required: true },
            { name: "city", placeholder: "City", required: true },
            { name: "state", placeholder: "State", required: true },
            { name: "pinCode", placeholder: "Pin code", required: true },
            { name: "phone", placeholder: "Phone", required: true },
          ].map((field) => (
            <input
              key={field.name}
              required={field.required}
              value={(form as Record<string, string>)[field.name] ?? ""}
              onChange={(event) => setForm((prev) => ({ ...prev, [field.name]: event.target.value }))}
              placeholder={field.placeholder}
              className="w-full rounded-2xl border border-[#f2d6a2] bg-[#fff9ef] p-3 text-base"
            />
          ))}
          <button className="w-full rounded-full bg-[#8a3600] py-3 text-base font-semibold text-white" type="submit">
            Save address
          </button>
        </form>
      </div>
      <div className="rounded-[32px] border border-[#ffe0a3] bg-white p-6 lg:col-span-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Order history</p>
            <h3 className="font-serif text-2xl text-[#2d1608]">{user ? "Your latest deliveries" : "Recent community orders"}</h3>
          </div>
          {!user && (
            <button
              onClick={() => (window.location.hash = "#auth")}
              className="rounded-full border border-[#8a3600] px-5 py-2 text-sm font-semibold text-[#8a3600]"
            >
              Sign in to view yours
            </button>
          )}
        </div>
        {ordersError && <p className="mt-2 text-xs text-red-600">{ordersError}</p>}
        <div className="mt-4 hidden overflow-x-auto text-sm md:block">
          <table className="min-w-full">
            <thead>
              <tr className="text-xs uppercase tracking-[0.2em] text-[#c25400]">
                <th className="py-2 text-left">Order</th>
                <th className="py-2 text-left">Date</th>
                <th className="py-2 text-left">Status</th>
                <th className="py-2 text-left">Amount</th>
              </tr>
            </thead>
            <tbody>
              {isSyncing && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-xs text-[#7a6c5f]">
                    Syncing from Supabase...
                  </td>
                </tr>
              )}
              {!isSyncing && ordersToRender.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-xs text-[#7a6c5f]">
                    No orders yet. Start with Sudha Atta!
                  </td>
                </tr>
              )}
              {ordersToRender.map((order) => (
                <tr key={order.id} className="border-t border-[#ffe0a3]">
                  <td className="py-3 font-semibold text-[#2d1608]">{order.id}</td>
                  <td className="py-3">{order.date}</td>
                  <td className="py-3 capitalize">{order.status}</td>
                  <td className="py-3">₹{order.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 space-y-3 text-base text-[#5f4127] md:hidden">
          {isSyncing && <p className="text-xs text-[#7a6c5f]">Syncing from Supabase...</p>}
          {!isSyncing && ordersToRender.length === 0 && <p className="text-xs text-[#7a6c5f]">No orders yet.</p>}
          {ordersToRender.map((order) => (
            <article key={`${order.id}-mobile`} className="rounded-2xl border border-[#ffe0a3] bg-[#fffdf7] p-4">
              <div className="flex items-center justify-between">
                <p className="font-serif text-xl text-[#2d1608]">{order.id}</p>
                <span className="text-xs uppercase tracking-wide text-[#c25400]">₹{order.amount}</span>
              </div>
              <p className="mt-1 text-sm text-[#7a5a36]">{order.date}</p>
              <p className="mt-2 text-sm font-semibold capitalize text-[#8a3600]">{order.status}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
