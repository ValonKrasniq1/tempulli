/* Partneri NaftaSot – banneri i burimit te te dhenave (pjese e marreveshjes se bashkepunimit).
   KUSHTET (mos i ndrysho pa leje nga NaftaSot):
   - Tempulli shfaq VETEM mesataret e sotme te Kosoves (feed-i zyrtar). Pa histori, pa brende/kompani/pompa.
   - Burimi dhe logo e NaftaSot shfaqen gjithmone kur perdoren te dhenat e tyre.
   - Te dhenat dhe logo jane prone e NaftaSot; Tempulli nuk ka te drejta ekskluzive mbi to. */
import Image from "next/image";

export default function NaftaSotPartner() {
  return (
    <aside className="tp-box mt-8 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center" aria-label="Partneri i të dhënave: NaftaSot">
      <a href="https://naftasot.com/?utm_source=tempulli&utm_medium=partner&utm_campaign=nafta" target="_blank" rel="noopener" className="flex shrink-0 items-center gap-3">
        <Image src="/partners/naftasot.png" alt="NaftaSot" width={48} height={48} className="h-12 w-12" />
        <span className="tp-box-title text-xl font-black">NaftaSot</span>
      </a>
      <div className="min-w-0 flex-1">
        <p className="tp-box-title text-[15px] font-bold">Të dhënat e çmimeve mesatare: NaftaSot – në bashkëpunim me Tempullin.</p>
        <p className="tp-box-text mt-1 text-xs">
          Çmimet në çdo pompë, më e lira afër teje dhe njoftim kur bie çmimi – në aplikacionin falas NaftaSot. © NaftaSot. Të gjitha të drejtat e rezervuara.
        </p>
      </div>
      <a href="https://naftasot.com/?utm_source=tempulli&utm_medium=partner&utm_campaign=nafta" target="_blank" rel="noopener" className="shrink-0 rounded-full px-4 py-2 text-center text-sm font-bold text-white" style={{ background: "#027BFF" }}>
        Shkarko NaftaSot
      </a>
    </aside>
  );
}
