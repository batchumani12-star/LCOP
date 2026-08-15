import React from "react";

export default function Footer() {
  return (
    <footer className="bg-ink text-parchment/70 text-sm">
      <div className="max-w-6xl mx-auto px-5 py-10 grid md:grid-cols-3 gap-6">
        <div>
          <div className="font-display text-lg text-parchment mb-2">LCOP Printing Press</div>
          <p>Premium wedding cards and commercial printing, pressed to order.</p>
        </div>
        <div>
          <div className="text-gold text-xs uppercase tracking-wider mb-2">Contact</div>
          <p>hello@lcopprints.example</p>
          <p>+91 90000 00000</p>
        </div>
        <div>
          <div className="text-gold text-xs uppercase tracking-wider mb-2">Hours</div>
          <p>Mon - Sat, 10am - 7pm</p>
        </div>
      </div>
      <div className="text-center text-xs py-4 border-t border-white/10">© {new Date().getFullYear()} LCOP Printing Press. All rights reserved.</div>
    </footer>
  );
}
