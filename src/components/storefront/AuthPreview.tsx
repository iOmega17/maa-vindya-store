"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { getSupabaseBrowserClient } from "@/lib/services/supabaseBrowser";

const insightCards = [
  { label: "Avg. reorder cycle", value: "21 days" },
  { label: "Wallet cashback", value: "₹150" },
  { label: "Saved addresses", value: "4 active" },
];

export function AuthPreview() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const { user, signOut } = useAuth();
  const [phone, setPhone] = useState("9876543210");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [authState, setAuthState] = useState<"idle" | "sending" | "verifying" | "error" | "success">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const formatPhone = (value: string) => {
    if (!value) return "";
    return value.startsWith("+") ? value : `+91${value}`;
  };

  const handleSendOtp = async () => {
    setMessage(null);
    setAuthState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      phone: formatPhone(phone),
      options: { shouldCreateUser: true },
    });
    if (error) {
      setAuthState("error");
      setMessage(error.message);
      return;
    }
    setOtpSent(true);
    setAuthState("idle");
    setMessage("OTP sent via Supabase. Enter the 6-digit code.");
  };

  const handleVerifyOtp = async () => {
    setAuthState("verifying");
    const { error } = await supabase.auth.verifyOtp({
      phone: formatPhone(phone),
      token: otpCode,
      type: "sms",
    });
    if (error) {
      setAuthState("error");
      setMessage(error.message);
      return;
    }
    setAuthState("success");
    setMessage("Phone verified. You're signed in!");
  };

  const handleGoogleOauth = async () => {
    setMessage(null);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}`,
        queryParams: { prompt: "select_account" },
      },
    });
  };

  return (
    <section
      id="auth"
      className="mt-16 grid gap-8 rounded-[36px] border border-[#ffe4c0] bg-gradient-to-br from-[#fff7eb] via-white to-[#fff1d6] p-6 shadow-[0_20px_60px_rgba(255,176,90,0.25)] lg:grid-cols-[1.1fr_0.9fr]"
    >
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#ff7a18]">Seamless access</p>
          <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,2.8rem)] leading-tight text-[#1f1004]">
            OTP or Google — your favorite staples now unlock with one tap.
          </h2>
          <p className="mt-3 text-base text-[#5b4536]">
            Borrowing from D2C darlings like Zepto and Licious, we blended SMS OTP, Google sign-in, and saved carts so
            customers can jump straight to checkout on any device.
          </p>
        </div>
        <ul className="grid gap-3 text-sm text-[#412b1c] sm:grid-cols-2">
          <li className="rounded-3xl border border-[#ffe4c0] bg-white/80 p-4">
            <p className="text-xs uppercase tracking-widest text-[#c25400]">Friction-free</p>
            <p className="mt-1 text-base font-semibold">Magic links + OTP fallback for every phone.</p>
          </li>
          <li className="rounded-3xl border border-[#ffe4c0] bg-white/80 p-4">
            <p className="text-xs uppercase tracking-widest text-[#c25400]">Unified identity</p>
            <p className="mt-1 text-base font-semibold">Order history travels across mobile + desktop.</p>
          </li>
          <li className="rounded-3xl border border-[#ffe4c0] bg-white/80 p-4 sm:col-span-2">
            <p className="text-xs uppercase tracking-widest text-[#c25400]">Trust signals</p>
            <p className="mt-1 text-base font-semibold">Realtime breach monitoring + rate limits on OTP attempts.</p>
          </li>
        </ul>
        <div className="grid gap-3 sm:grid-cols-3">
          {insightCards.map((card) => (
            <div key={card.label} className="rounded-3xl border border-[#ffe4c0] bg-white p-4 text-center">
              <p className="text-xs uppercase text-[#c25400]">{card.label}</p>
              <p className="mt-1 font-serif text-2xl text-[#1f1004]">{card.value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[28px] border border-[#ffe4c0] bg-white/90 p-6 backdrop-blur">
        {user ? (
          <div className="space-y-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#c25400]">Signed in</p>
            <p className="font-serif text-2xl text-[#1f1004]">Hi {user.user_metadata?.full_name ?? user.email}</p>
            <p className="text-sm text-[#5b4536]">Head to your order history to re-order in two taps.</p>
            <button
              onClick={() => void signOut()}
              className="w-full rounded-full border border-[#8a3600] px-5 py-3 text-sm font-semibold text-[#8a3600] transition hover:bg-[#8a3600] hover:text-white"
            >
              Sign out
            </button>
            <p className="text-xs text-[#a6784b]">
              Need another account? Sign out and choose Google or OTP again.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <header className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#c25400]">Login options</p>
              <h3 className="mt-2 font-serif text-2xl text-[#1f1004]">Pick your vibe</h3>
            </header>
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#ffe4c0] bg-[#fff9ef] p-4">
                <p className="text-xs font-semibold text-[#7a5a36]">Phone OTP</p>
                <label className="mt-3 block text-xs font-semibold text-[#7a5a36]" htmlFor="otp-phone">
                  Mobile number
                </label>
                <div className="mt-1 flex gap-2">
                  <span className="rounded-2xl border border-[#f2d6a2] px-3 py-3 text-sm text-[#7a5a36]">+91</span>
                  <input
                    id="otp-phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
                    className="w-full rounded-2xl border border-[#f2d6a2] bg-white px-3 py-3 text-sm"
                    placeholder="9876543210"
                  />
                </div>
                <button
                  onClick={handleSendOtp}
                  disabled={authState === "sending"}
                  className="mt-3 w-full rounded-full bg-[#ff7b37] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#fbc6a3]"
                >
                  {authState === "sending" ? "Sending OTP..." : "Send OTP"}
                </button>
                {otpSent && (
                  <div className="mt-4">
                    <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="otp-code">
                      Enter 6-digit code
                    </label>
                    <input
                      id="otp-code"
                      value={otpCode}
                      onChange={(event) => setOtpCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                      className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-white p-3 text-center text-xl tracking-[0.4em]"
                    />
                    <button
                      onClick={handleVerifyOtp}
                      type="button"
                      disabled={authState === "verifying"}
                      className="mt-3 w-full rounded-full border border-[#8a3600] px-5 py-3 text-sm font-semibold text-[#8a3600] disabled:cursor-not-allowed disabled:border-[#deb292] disabled:text-[#deb292]"
                    >
                      {authState === "verifying" ? "Verifying..." : "Verify & Continue"}
                    </button>
                  </div>
                )}
              </div>
              <div className="rounded-3xl border border-dashed border-[#ffe4c0] bg-white p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Or</p>
                <button
                  onClick={handleGoogleOauth}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#d0d5dd] px-5 py-3 text-sm font-semibold text-[#1f1004] shadow-sm transition hover:bg-[#f6f6f6]"
                  type="button"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3 0 0 0 0 0 0l3 2.3c1.8-1.7 2.8-4.2 2.8-6.9 0-.7-.1-1.3-.2-2z"
                    />
                    <path fill="#34A853" d="M6.5 14.3l-.9.7-2.4 1.9C4.8 19.9 8.1 22 12 22c2.4 0 4.5-.8 6-2.1l-3-2.3c-.8.5-1.8.8-3 .8-2.4 0-4.4-1.6-5.1-3.7z" />
                    <path fill="#4A90E2" d="M3.2 7.9C2.4 9.5 2 11.2 2 13s.4 3.5 1.2 5.1l3.3-2.6c-.2-.5-.3-1.1-.3-1.7s.1-1.2.3-1.7z" />
                    <path fill="#FBBC05" d="M12 4.8c1.3 0 2.5.4 3.4 1.2l2.6-2.6C16.5 1.6 14.4.8 12 .8 8.1.8 4.8 2.9 3 6.1l3.3 2.6c.8-2.1 2.7-3.7 5.1-3.9z" />
                  </svg>
                  Continue with Google
                </button>
                <p className="mt-2 text-xs text-[#7a5a36]">One-tap checkout with synced Razorpay UPI mandates.</p>
              </div>
              {message && (
                <p
                  className={`rounded-2xl border px-3 py-2 text-xs ${authState === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#ffd88a] bg-[#fff9ef] text-[#7a5a36]"}`}
                >
                  {message}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
