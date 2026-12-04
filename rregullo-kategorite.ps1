
$ErrorActionPreference = "Stop"
Set-Location "C:\Projects\tempulli"

$backup = "C:\Projects\TEMPULLI-BACKUPS\categories-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
New-Item -ItemType Directory -Force -Path $backup | Out-Null

$files = @(
  "app\kosove\page.tsx",
  "app\sport\page.tsx",
  "app\category\[slug]\page.tsx"
)

foreach ($file in $files) {
  $destination = Join-Path $backup $file
  New-Item -ItemType Directory -Force -Path (Split-Path $destination) | Out-Null
  Copy-Item -LiteralPath $file -Destination $destination
}

$utf8 = New-Object System.Text.UTF8Encoding($false)

try {
  $categoryPage = @'
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Props = {
  params: Promise<{ slug: string }>;
};

const categoryMap: Record<string, string[]> = {
  bota: ["Bota", "BOTА", "BOTË", "BOTE"],
  shqiperia: ["Shqipëria", "SHQIPËRIA", "Shqiperi", "SHQIPERI"],
  kosova: ["Kosova", "KOSOVA", "Kosovë", "KOSOVË"],
  sport: ["Sport", "SPORT"],
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const categories = categoryMap[slug] || [slug];

  const { data: posts, error } = await supabase
    .from("posts")
    .select("id,title,slug,category,subcategory,image_url,created_at")
    .eq("status", "published")
    .in("category", categories)
    .order("created_at", { ascending: false });

  const title =
    slug === "bota" ? "BOTA" :
    slug === "shqiperia" ? "SHQIPËRIA" :
    slug === "kosova" ? "KOSOVË" :
    slug === "sport" ? "SPORT" :
    slug.replaceAll("-", " ").toUpperCase();

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <h1 className="mb-8 border-b border-white/20 pb-5 text-4xl font-black sm:text-5xl">
          {title}
        </h1>

        {error ? (
          <p className="text-red-400">
            Lajmet nuk mund të ngarkohen për momentin.
          </p>
        ) : !posts?.length ? (
          <p className="py-12 text-white/60">
            Nuk ka ende lajme të publikuara në këtë kategori.
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                href={`/article/${post.slug}`}
                key={post.id}
                className="group block"
              >
                <article>
                  <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#17284b]">
                    {post.image_url ? (
                      <img
                        src={post.image_url}
                        alt={post.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-lg font-bold text-white/30">
                        TEMPULLI
                      </div>
                    )}
                  </div>

                  <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-[#D41C3D]">
                    {post.subcategory || post.category}
                  </p>

                  <h2 className="text-xl font-bold leading-snug group-hover:text-[#ff647e]">
                    {post.title}
                  </h2>

                  {post.created_at && (
                    <p className="mt-3 text-xs text-white/40">
                      {new Date(post.created_at).toLocaleDateString("sq-AL")}
                    </p>
                  )}
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
'@

  $kosovePage = @'
import CategoryPage from "../category/[slug]/page";

export default function KosovePage() {
  return <CategoryPage params={Promise.resolve({ slug: "kosova" })} />;
}
'@

  $sportPage = @'
import CategoryPage from "../category/[slug]/page";

export default function SportPage() {
  return <CategoryPage params={Promise.resolve({ slug: "sport" })} />;
}
'@

  [IO.File]::WriteAllText(
    (Join-Path (Get-Location) "app\category\[slug]\page.tsx"),
    $categoryPage,
    $utf8
  )

  [IO.File]::WriteAllText(
    (Join-Path (Get-Location) "app\kosove\page.tsx"),
    $kosovePage,
    $utf8
  )

  [IO.File]::WriteAllText(
    (Join-Path (Get-Location) "app\sport\page.tsx"),
    $sportPage,
    $utf8
  )

  & npx.cmd tsc --noEmit

  if ($LASTEXITCODE -ne 0) {
    throw "TypeScript raportoi gabime."
  }

  Write-Host ""
  Write-Host "SUKSES: Kategorite tani lexojne lajmet reale nga Supabase." -ForegroundColor Green
  Write-Host "Backup: $backup"
  Write-Host "Nuk eshte bere deploy." -ForegroundColor Cyan
}
catch {
  foreach ($file in $files) {
    $source = Join-Path $backup $file
    $destination = Join-Path (Get-Location) $file

    [IO.File]::Copy($source, $destination, $true)
  }

  Write-Host "GABIM: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "Skedaret u rikthyen nga backup." -ForegroundColor Yellow
}
