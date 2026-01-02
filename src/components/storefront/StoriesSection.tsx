const testimonials = [
  {
    name: "Pooja Verma",
    role: "Homemaker, Prayagraj",
    quote: "Switching to Sudha Atta cut my roti kneading time by half. The admin team also resolved my address change over WhatsApp in under 5 minutes.",
  },
  {
    name: "Chef Sunil Bhatt",
    role: "Cloud kitchen partner",
    quote: "Low stock alerts help me pre-book mustard oil drums. I print invoices straight from the admin dashboard when dispatching 40+ tiffins a day.",
  },
  {
    name: "Vandana & Co.",
    role: "Retail counter, Mirzapur",
    quote: "Multi-image uploads per product let us showcase regional packaging. Supabase + Next.js stack keeps pricing synced across outlets.",
  },
];

export function StoriesSection() {
  return (
    <section id="stories" className="mt-16">
      <div className="rounded-[32px] bg-gradient-to-r from-[#2f1b0e] to-[#5e3311] p-6 text-[#ffe9c5]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ffdb58]">Trust stories</p>
            <h2 className="font-serif text-3xl">Homemakers, chefs & procurement teams rely on Sudha</h2>
          </div>
          <p className="text-sm text-[#fcdcb1]">Order confirmations fire across SMS/Email/WhatsApp for instant reassurance.</p>
        </div>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-2 hide-scrollbar md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="min-w-[240px] rounded-[24px] border border-white/10 bg-white/10 p-5 md:min-w-0"
            >
              <blockquote className="text-sm leading-relaxed">“{testimonial.quote}”</blockquote>
              <figcaption className="mt-4 text-xs font-semibold text-[#ffdb58]">
                {testimonial.name} • {testimonial.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
