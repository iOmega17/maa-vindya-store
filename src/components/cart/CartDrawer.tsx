"use client";

import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { simulateRazorpayOrder, simulateStockReservation, validatePinCode } from "@/lib/services/storefrontService";
import { CartItem } from "@/lib/types";
import { CheckCircle, Minus, Plus, Trash2, X } from "lucide-react";
import { Dispatch, FormEvent, SetStateAction, useEffect, useMemo, useState } from "react";

const defaultAddresses = [
  {
    id: "home",
    label: "Home",
    value: "Anita Sharma • 202 Saraswati Apts, Tagore Town, Prayagraj",
    pinCode: "211002",
  },
  {
    id: "parents",
    label: "Parents",
    value: "Parents • 18/4 Civil Lines, Varanasi",
    pinCode: "221001",
  },
];

type Step = "cart" | "checkout" | "confirmation";

type OrderReference = {
  orderId: string;
  paymentReference: string;
  databaseOrderId?: string;
};

export function CartDrawer() {
  const { items, subtotal, totalQuantity, isOpen, toggleDrawer, updateQuantity, removeItem, clearCart } = useCart();
  const { user, accessToken } = useAuth();
  const [step, setStep] = useState<Step>("cart");
  const [pinCode, setPinCode] = useState("211002");
  const [paymentMode, setPaymentMode] = useState<"upi" | "card" | "netbanking">("upi");
  const [addressId, setAddressId] = useState(defaultAddresses[0].id);
  const [customerName, setCustomerName] = useState("Anita Sharma");
  const [email, setEmail] = useState("anita@mvfoods.test");
  const [phone, setPhone] = useState("9876543210");
  const [notes, setNotes] = useState("");
  const [lastOrderNote, setLastOrderNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [orderReference, setOrderReference] = useState<OrderReference | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAddress = useMemo(() => defaultAddresses.find((addr) => addr.id === addressId), [addressId]);

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  const closeDrawer = () => {
    toggleDrawer(false);
    setTimeout(() => {
      setStep("cart");
      setError(null);
    }, 300);
  };

  const handleCheckoutGate = () => {
    if (!user) {
      setError("Please sign in via OTP or Google to continue to checkout.");
      return;
    }

    setError(null);
    const bareItems: CartItem[] = items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    }));
    if (!simulateStockReservation(bareItems)) {
      setError("One of the variants in your cart just went out of stock. Please adjust quantities.");
      return;
    }
    setStep("checkout");
  };

  const handlePayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!user) {
      setError("Please sign in to continue to payment.");
      return;
    }

    setError(null);

    if (!pinCode || !validatePinCode(pinCode)) {
      setError("We currently deliver only to select pin codes across U.P. and Delhi NCR.");
      return;
    }

    if (!selectedAddress) {
      setError("Please pick a delivery address.");
      return;
    }

    if (selectedAddress.pinCode !== pinCode) {
      setError("Pin code mismatch between address and delivery selection.");
      return;
    }

    try {
      setIsSubmitting(true);
      const receipt = simulateRazorpayOrder({
        amount: subtotal,
        customerName,
        pinCode,
        mode: paymentMode,
      });

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          customerName,
          email: user.email ?? email,
          phone,
          pinCode,
          paymentMode,
          subtotal,
          notes,
          addressSummary: selectedAddress.value,
          addressLabel: selectedAddress.label,
          razorpayOrderId: receipt.orderId,
          paymentReference: receipt.paymentReference,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to sync order with Supabase.");
      }

      const payload = (await response.json().catch(() => ({}))) as { order?: { id: string } };

      setOrderReference({
        orderId: receipt.orderId,
        paymentReference: receipt.paymentReference,
        databaseOrderId: payload.order?.id,
      });
      clearCart();
      setLastOrderNote(notes);
      setNotes("");
      setStep("confirmation");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Payment failed. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const proceedToStorefront = () => {
    closeDrawer();
    setOrderReference(null);
  };

  const drawerClasses = `fixed inset-y-0 right-0 z-50 w-full max-w-md transform bg-white shadow-2xl transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`;

  return (
    <>
      <div className={drawerClasses} aria-hidden={!isOpen}>
        <div className="flex items-center justify-between border-b border-[#ffd88a] px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#c15a00]">Your Basket</p>
            <p className="text-lg font-bold text-[#3b1a04]">{totalQuantity} items • ₹{subtotal.toFixed(2)}</p>
          </div>
          <button onClick={closeDrawer} aria-label="Close cart">
            <X className="h-5 w-5 text-[#a74900]" />
          </button>
        </div>
        <div className="h-[calc(100%-140px)] overflow-y-auto px-6 py-4">
          {step === "cart" && (
            <CartReview
              items={items}
              subtotal={subtotal}
              updateQuantity={updateQuantity}
              removeItem={removeItem}
              notes={notes}
              setNotes={setNotes}
            />
          )}
          {step === "checkout" && (
            <CheckoutForm
              subtotal={subtotal}
              addressId={addressId}
              setAddressId={setAddressId}
              pinCode={pinCode}
              setPinCode={setPinCode}
              paymentMode={paymentMode}
              setPaymentMode={setPaymentMode}
              phone={phone}
              setPhone={setPhone}
              email={email}
              setEmail={setEmail}
              customerName={customerName}
              setCustomerName={setCustomerName}
              notes={notes}
              handleSubmit={handlePayment}
              isAuthed={Boolean(user)}
            />
          )}
          {step === "confirmation" && orderReference && (
            <ConfirmationPanel
              reference={orderReference}
              note={lastOrderNote}
              proceedToStorefront={proceedToStorefront}
            />
          )}
          {error && <p className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        </div>
        <div className="border-t border-[#ffd88a] px-6 py-4">
          {step === "cart" && (
            <button
              onClick={handleCheckoutGate}
              disabled={items.length === 0}
              className="w-full rounded-full bg-[#8a3600] py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#d2a17c]"
            >
              Validate Pin Code & Checkout
            </button>
          )}
          {step === "checkout" && (
            <button
              form="checkout-form"
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-[#ff7b37] py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#d2a17c]"
            >
              {isSubmitting ? "Processing payment..." : "Pay Securely with Razorpay"}
            </button>
          )}
          {step === "confirmation" && (
            <button
              onClick={proceedToStorefront}
              className="w-full rounded-full border border-[#8a3600] py-3 text-sm font-semibold text-[#8a3600]"
            >
              Continue Shopping
            </button>
          )}
        </div>
      </div>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/30" onClick={closeDrawer} />}
    </>
  );
}

type CartReviewProps = {
  items: ReturnType<typeof useCart>["items"];
  subtotal: number;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  notes: string;
  setNotes: Dispatch<SetStateAction<string>>;
};

function CartReview({ items, subtotal, updateQuantity, removeItem, notes, setNotes }: CartReviewProps) {
  if (items.length === 0) {
    return <p className="text-sm text-[#7a6c5f]">Your basket is empty. Start with Sudha Atta or mustard oil.</p>;
  }

  return (
    <div className="space-y-5">
      {items.map((item) => (
        <div key={`${item.productId}-${item.variantId}`} className="flex items-start justify-between rounded-2xl border border-[#f2d6a2] p-4">
          <div>
            <p className="text-sm font-semibold text-[#3b1a04]">{item.product.name}</p>
            <p className="text-xs text-[#7a6c5f]">{item.variantLabel}</p>
            <p className="mt-1 text-sm font-bold text-[#a24d00]">₹{item.price.toFixed(2)}</p>
            <div className="mt-2 flex items-center gap-2 rounded-full bg-[#fff3dd] px-2 py-1 text-xs text-[#7a5a36]">
              <span>Stock:</span>
              <span className="font-semibold capitalize">
                {(item.product.variants.find((variant) => variant.id === item.variantId)?.stockStatus ?? "in-stock").replace("-", " ")}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 rounded-full border border-[#f2d6a2] px-3 py-1">
              <button
                onClick={() => updateQuantity(item.productId, item.variantId, Math.max(1, item.quantity - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4 text-[#7a5a36]" />
              </button>
              <span className="text-sm font-semibold text-[#3b1a04]">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4 text-[#7a5a36]" />
              </button>
            </div>
            <button
              className="flex items-center gap-1 text-xs font-semibold text-red-600"
              onClick={() => removeItem(item.productId, item.variantId)}
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          </div>
        </div>
      ))}
      <div>
        <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="order-notes">
          Cooking Instructions / Notes
        </label>
        <textarea
          id="order-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-3 text-sm text-[#3b1a04]"
          rows={3}
        />
      </div>
      <div className="rounded-2xl bg-[#fff3dd] p-4 text-sm text-[#7a5a36]">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
        </div>
        <p className="mt-2 text-xs">Shipping is free on all Prayagraj orders above ₹499.</p>
      </div>
    </div>
  );
}

type CheckoutFormProps = {
  subtotal: number;
  addressId: string;
  setAddressId: Dispatch<SetStateAction<string>>;
  pinCode: string;
  setPinCode: Dispatch<SetStateAction<string>>;
  paymentMode: "upi" | "card" | "netbanking";
  setPaymentMode: Dispatch<SetStateAction<"upi" | "card" | "netbanking">>;
  phone: string;
  setPhone: Dispatch<SetStateAction<string>>;
  email: string;
  setEmail: Dispatch<SetStateAction<string>>;
  customerName: string;
  setCustomerName: Dispatch<SetStateAction<string>>;
  notes: string;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isAuthed: boolean;
};

function CheckoutForm(props: CheckoutFormProps) {
  const {
    subtotal,
    addressId,
    setAddressId,
    pinCode,
    setPinCode,
    paymentMode,
    setPaymentMode,
    phone,
    setPhone,
    email,
    setEmail,
    customerName,
    setCustomerName,
    notes,
    handleSubmit,
    isAuthed,
  } = props;

  return (
    <form id="checkout-form" onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="customer-name">
          Receiver Name
        </label>
        <input
          id="customer-name"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-3 text-sm"
          required
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="customer-email">
          Email ID
        </label>
        <input
          id="customer-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`mt-1 w-full rounded-2xl border border-[#f2d6a2] p-3 text-sm ${isAuthed ? "bg-[#fcedd7]" : "bg-[#fffdf8]"}`}
          required
          readOnly={isAuthed}
        />
        <p className="mt-1 text-xs text-[#a6784b]">
          {isAuthed ? "Signed-in email is locked for invoices." : "Invoices and status alerts go to this inbox."}
        </p>
      </div>
      <div>
        <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="phone">
          Mobile Number
        </label>
        <input
          id="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          pattern="[0-9]{10}"
          placeholder="10-digit mobile"
          className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-3 text-sm"
          required
        />
        <p className="mt-1 text-xs text-[#a6784b]">OTP confirmation will be sent to this number.</p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#c15a00]">Saved Addresses</p>
        <div className="mt-3 space-y-3">
          {defaultAddresses.map((address) => (
            <label key={address.id} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-3 text-sm">
              <input
                type="radio"
                className="mt-1"
                name="address"
                value={address.id}
                checked={addressId === address.id}
                onChange={() => {
                  setAddressId(address.id);
                  setPinCode(address.pinCode);
                }}
              />
              <div>
                <p className="font-semibold text-[#3b1a04]">{address.label}</p>
                <p className="text-[#7a6c5f]">{address.value}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="pinCode">
          Delivery Pin Code
        </label>
        <input
          id="pinCode"
          value={pinCode}
          onChange={(event) => setPinCode(event.target.value)}
          pattern="[0-9]{6}"
          className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-[#fffdf8] p-3 text-sm"
          required
        />
        <p className="mt-1 text-xs text-[#a6784b]">We currently serve select North & East Uttar Pradesh pin codes.</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-[#7a5a36]">Preferred Payment</p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
          {(["upi", "card", "netbanking"] as CheckoutFormProps["paymentMode"][]).map((mode) => (
            <button
              type="button"
              key={mode}
              onClick={() => setPaymentMode(mode)}
              className={`rounded-2xl border px-3 py-2 capitalize ${paymentMode === mode ? "border-[#8a3600] bg-[#ffefcf]" : "border-transparent bg-[#f7f2ea]"}`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-[#fff3dd] p-4 text-sm text-[#7a5a36]">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
        </div>
        <p className="mt-1 text-xs">Razorpay supports UPI intent flows for PhonePe / GPay on mobile web.</p>
        {notes && <p className="mt-2 text-xs text-[#3b1a04]">Note for chef: {notes}</p>}
      </div>
    </form>
  );
}

type ConfirmationPanelProps = {
  reference: OrderReference;
  note: string;
  proceedToStorefront: () => void;
};

function ConfirmationPanel({ reference, note, proceedToStorefront }: ConfirmationPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center text-center text-[#3b1a04]">
        <CheckCircle className="h-12 w-12 text-[#28a745]" />
        <h3 className="mt-2 font-serif text-2xl">Order Confirmed</h3>
        <p className="text-sm text-[#7a5a36]">
          Payment reference {reference.paymentReference} • Invoice shared via SMS/Email/WhatsApp instantly.
        </p>
      </div>
      <div className="rounded-2xl bg-[#fff3dd] p-4 text-sm text-[#7a5a36]">
        <p>Order ID: <span className="font-semibold">{reference.orderId}</span></p>
        {reference.databaseOrderId && (
          <p className="text-xs text-[#7a5a36]">Supabase ID: <span className="font-semibold">{reference.databaseOrderId}</span></p>
        )}
        {note && <p className="mt-1">Kitchen note: {note}</p>}
        <p className="mt-1 text-xs text-[#c15a00]">Tip: Share courier tracking with family via WhatsApp straight from the Orders tab.</p>
      </div>
      <button
        onClick={proceedToStorefront}
        className="w-full rounded-full border border-[#8a3600] py-3 text-sm font-semibold text-[#8a3600]"
      >
        Close & Continue Shopping
      </button>
    </div>
  );
}
