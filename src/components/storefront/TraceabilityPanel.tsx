const steps = [
  {
    title: "Seed audit",
    detail: "Geo-tagged farm clusters broadcast moisture and soil data every 30 minutes.",
    meta: "Bundelkhand • Lot Q4-17",
    duration: "01h 05m"
  },
  {
    title: "Slow mill",
    detail: "Dual-stone mills rotate at 18 RPM, capturing vibration data to ensure zero overheating.",
    meta: "Prayagraj mill • Batch 552",
    duration: "02h 11m"
  },
  {
    title: "Blend choreography",
    detail: "Supabase triggers snapshot oil viscosity + aroma before it enters cold chain pods.",
    meta: "Allahabad lab • Panel 04",
    duration: "36m"
  },
  {
    title: "Dispatch ritual",
    detail: "Admin dashboard auto-pairs the parcel with the courier whose playlist matches your chosen vibe.",
    meta: "Beta courier mesh",
    duration: "24m"
  }
];

export function TraceabilityPanel() {
  return (
    <section id="traceability" className="rounded-[40px] border border-[#1c1b18] bg-[#0f0b07] p-6 text-[#fdf2da] lg:p-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.6em] text-[#ffbd59]">Traceability strip</p>
          <h2 className="font-serif text-3xl">Follow a pack in 4 hops</h2>
        </div>
        <p className="max-w-lg text-sm text-[#f6d9b7]">
          We pinned sensors to every stage, then surface the journey as a cinematic strip. Hover or tap to reveal context for each hop before
          you add anything to cart.
        </p>
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-4">
        {steps.map((step, index) => (
          <article key={step.title} className="rounded-[28px] border border-[#2d241f] bg-[#18110c] p-5">
            <p className="text-[10px] uppercase tracking-[0.5em] text-[#ffbd59]/80">Hop {String(index + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 font-serif text-2xl">{step.title}</h3>
            <p className="mt-2 text-sm text-[#f4d9bf]">{step.detail}</p>
            <div className="mt-4 rounded-2xl border border-[#2d241f] bg-[#0f0b07] p-3 text-xs text-[#d8c1a8]">
              <p>{step.meta}</p>
              <p className="mt-1 text-[#ffbd59]">{step.duration}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
