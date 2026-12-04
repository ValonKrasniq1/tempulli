/* Shfaq tekst te thjeshte: "## Titull", "- pike", paragrafe te ndara me rresht bosh.
   Me `sections` cdo "## Titull" behet karte me numer dhe ankore (#id). */

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function headingsOf(text: string) {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => ({ title: l.slice(3).trim(), id: slugify(l.slice(3)) }));
}

function Blocks({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/);
  return (
    <div className="space-y-4 text-[16.5px] leading-[1.8] text-[#c9ced6]">
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (!lines.length) return null;
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return (
            <ul key={i} className="space-y-2.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D41C3D]" />
                  <span>{l.trim().slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{lines.join(" ")}</p>;
      })}
    </div>
  );
}

export default function SimpleText({ text, sections = false }: { text: string; sections?: boolean }) {
  const clean = text.replace(/\r/g, "");
  const parts = clean.split(/\n(?=## )/);
  const intro = parts[0].startsWith("## ") ? "" : parts.shift() || "";

  if (!sections) {
    return (
      <div className="space-y-8">
        {intro && <Blocks text={intro} />}
        {parts.map((p, i) => {
          const [first, ...rest] = p.split("\n");
          return (
            <div key={i} className="space-y-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">{first.slice(3)}</h2>
              <Blocks text={rest.join("\n")} />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {intro && (
        <div className="text-lg">
          <Blocks text={intro} />
        </div>
      )}
      {parts.map((p, i) => {
        const [first, ...rest] = p.split("\n");
        const title = first.slice(3).trim();
        return (
          <section
            key={i}
            id={slugify(title)}
            className="scroll-mt-32 rounded-2xl border border-white/10 bg-[#151a22] p-6 sm:p-7"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D41C3D] text-sm font-extrabold" style={{ color: "#fff" }}>
                {i + 1}
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">{title}</h2>
            </div>
            <Blocks text={rest.join("\n")} />
          </section>
        );
      })}
    </div>
  );
}
