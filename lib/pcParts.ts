/* Pjeset per "Ndërto PC-në" (Tempulli Tech). Te dhenat teknike (soketi, RAM, fuqia) nga prodhuesit.
   Cmimet nuk ruhen ketu: ndryshojne çdo dite, prandaj lexuesi i kerkon direkt ne dyqane. */

export type Cpu = { name: string; socket: string; mem: ("DDR4" | "DDR5")[]; watt: number; igpu: boolean };
export type Board = { name: string; socket: string; mem: "DDR4" | "DDR5" };
export type Gpu = { name: string; watt: number };

export const CPUS: Cpu[] = [
  { name: "AMD Ryzen 5 5600", socket: "AM4", mem: ["DDR4"], watt: 65, igpu: false },
  { name: "AMD Ryzen 7 5700X3D", socket: "AM4", mem: ["DDR4"], watt: 105, igpu: false },
  { name: "AMD Ryzen 5 7600", socket: "AM5", mem: ["DDR5"], watt: 65, igpu: true },
  { name: "AMD Ryzen 7 7800X3D", socket: "AM5", mem: ["DDR5"], watt: 120, igpu: true },
  { name: "AMD Ryzen 7 9700X", socket: "AM5", mem: ["DDR5"], watt: 65, igpu: true },
  { name: "AMD Ryzen 9 9950X", socket: "AM5", mem: ["DDR5"], watt: 170, igpu: true },
  { name: "Intel Core i3-12100F", socket: "LGA1700", mem: ["DDR4", "DDR5"], watt: 58, igpu: false },
  { name: "Intel Core i5-12400F", socket: "LGA1700", mem: ["DDR4", "DDR5"], watt: 65, igpu: false },
  { name: "Intel Core i5-14600K", socket: "LGA1700", mem: ["DDR4", "DDR5"], watt: 125, igpu: true },
  { name: "Intel Core i7-14700K", socket: "LGA1700", mem: ["DDR4", "DDR5"], watt: 125, igpu: true },
  { name: "Intel Core Ultra 7 265K", socket: "LGA1851", mem: ["DDR5"], watt: 125, igpu: true },
];

export const BOARDS: Board[] = [
  { name: "Pllakë amë AM4 B550 (DDR4)", socket: "AM4", mem: "DDR4" },
  { name: "Pllakë amë AM5 B650 (DDR5)", socket: "AM5", mem: "DDR5" },
  { name: "Pllakë amë AM5 X870 (DDR5)", socket: "AM5", mem: "DDR5" },
  { name: "Pllakë amë LGA1700 B760 DDR4", socket: "LGA1700", mem: "DDR4" },
  { name: "Pllakë amë LGA1700 B760 DDR5", socket: "LGA1700", mem: "DDR5" },
  { name: "Pllakë amë LGA1700 Z790 DDR5", socket: "LGA1700", mem: "DDR5" },
  { name: "Pllakë amë LGA1851 B860 (DDR5)", socket: "LGA1851", mem: "DDR5" },
  { name: "Pllakë amë LGA1851 Z890 (DDR5)", socket: "LGA1851", mem: "DDR5" },
];

export const GPUS: Gpu[] = [
  { name: "Pa kartelë grafike (grafika e procesorit)", watt: 0 },
  { name: "NVIDIA GeForce RTX 3050", watt: 130 },
  { name: "NVIDIA GeForce RTX 4060", watt: 115 },
  { name: "NVIDIA GeForce RTX 4060 Ti", watt: 160 },
  { name: "NVIDIA GeForce RTX 4070 Super", watt: 220 },
  { name: "NVIDIA GeForce RTX 5070", watt: 250 },
  { name: "NVIDIA GeForce RTX 4070 Ti Super", watt: 285 },
  { name: "NVIDIA GeForce RTX 5080", watt: 360 },
  { name: "NVIDIA GeForce RTX 4090", watt: 450 },
  { name: "NVIDIA GeForce RTX 5090", watt: 575 },
  { name: "AMD Radeon RX 7600", watt: 165 },
  { name: "AMD Radeon RX 7700 XT", watt: 245 },
  { name: "AMD Radeon RX 7800 XT", watt: 263 },
  { name: "AMD Radeon RX 7900 XTX", watt: 355 },
];

