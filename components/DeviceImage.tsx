"use client";

import { useState } from "react";
import DeviceArt from "./DeviceArt";
import type { Device } from "../lib/tech";

/* Fotoja e pajisjes; nese linku s'hapet (foto e fshire, faqe qe bllokon), del ilustrimi. */
type D = Pick<Device, "brand" | "model" | "image_url"> & Partial<Pick<Device, "kind" | "display_size" | "chipset">>;

export default function DeviceImage({ d, className = "h-full w-full object-contain", lazy = true }: { d: D; className?: string; lazy?: boolean }) {
  const [bad, setBad] = useState(false);
  if (!d.image_url || bad) return <DeviceArt d={d} className="h-full w-full" />;
  const name = d.model.toLowerCase().startsWith(d.brand.toLowerCase()) ? d.model : `${d.brand} ${d.model}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={d.image_url} alt={name} loading={lazy ? "lazy" : undefined} referrerPolicy="no-referrer" onError={() => setBad(true)} className={className} />
  );
}
