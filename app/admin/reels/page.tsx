"use client";
/* Admin: 🎬 Reels – ngarko videon, shto titullin, shkarko reel-in me elementet e Tempullit */
import ReelMaker from "../../../components/admin/ReelMaker";

import LineIcon from "../../../components/LineIcon";
export default function Page() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold"><LineIcon name="film" /> Reels</h1>
      <p className="mt-1 mb-6 text-gray-500">Ngarko videon vertikale, shkruaj titullin dhe shkarko reel-in me logon, etiketën, shiritin tempulli.info dhe kartën e fundit. Falas, krijohet në shfletuesin tënd.</p>
      <ReelMaker />
    </div>
  );
}