export const RAMS = ["16 GB DDR4", "32 GB DDR4", "16 GB DDR5", "32 GB DDR5", "64 GB DDR5"];
export const DISKS = ["SSD NVMe 500 GB", "SSD NVMe 1 TB", "SSD NVMe 2 TB", "SSD NVMe 4 TB"];
export const PSUS = [550, 650, 750, 850, 1000, 1200];

export const PRESETS: { name: string; desc: string; cpu: string; board: string; gpu: string; ram: string; disk: string; psu: number }[] = [
  { name: "Shkollë & punë", desc: "Office, internet, video", cpu: "Intel Core i5-14600K", board: "Pllakë amë LGA1700 B760 DDR5", gpu: GPUS[0].name, ram: "16 GB DDR5", disk: "SSD NVMe 500 GB", psu: 550 },
  { name: "Gaming 1080p", desc: "Lojëra me buxhet", cpu: "AMD Ryzen 5 5600", board: "Pllakë amë AM4 B550 (DDR4)", gpu: "NVIDIA GeForce RTX 4060", ram: "16 GB DDR4", disk: "SSD NVMe 1 TB", psu: 550 },
  { name: "Gaming 1440p", desc: "Lojëra me cilësi të lartë", cpu: "AMD Ryzen 7 7800X3D", board: "Pllakë amë AM5 B650 (DDR5)", gpu: "NVIDIA GeForce RTX 4070 Super", ram: "32 GB DDR5", disk: "SSD NVMe 1 TB", psu: 750 },
  { name: "Editim video & 3D", desc: "Premiere, Blender, AI", cpu: "AMD Ryzen 9 9950X", board: "Pllakë amë AM5 X870 (DDR5)", gpu: "NVIDIA GeForce RTX 5080", ram: "64 GB DDR5", disk: "SSD NVMe 2 TB", psu: 1000 },
];

/* Ku ta gjesh: Kosove, Evrope, Amerike (kerkimi hapet direkt ne dyqan) */
export const STORES: { region: string; flag: string; list: { name: string; url: (q: string) => string }[] }[] = [
  {
    region: "Kosovë & Shqipëri",
    flag: "🇽🇰",
    list: [
      { name: "Gjirafa50", url: (q) => `https://www.google.com/search?q=${encodeURIComponent(`site:gjirafa50.com ${q}`)}` },
      { name: "Tech Shop (Tempulli)", url: (q) => `/teknologji/shop?q=${encodeURIComponent(q)}` },
      { name: "AlbaGame", url: (q) => `https://www.google.com/search?q=${encodeURIComponent(`site:albagame.al ${q}`)}` },
    ],
  },
  {
    region: "Evropë",
    flag: "🇪🇺",
    list: [
      { name: "Geizhals (krahaso çmimet)", url: (q) => `https://geizhals.eu/?fs=${encodeURIComponent(q)}` },
      { name: "Amazon.de", url: (q) => `https://www.amazon.de/s?k=${encodeURIComponent(q)}` },
      { name: "idealo", url: (q) => `https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?q=${encodeURIComponent(q)}` },
    ],
  },
  {
    region: "Amerikë",
    flag: "🇺🇸",
    list: [
      { name: "Amazon.com", url: (q) => `https://www.amazon.com/s?k=${encodeURIComponent(q)}` },
      { name: "Newegg", url: (q) => `https://www.newegg.com/p/pl?d=${encodeURIComponent(q)}` },
    ],
  },
];

/* Fuqia e rekomanduar e furnizuesit: (CPU + GPU + 100 W per pjeset tjera) × 1.3, e rrumbullakuar lart */
export const recommendedPsu = (cpuW: number, gpuW: number) => Math.ceil(((cpuW + gpuW + 100) * 1.3) / 50) * 50;
