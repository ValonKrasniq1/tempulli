
$ErrorActionPreference = "Stop"
Set-Location "C:\Projects\tempulli"

$root = (Get-Location).Path
$categoryFile = Join-Path $root "app\category\[slug]\page.tsx"
$navFile = Join-Path $root "components\EditorialNav.tsx"

$backup = "C:\Projects\TEMPULLI-BACKUPS\real-categories-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
New-Item -ItemType Directory -Force -Path $backup | Out-Null

$utf8 = New-Object System.Text.UTF8Encoding($false)

# Backup
[IO.File]::Copy($categoryFile, (Join-Path $backup "category-page.tsx"), $true)
[IO.File]::Copy($navFile, (Join-Path $backup "EditorialNav.tsx"), $true)

try {
    # Perdorim Unicode escapes per te shmangur problemet
    # e shkronjave shqipe gjate kopjimit ne PowerShell.
    $categorySource = @'
import EditorialNav from "../../../components/EditorialNav";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Props = {
  params: Promise<{ slug: string }>;
};

type Post = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  image_url: string | null;
  created_at: string | null;
};

const categoryConfig: Record<
  string,
  { title: string; filters: string[] }
> = {
  kosova: {
    title: "KOSOV\u00cb",
    filters: [
      "category.eq.KOSOV\u00cb",
      "subcategory.eq.Kosov\u00eb",
    ],
  },
  bota: {
    title: "BOTA",
    filters: [
      "subcategory.eq.Bot\u00eb",
      "subcategory.eq.Evrop\u00eb",
      "subcategory.eq.Rajon",
    ],
  },
  sport: {
    title: "SPORT",
    filters: ["category.eq.SPORT"],
  },
  magazina: {
    title: "MAGAZINA",
    filters: ["category.eq.MAGAZINA"],
  },
  shendeti: {
    title: "SH\u00cbNDETI",
    filters: ["subcategory.eq.Sh\u00ebndeti"],
  },
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const config = categoryConfig[slug];

  const title = config?.title || slug.replaceAll("-", " ").toUpperCase();

  let posts: Post[] = [];
  let errorMessage: string | null = null;

  if (config) {
    const { data, error } = await supabase
      .from("posts")
      .select(
        "id,title,slug,category,subcategory,image_url,created_at"
      )
      .eq("status", "published")
      .or(config.filters.join(","))
      .order("created_at", { ascending: false });

    if (error) {
      errorMessage = error.message;
    } else {
      posts = (data || []) as Post[];
    }
  } else {
    const { data, error } = await supabase
      .from("posts")
      .select(
        "id,title,slug,category,subcategory,image_url,created_at"
      )
      .eq("status", "published")
      .ilike("category", slug.replaceAll("-", " "))
      .order("created_at", { ascending: false });

    if (error) {
      errorMessage = error.message;
    } else {
      posts = (data || []) as Post[];
    }
  }

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <EditorialNav />

      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <h1 className="mb-8 border-b border-white/20 pb-5 text-4xl font-black sm:text-5xl">
          {title}
        </h1>

        {errorMessage ? (
          <p className="py-10 text-red-400">
            Lajmet nuk mund t\u00eb ngarkohen p\u00ebr momentin.
          </p>
        ) : posts.length === 0 ? (
          <p className="py-10 text-white/60">
            Nuk ka ende lajme t\u00eb publikuara n\u00eb k\u00ebt\u00eb kategori.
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

    # TSX nuk i interpreton \u escapes brenda tekstit JSX.
    # I kthejme ne karaktere Unicode para ruajtjes.
    $categorySource = [regex]::Replace(
        $categorySource,
        '\\u([0-9a-fA-F]{4})',
        {
            param($m)
            [string][char][Convert]::ToInt32($m.Groups[1].Value, 16)
        }
    )

    [IO.File]::WriteAllText($categoryFile, $categorySource, $utf8)

    # Lidhjet e navigimit.
    $nav = [IO.File]::ReadAllText($navFile)

    $oldHref = 'href={category === "Kryesore" ? "/" : category === "Teknologji" ? "/teknologji" : category === "Kosova" ? "/kosove" : category === "Sport" ? "/sport" : `/category/${category === "Shqipëria" ? "shqiperia" : "bota"}`}'

    $newHref = 'href={category === "Kryesore" ? "/" : category === "Teknologji" ? "/teknologji" : category === "Kosova" ? "/kosove" : category === "Sport" ? "/sport" : category === "Bota" ? "/category/bota" : category === "Magazina" ? "/category/magazina" : category === "Shëndeti" ? "/category/shendeti" : "/"}'

    if ($nav.Contains($oldHref)) {
        $nav = $nav.Replace($oldHref, $newHref)
    } else {
        # Ndryshojme vetem href e linkut ne categories.map.
        $pattern = 'href=\{category === "Kryesore"[\s\S]*?\}'
        $matches = [regex]::Matches($nav, $pattern)

        if ($matches.Count -ne 1) {
            throw "Nuk u gjet lidhja e kategorive ne navigim."
        }

        $nav = [regex]::Replace(
            $nav,
            $pattern,
            [System.Text.RegularExpressions.MatchEvaluator]{
                param($m)
                $newHref
            }
        )
    }

    [IO.File]::WriteAllText($navFile, $nav, $utf8)

    & npx.cmd tsc --noEmit

    if ($LASTEXITCODE -ne 0) {
        throw "TypeScript raportoi gabime."
    }

    Write-Host ""
    Write-Host "SUKSES: Kategorite lexojne lajmet reale!" -ForegroundColor Green
    Write-Host "Backup: $backup" -ForegroundColor Cyan
    Write-Host "Nuk eshte bere deploy." -ForegroundColor Cyan
}
catch {
    [IO.File]::Copy((Join-Path $backup "category-page.tsx"), $categoryFile, $true)
    [IO.File]::Copy((Join-Path $backup "EditorialNav.tsx"), $navFile, $true)

    Write-Host ""
    Write-Host "GABIM: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Skedaret u rikthyen nga backup." -ForegroundColor Yellow
}
