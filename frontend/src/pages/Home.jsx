import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import WeddingCard from "../components/WeddingCard";

const faqs = [
  ["How do I start a quote?", "Open a wedding card or printing product, then use Chat & Negotiate so our desk knows exactly which item you mean."],
  ["Can I upload my own design?", "Yes. Start a product chat and share the design requirement there. For production, file upload in chat can be added next."],
  ["What details help with pricing?", "Quantity, paper GSM, size, color or black-and-white printing, finishing, delivery date, and delivery location."],
  ["Can I change card names, dates, or colors?", "Yes. Wedding cards can be customized for names, date, language, color theme, and quantity."],
  ["Where can I see my chats?", "Log in and open Dashboard. Your previous product conversations are listed under My chats."],
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/products/wedding-cards", { params: { featured: true, limit: 3 } })
      .then((res) => setFeatured(res.data.data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="bg-ink text-parchment relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 pt-16 pb-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="text-gold font-mono text-xs tracking-[0.3em] uppercase mb-4">Est. Letterpress & Digital Print</div>
            <h1 className="font-display text-4xl md:text-5xl leading-[1.1] mb-6">
              Beautiful designs.<br />Premium printing.<br /><span className="text-gold">Memorable moments.</span>
            </h1>
            <p className="text-[#D9CFC2] text-sm md:text-base mb-8 max-w-md">
              LCOP presses wedding cards and business print with real craftsmanship, then lets you negotiate quantity pricing directly with our desk in real time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/wedding-cards" className="px-5 py-3 text-sm font-medium rounded-sm bg-gold text-ink">Explore Wedding Cards</Link>
              <Link to="/printing-products" className="px-5 py-3 text-sm font-medium rounded-sm border border-gold text-gold">Explore Printing Products</Link>
              <a href="#faq" className="px-5 py-3 text-sm font-medium rounded-sm text-[#D9CFC2]">FAQs & Help →</a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="font-display text-2xl text-ink mb-6">Featured wedding cards</h2>
        {loading && <div className="text-sm text-charcoal">Loading...</div>}
        {!loading && featured.length === 0 && (
          <div className="text-sm text-charcoal">No featured cards yet. Try the full wedding card catalogue.</div>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((p) => <WeddingCard key={p._id} product={p} />)}
        </div>
      </div>

      <div className="bg-[#F5F1E7] py-16">
        <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-3 gap-8 text-sm text-charcoal">
          <div>
            <div className="font-display text-lg text-ink mb-2">Why choose LCOP</div>
            <p>Decades of press craft, foil and letterpress finishing, and a desk that actually negotiates with you.</p>
          </div>
          <div>
            <div className="font-display text-lg text-ink mb-2">Quality printing</div>
            <p>Premium cardstock, calibrated color, and finishing checked by hand before it ships.</p>
          </div>
          <div>
            <div className="font-display text-lg text-ink mb-2">Customization</div>
            <p>Every design can be adapted to your names, dates, colors, and quantities.</p>
          </div>
        </div>
      </div>

      <div id="faq" className="max-w-6xl mx-auto px-5 py-16">
        <div className="grid lg:grid-cols-[320px_1fr] gap-8">
          <div>
            <div className="text-wine font-mono text-xs tracking-[0.3em] uppercase mb-2">Help Desk</div>
            <h2 className="font-display text-2xl text-ink mb-3">Before you chat</h2>
            <p className="text-sm text-charcoal mb-5">Pick a product first for the fastest quote. General chat now shows your existing conversations instead of opening a random one.</p>
            <Link to="/printing-products" className="inline-block bg-wine text-parchment text-sm px-4 py-2 rounded-sm">Choose a product</Link>
          </div>
          <div className="space-y-3">
            {faqs.map(([question, answer]) => (
              <details key={question} className="bg-white border border-[#e6ddc9] rounded-lg p-4">
                <summary className="cursor-pointer font-display text-ink">{question}</summary>
                <p className="text-sm text-charcoal mt-3">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
