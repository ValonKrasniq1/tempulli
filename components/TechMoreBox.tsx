/* Ne fund te artikujve te teknologjise: "Më shumë në Tempulli Tech" + servise/shop */
import Link from "next/link";

import LineIcon from "./LineIcon";
export default function TechMoreBox({ className = "" }: { className?: string }) {
  return (
    <div className={`tp-t-surface rounded-2xl p-5 ${className}`}>
      <p className="text-lg font-black">
        <span className="tp-t-title">Më shumë në</span> <span className="tp-t-accent">TEMPULLI TECH</span>
      </p>
      <p className="tp-t-text mt-1 text-sm">Lajme për AI, telefona, vetura e lojëra. Dhe ku ta blesh ose ta rregullosh telefonin pranë teje.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/teknologji" className="tp-t-btn rounded-xl px-4 py-2.5 text-sm font-bold">Hap Tempulli Tech →</Link>
        <Link href="/teknologji/shop" className="tp-t-chip rounded-xl px-4 py-2.5 text-sm font-bold"><LineIcon name="cart" /> Tech Shop</Link>
        <Link href="/teknologji/partneret" className="tp-t-chip rounded-xl px-4 py-2.5 text-sm font-bold"><LineIcon name="wrench" /> Ku ta rregulloj telefonin?</Link>
      </div>
    </div>
  );
}
