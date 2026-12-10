"use client";
/* Galeria e fotove te shpalljes (foto e madhe + miniaturat). */
import { useState } from "react";

import LineIcon from "./LineIcon";
export default function ListingGallery({ images, title, abroad }: { images: string[]; title: string; abroad: boolean }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-[#24272D]">
        {images.length ? (
          <>
            {/* fotoja del e plote (pa u prere), me sfond te turbullt te se njejtes foto */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i] || images[0]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i] || images[0]} alt={title} className="relative h-full w-full object-contain" />
          </>
        ) : (
          <span className="text-white/30">Pa foto</span>
        )}
        {abroad && <span className="absolute left-3 top-3 rounded-md bg-[#E6F1FB] px-2.5 py-1 text-xs font-bold text-[#0C447C]"><LineIcon name="plane" /> Nga jashtë</span>}
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {images.map((src, k) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Foto ${k + 1}`}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${k === i ? "border-[#D41C3D]" : "border-transparent"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${title} – foto ${k + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
