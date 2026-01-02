import Link from "next/link";

const footerLinks = [
  {
    title: "Staples",
    items: [
      { label: "Sudha Atta", href: "#catalog" },
      { label: "Cold-pressed Oils", href: "#catalog" },
      { label: "Masalas", href: "#catalog" }
    ]
  },
  {
    title: "Company",
    items: [
      { label: "About", href: "#brand" },
      { label: "Career", href: "#" },
      { label: "Press", href: "#" }
    ]
  },
  {
    title: "Support",
    items: [
      { label: "Track Order", href: "#orders" },
      { label: "WhatsApp", href: "https://wa.me/919305512345" },
      { label: "Retail Enquiries", href: "mailto:sales@mvfoods.com" }
    ]
  }
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#2f1b0e] text-[#ffe9c5]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-serif text-2xl">Maa Vindhyavasini Flour & Oil</h3>
          <p className="mt-4 text-sm text-[#f7cc8d]">
            Head Office: Chak Mundera, Prayagraj, Uttar Pradesh • FSSAI: 12715003000925
          </p>
          <p className="mt-4 text-sm text-[#f7cc8d]">support@mvfoods.com • +91-93055-12345</p>
        </div>
        {footerLinks.map((column) => (
          <div key={column.title}>
            <p className="font-semibold text-[#ffdb58]">{column.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {column.items.map((item) => (
                <li key={item.label}>
                  <Link className="hover:text-white" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="font-semibold text-[#ffdb58]">Certifications</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>ISO 22000:2018 Food Safety</li>
            <li>Organic Certified Mills</li>
            <li>Razorpay Trusted Business</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#5c3c2a] py-4 text-center text-xs text-[#f7cc8d]">
        © {new Date().getFullYear()} Maa Vindhyavasini Flour & Oil Limited. All rights reserved.
      </div>
    </footer>
  );
}
