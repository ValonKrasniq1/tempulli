
$ErrorActionPreference = "Stop"
Set-Location "C:\Projects\tempulli"

$homePath = "components\EditorialHome.tsx"
$articlePath = "app\article\[slug]\page.tsx"
$navPath = "components\EditorialNav.tsx"

$backup = "C:\Projects\TEMPULLI-BACKUPS\nav-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
New-Item -ItemType Directory -Force -Path $backup | Out-Null

Copy-Item -LiteralPath $homePath -Destination "$backup\EditorialHome.tsx"
Copy-Item -LiteralPath $articlePath -Destination "$backup\article-page.tsx"

$navExisted = Test-Path -LiteralPath $navPath
if ($navExisted) {
    Copy-Item -LiteralPath $navPath -Destination "$backup\EditorialNav.tsx"
}

$utf8 = New-Object System.Text.UTF8Encoding($false)

try {
    $homeSource = [IO.File]::ReadAllText((Join-Path (Get-Location) $homePath))
    $article = [IO.File]::ReadAllText((Join-Path (Get-Location) $articlePath))

    # Extract the exact existing homepage header.
    $start = $homeSource.IndexOf('<header className="relative z-30')
    if ($start -lt 0) {
        throw "Nuk u gjet header i ballines."
    }

    $end = $homeSource.IndexOf('</header>', $start)
    if ($end -lt 0) {
        throw "Nuk u gjet mbyllja e header."
    }

    $end += '</header>'.Length
    $header = $homeSource.Substring($start, $end - $start)

    # Extract the original icon implementation.
    $iconStart = $homeSource.IndexOf('function Icon(')
    $iconEnd = $homeSource.IndexOf('function ArticleImage', $iconStart)

    if ($iconStart -lt 0 -or $iconEnd -lt 0) {
        throw "Nuk u gjet komponenti Icon."
    }

    $iconCode = $homeSource.Substring($iconStart, $iconEnd - $iconStart)

    $navTemplate = @'
"use client";

import { useState } from "react";
import Link from "next/link";

const RED = "#D41C3D";

__ICON__

type EditorialNavProps = {
  search?: string;
  onSearchChange?: (value: string) => void;
};

export default function EditorialNav({
  search: externalSearch,
  onSearchChange,
}: EditorialNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState("");

  const search = externalSearch ?? internalSearch;
  const setSearch = onSearchChange ?? setInternalSearch;

  const categories = [
    "Kryesore",
    "Kosova",
    "Shqipëria",
    "Bota",
    "Sport",
    "Teknologji",
  ];

  return (
    __HEADER__
  );
}
'@

    $nav = $navTemplate.Replace("__ICON__", $iconCode)
    $nav = $nav.Replace("__HEADER__", $header)

    # The article page does not have homepage filtering.
    # Search there navigates to Discover on Enter.
    $searchHandler = @'
onKeyDown={(event) => {
  if (event.key === "Enter" && !onSearchChange && search.trim()) {
    window.location.href =
      "/discover?search=" + encodeURIComponent(search.trim());
  }
}}
'@

    $nav = $nav.Replace(
        'type="search"',
        'type="search" ' + $searchHandler
    )

    # Replace the homepage header, preserving its search state.
    $newHome = $homeSource.Substring(0, $start) +
        '<EditorialNav search={search} onSearchChange={setSearch} />' +
        $homeSource.Substring($end)

    # Remove the icon implementation moved into EditorialNav.
    # Icon ruhet ne EditorialHome sepse perdoret edhe jashte navigimit.

    # Remove now-unused menu states from homepage.
    $newHome = [regex]::Replace(
        $newHome,
        '(?m)^\s*const \[menuOpen, setMenuOpen\] = useState\(false\);\r?\n',
        ''
    )

    $newHome = [regex]::Replace(
        $newHome,
        '(?m)^\s*const \[searchOpen, setSearchOpen\] = useState\(false\);\r?\n',
        ''
    )

    if (-not $newHome.Contains('import EditorialNav from "./EditorialNav";')) {
        $newHome = $newHome.Replace(
            'import VideoStories from "./VideoStories";',
            'import VideoStories from "./VideoStories";' +
            "`r`n" +
            'import EditorialNav from "./EditorialNav";'
        )
    }

    # Replace only the desktop article's old navigation.
    $newArticle = $article.Replace(
        'import Header from "../../../components/Header";',
        'import EditorialNav from "../../../components/EditorialNav";'
    )

    $newArticle = [regex]::Replace(
        $newArticle,
        '<TopBar\s*/>\s*<Header\s*/>',
        '<EditorialNav />'
    )

    $newArticle = [regex]::Replace(
        $newArticle,
        '(?m)^import TopBar from "\.\./\.\./\.\./components/TopBar";\r?\n',
        ''
    )

    if (-not $newHome.Contains('<EditorialNav search={search}')) {
        throw "Navigimi nuk u lidh me ballinen."
    }

    if (-not $newArticle.Contains('<EditorialNav />')) {
        throw "Navigimi nuk u lidh me artikullin."
    }

    if ($newArticle.Contains('<TopBar />') -or
        $newArticle.Contains('<Header />')) {
        throw "Navigimi i vjeter mbeti ne artikull."
    }

    [IO.File]::WriteAllText(
        (Join-Path (Get-Location) $navPath),
        $nav,
        $utf8
    )

    [IO.File]::WriteAllText(
        (Join-Path (Get-Location) $homePath),
        $newHome,
        $utf8
    )

    [IO.File]::WriteAllText(
        (Join-Path (Get-Location) $articlePath),
        $newArticle,
        $utf8
    )

    & npx.cmd tsc --noEmit

    if ($LASTEXITCODE -ne 0) {
        throw "TypeScript raportoi gabime."
    }

    Write-Host ""
    Write-Host "SUKSES: Navigimi u bashkua!" -ForegroundColor Green
    Write-Host "Backup: $backup" -ForegroundColor Cyan
    Write-Host "Nuk eshte bere deploy." -ForegroundColor Cyan
}
catch {
    Copy-Item -LiteralPath "$backup\EditorialHome.tsx" -Destination $homePath -Force
    Copy-Item -LiteralPath "$backup\article-page.tsx" -Destination $articlePath -Force

    if ($navExisted) {
        Copy-Item -LiteralPath "$backup\EditorialNav.tsx" -Destination $navPath -Force
    }
    elseif (Test-Path -LiteralPath $navPath) {
        Remove-Item -LiteralPath $navPath -Force
    }

    Write-Host ""
    Write-Host "GABIM: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Skedaret u rikthyen nga backup." -ForegroundColor Yellow
}
