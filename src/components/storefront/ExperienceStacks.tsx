import Link from "next/link";

const stacks = [
  {
    id: "sunrise-stack",
    badge: "Biome reset",
    title: "Sunrise hydration stack",
    summary: "Sprouted ragi phova, gongura salt, and honeyed tulsi oil pods for a bright breakfast table.",
    palette: "from-[#fff5e7] to-[#ffd9c2]",
    modules: ["Phase 01 • soak + infuse", "Phase 02 • bloom oils", "Phase 03 • ambient playlists"],
    cta: { label: "Open ritual", href: "#catalog" }
  },
  {
    id: "ferment-stack",
    badge: "Residency favorite",
    title: "Slow ferment residency kit",
    summary: "Two-stage starter, mineral misting bottle, and QR-guided coach for 36-hour proofs.",
    palette: "from-[#f1f6ff] to-[#dfe4ff]",
    modules: ["Phase 01 • starter briefing", "Phase 02 • fermentation clock", "Phase 03 • pan sear finale"],
    cta: { label: "Schedule tasting", href: "#traceability" }
  },
  {
    id: "night-market",
    badge: "Night market",
    title: "Charcoal supper sprint",
    summary: "Mustard-smoked ghee pearls, chili jaggery shards, and torch-side plating diagrams.",
    palette: "from-[#f7f0ff] to-[#dec5ff]",
    modules: ["Phase 01 • charcoal prep", "Phase 02 • glaze build", "Phase 03 • dispatch logistics"],
    cta: { label: "Build menu", href: "#catalog" }
  }
];

export function ExperienceStacks() {
  return (
    <section id="experiences" className="rounded-[40px] bg-[#0e0a07] p-1 shadow-[0_25px_80px_rgba(0,0,0,0.3)]">
      <div className="rounded-[36px] bg-[#fffaf3] p-6 lg:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.6em] text-[#b65722]">Signature experiences</p>
            <h2 className="font-serif text-3xl text-[#0f0b07]">Stacks built like culinary installations</h2>
          </div>
          <p className="max-w-md text-sm text-[#4b2b19]">
            Each stack comes with logistics, sourcing manifests, sonic cues, and Supabase-hosted SOPs so your crew can reproduce the vibe in
            any kitchen pop-up.
          </p>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {stacks.map((stack) => (
            <article key={stack.id} className="flex flex-col rounded-[30px] border border-[#f1e4d2] bg-white/90 p-5">
              <div className="text-[11px] uppercase tracking-[0.4em] text-[#c57432]">{stack.badge}</div>
              <h3 className="mt-2 font-serif text-2xl text-[#0f0b07]">{stack.title}</h3>
              <p className="mt-2 text-sm text-[#4b2b19]">{stack.summary}</p>
              <div className={`mt-4 rounded-2xl bg-gradient-to-r ${stack.palette} p-4 text-xs font-semibold text-[#0f0b07]`}>
                <ul className="space-y-2">
                  {stack.modules.map((module) => (
                    <li key={module} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0f0b07]" />
                      {module}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={stack.cta.href}
                className="mt-5 inline-flex w-fit rounded-full bg-[#0f0b07] px-5 py-2 text-sm font-semibold text-[#ffecd0] hover:bg-[#b65722]"
              >
                {stack.cta.label}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
