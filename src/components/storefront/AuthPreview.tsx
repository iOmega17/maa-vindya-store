"use client";

import { useState } from "react";

export function AuthPreview() {
  const [mobile, setMobile] = useState("9876543210");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("123456");

  const handleSendOtp = () => {
    setOtpSent(true);
  };

  const handleVerify = () => {
    alert("OTP verified. Profile loaded with stored addresses and order history.");
  };

  return (
    <section id="auth" className="mt-16 grid gap-6 rounded-[32px] border border-[#ffe0a3] bg-white p-6 lg:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Mobile-first auth</p>
        <h2 className="font-serif text-3xl text-[#2d1608]">OTP login keeps profiles & addresses in sync</h2>
        <p className="mt-3 text-base text-[#5f4127]">
          Customers authenticate via SMS OTP, manage multiple delivery addresses, and dive into their repeat order history. Post-payment, notifications go out via SMS, email, and WhatsApp bots.
        </p>
        <ul className="mt-4 space-y-3 text-base text-[#5f4127]">
          <li>• OTP retries auto-throttle after three attempts.</li>
          <li>• Default address surfaces in checkout, but customers can switch instantly.</li>
          <li>• Order history surfaces quick re-order buttons for staples.</li>
        </ul>
      </div>
      <div className="rounded-[24px] border border-[#ffe0a3] bg-[#fff9ef] p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#c25400]">OTP Playground</p>
        <label className="mt-4 block text-xs font-semibold text-[#7a5a36]" htmlFor="mobile">
          Mobile Number
        </label>
        <input
          id="mobile"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          maxLength={10}
          className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-white p-3 text-base"
        />
        <button
          onClick={handleSendOtp}
          className="mt-3 w-full rounded-full bg-[#8a3600] px-6 py-3 text-base font-semibold text-white"
        >
          Send OTP
        </button>
        {otpSent && (
          <div className="mt-6">
            <label className="text-xs font-semibold text-[#7a5a36]" htmlFor="otp">
              Enter OTP
            </label>
            <input
              id="otp"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              maxLength={6}
              className="mt-1 w-full rounded-2xl border border-[#f2d6a2] bg-white p-3 text-base tracking-[1em]"
            />
            <button
              onClick={handleVerify}
              className="mt-3 w-full rounded-full border border-[#8a3600] px-6 py-3 text-base font-semibold text-[#8a3600]"
            >
              Verify & Continue
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
