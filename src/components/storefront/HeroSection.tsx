import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#fff1c7] via-[#ffe0a3] to-[#ffc884] px-5 py-10 shadow-sm sm:px-10 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Modern yet traditional</p>
          <h1 className="mt-4 font-serif text-[clamp(2.2rem,6vw,3.5rem)] leading-snug text-[#2d1608]">
            Sudha staples milled every morning for homemakers who refuse to compromise.
          </h1>
          <p className="mt-4 text-base text-[#5f4127] sm:text-lg">
            Buy chakki-fresh atta, cold-pressed oils, and hand-roasted masalas with same-day delivery in Prayagraj & NCR. Razorpay UPI, intent-based checkouts, and OTP-secured login ensure peace of mind.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#catalog"
              className="rounded-full bg-[#8a3600] px-6 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-[#8a3600]/30"
            >
              Explore Sudha Range
            </Link>
            <Link
              href="#auth"
              className="rounded-full border border-[#8a3600] px-6 py-3 text-center text-sm font-semibold text-[#8a3600]"
            >
              OTP Login Demo
            </Link>
          </div>
          <dl className="mt-8 grid gap-4 text-sm text-[#5f4127] sm:grid-cols-3">
            <div>
              <dt className="font-semibold text-[#2d1608]">28K+ households</dt>
              <dd>Recurring subscription deliveries every month.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#2d1608]">2-hour dispatch</dt>
              <dd>Instant SMS + WhatsApp tracking via Razorpay webhooks.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#2d1608]">Farm clusters</dt>
              <dd>Contract farming with Bundelkhand growers.</dd>
            </div>
          </dl>
        </div>
        <div className="relative rounded-[28px] bg-white/70 p-6">
          <div className="absolute -left-10 top-6 hidden rounded-full bg-[#ffb347] px-4 py-2 text-xs font-semibold text-white lg:block">
            Cold-pressed oils now shipping pan-UP
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-[#ffe0a3] bg-[#fff8ed] p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#c25400]">Featured Combo</p>
              <p className="mt-2 font-serif text-2xl text-[#2d1608]">5 kg Sudha Atta + 1 L Mustard Oil</p>
              <p className="mt-2 text-sm text-[#5f4127]">Intro price ₹599 • saves 12% • nutritional info validated in NABL labs.</p>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0">
              {[
                { label: "NABL certified mills", value: "ISO 22000" },
                { label: "Multi-region writes", value: "Vercel + Supabase" },
                { label: "Payments", value: "Razorpay UPI / Card" },
                { label: "Delivery", value: "Pin code smart routing" }
              ].map((item) => (
                <div
                  key={item.label}
                  className="min-w-[200px] rounded-3xl border border-[#ffe0a3] bg-white/70 p-4 text-center sm:min-w-0"
                >
                  <p className="text-xs uppercase text-[#c25400]">{item.label}</p>
                  <p className="font-serif text-xl text-[#2d1608]">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute -right-12 bottom-0 hidden h-64 w-64 rounded-[32px] bg-[#ffdb58]/40 blur-3xl lg:block" />
    </section>
  );
}
