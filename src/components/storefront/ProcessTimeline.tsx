const steps = [
  {
    title: "Wheat procurement",
    description: "Bundelkhand cooperatives deliver grains logged with moisture and protein data.",
    metric: "12 check-points",
  },
  {
    title: "Stone grinding",
    description: "Chakki stones run at 65 rpm to retain natural oils and the signature nutty aroma.",
    metric: "<45°C heat",
  },
  {
    title: "Cold pressing",
    description: "Ghani units extract mustard oil without solvents; allied spices roast in mustard vapors.",
    metric: "45 min batch",
  },
  {
    title: "Smart fulfillment",
    description: "Razorpay webhook hits Supabase edge functions to trigger packing, pin code validation, and courier assignment.",
    metric: "2 hr dispatch",
  },
];

export function ProcessTimeline() {
  return (
    <section id="process" className="mt-16 rounded-[32px] border border-[#ffe0a3] bg-[#fffdf7] p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a45a00]">Harvest to home</p>
          <h2 className="font-serif text-3xl text-[#2d1608]">Traceability built into every order</h2>
        </div>
        <p className="text-sm text-[#5f4127]">Admin panel can download PDF invoices and courier sheets at each hop.</p>
      </div>
      <div className="mt-6 flex gap-4 overflow-x-auto pb-2 hide-scrollbar snap-x snap-mandatory md:grid md:grid-cols-4 md:overflow-visible md:pb-0 md:snap-none">
        {steps.map((step, index) => (
          <div
            key={step.title}
            className="min-w-[220px] snap-center rounded-[24px] border border-[#ffe0a3] bg-white p-4 md:min-w-0"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-[#c25400]">Step {index + 1}</p>
            <h3 className="mt-2 font-serif text-xl text-[#2d1608]">{step.title}</h3>
            <p className="mt-2 text-sm text-[#5f4127]">{step.description}</p>
            <p className="mt-4 text-xs font-semibold text-[#8a3600]">{step.metric}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
