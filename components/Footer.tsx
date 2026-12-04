import Link from "next/link";
import TempulliLogo from "./TempulliLogo";
import FollowLinks from "./FollowLinks";

export const FOOTER_LINKS = [
  { href: "/rreth-nesh", label: "Rreth nesh" },
  { href: "/rreth-nesh#kontakt", label: "Kontakti" },
  { href: "/politika-editoriale", label: "Politika editoriale" },
  { href: "/reklamo", label: "Reklamo" },
  { href: "/app", label: "📲 Shkarko aplikacionin" },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-white/10 bg-[#202124] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-3xl"><TempulliLogo size={34} /></p>
          <p className="mt-3 text-sm text-[#aebbd3]">Lajme, zhvillime dhe histori nga Kosova, Lugina dhe bota.</p>
        </div>

        <nav aria-label="Tempulli">
          <h3 className="mb-3 font-bold text-white">Tempulli</h3>
          <ul className="space-y-2 text-sm text-[#d5dff0]">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-[#f04b68]">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <FollowLinks compact />
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-[#899ab8]">
        © {new Date().getFullYear()} TEMPULLI. Të gjitha të drejtat e rezervuara.
      </div>
    </footer>
  );
}
