"use client";

import { confirmArticle } from "../../../lib/checkArticle";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RUBRIKA_NAMES, toRubrika, rubrikaLabel } from "../../../lib/rubrikat";
import RichEditor from "../../../components/admin/RichEditor";
import StoryMaker from "../../../components/admin/StoryMaker";
import { autoCaption, autoSeoDescription, autoSeoTitle, autoTags } from "../../../lib/autoSeo";
import { supabase } from "../../../lib/supabase";

import LineIcon from "../../../components/LineIcon";
type Post = {
  id: number;
  title: string;
  slug: string;
  category: string;
  subcategory?: string | null;
  source_name?: string | null;
  source_url?: string | null;
  tags?: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
  image_caption?: string | null;
  lead?: string | null;
  key_points?: string | null;
  content: string;
  status: "published" | "draft" | "archived";
  image_url?: string | null;
  is_featured?: boolean;
  is_sidebar?: boolean;
  is_breaking?: boolean;
  author_name?: string | null;
  is_sponsored?: boolean;
  sponsor_name?: string | null;
  created_at?: string;
};

type Stats = {
  totalViews: number;
  todayViews: number;
  topPage: string;
};

const POSTS_PER_PAGE = 10;

const categoryOptions = {
  LAJME: [
    "Lugina e Preshevës",
    "Kosovë",
    "Shqipëri",
    "Diasporë",
    "Rajon",
    "Evropë",
    "Botë",
  ],
  SPORT: ["Futboll", "Basketboll", "Formula 1", "Sporte të tjera"],
  "TECH & AUTO": ["Teknologji", "Automjete", "Telefona", "Lojëra"],
  FUN: ["Kuriozitete", "Fakte", "Të tjera"],
  KULTURË: ["Film", "Muzikë", "Histori", "Libra", "Fotografi"],
  EKONOMI: ["Financa", "Biznes"],
  MAGAZINA: ["Shëndeti", "Jetë", "Lifestyle", "Kuriozitete"],
};

function createSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replaceAll("ë", "e")
    .replaceAll("ç", "c")
    .replaceAll("’", "")
    .replaceAll("'", "")
    .replaceAll(":", "")
    .replaceAll(",", "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/* Njofton Bing-un (IndexNow) menjehere kur publikohet ose ndryshohet nje lajm */
function pingIndexNow(slug: string) {
  void supabase.auth.getSession().then(({ data }) => {
    const token = data.session?.access_token;
    if (!token) return;
    fetch("/api/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ paths: [`/${slug}`, "/", "/lajmet"] }),
    }).catch(() => {});
  });
}

/* Lajmi del menjehere ne portal: fshin cache-n e faqeve pas cdo ndryshimi */
function refreshSite() {
  void supabase.auth.getSession().then(({ data }) => {
    const token = data.session?.access_token;
    if (!token) return;
    fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  });
}

export default function AdminPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kosova");
  const [program, setProgram] = useState("");
  const [programs, setPrograms] = useState<{ slug: string; name: string }[]>([]);
  useEffect(() => {
    supabase.from("programs").select("slug,name").order("sort_order", { ascending: true }).then(({ data }) => setPrograms((data as { slug: string; name: string }[]) || []));
  }, []);
  const [subcategory, setSubcategory] = useState("");
  // Rubrikat shtese (pa limit): ruhen te "subcategory" bashke me rubriken kryesore, p.sh. "Sport, Lugina e Preshevës"
  const extraRubrics = subcategory.split(",").map((x) => x.trim()).filter((x) => RUBRIKA_NAMES.includes(x) && x !== category);
  const toggleExtra = (name: string) =>
    setSubcategory((extraRubrics.includes(name) ? extraRubrics.filter((x) => x !== name) : [...extraRubrics, name]).join(", "));
  const subcategoryToSave = [category, ...extraRubrics].join(", ");
  const [lead, setLead] = useState("");
  const [keyPoints, setKeyPoints] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSidebar, setIsSidebar] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [isSponsored, setIsSponsored] = useState(false);
  const [sponsorName, setSponsorName] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceOptions, setSourceOptions] = useState<string[]>([]);
  const [rssImage, setRssImage] = useState("");
  const [tags, setTags] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [storyPost, setStoryPost] = useState<Post | null>(null);
  // Fushat qe plotesohen vete (derisa redaktori t'i ndryshoje me dore)
  const [auto, setAuto] = useState({ tags: true, seoTitle: true, seoDescription: true, imageCaption: true });
  const [refText, setRefText] = useState("");
  const [refState, setRefState] = useState<"" | "loading" | "error">("");
  const [refOpen, setRefOpen] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [stats, setStats] = useState<Stats>({
    totalViews: 0,
    todayViews: 0,
    topPage: "-",
  });

  const [loading, setLoading] = useState(false);

  // ✨ Plotesimi automatik: sa here ndryshon lajmi, perditesohen fushat qe s'i ke ndryshuar vete
  useEffect(() => {
    if (!title.trim() && !content.trim()) return;
    const t = setTimeout(() => {
      if (auto.tags) setTags(autoTags(title, lead, content, category));
      if (auto.seoTitle) setSeoTitle(autoSeoTitle(title));
      if (auto.seoDescription) setSeoDescription(autoSeoDescription(lead, content));
      if (auto.imageCaption) setImageCaption(autoCaption(sourceName));
    }, 700);
    return () => clearTimeout(t);
  }, [title, lead, content, category, sourceName, auto]);

  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = posts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  async function fetchPosts() {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setPosts(data as Post[]);
      setCurrentPage(1);
    }
  }

  async function fetchStats() {
    const { count: totalViews } = await supabase
      .from("page_views")
      .select("*", { count: "exact", head: true });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count: todayViews } = await supabase
      .from("page_views")
      .select("*", { count: "exact", head: true })
      .gte("created_at", today.toISOString());

    const { data: views } = await supabase.from("page_views").select("path");

    let topPage = "-";

    if (views && views.length > 0) {
      const counts: Record<string, number> = {};

      views.forEach((view) => {
        counts[view.path] = (counts[view.path] || 0) + 1;
      });

      topPage = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }

    setStats({
      totalViews: totalViews || 0,
      todayViews: todayViews || 0,
      topPage,
    });
  }

  useEffect(() => {
    // burimet per listen "Burimi i lajmit"
    supabase
      .from("news_sources")
      .select("name")
      .order("name")
      .then(({ data }) => setSourceOptions(((data as { name: string }[]) || []).map((d) => d.name)));
    queueMicrotask(() => {
    // lajm i zgjedhur nga RSS -> forme e paster me titullin, burimin dhe tekstin e burimit si reference
    try {
      const raw = sessionStorage.getItem("tempulli-rss-draft");
      if (raw) {
        sessionStorage.removeItem("tempulli-rss-draft");
        const d = JSON.parse(raw);
        setTitle(d.title || "");
        setLead("");
    setKeyPoints("");
        setContent("");
        setSourceName(d.source_name || "");
        setSourceUrl(d.source_url || "");
        setRssImage(d.image || "");
        setRefText(d.lead || "");
        setLead(d.lead || "");
        const t = `${d.title || ""} ${d.lead || ""}`.toLowerCase();
        setCategory(
          /bujano|preshev|preševo|medveg|medveđ|lugin/.test(t) ? "Lugina e Preshevës"
          : /futboll|superlig|ndeshj|gol\b|sport|basketboll|kampionat|uefa|fifa/.test(t) ? "Sport"
          : /iphone|android|samsung|apple|google|ai\b|inteligjenc|teknolog|tesla|vetur|makin/.test(t) ? "Tech & Auto"
          : /shëndet|mjek|spital|vaksin|sëmund|diet/.test(t) ? "Shëndeti"
          : /mërgimtar|diaspor|gjermani|zvicër|austri/.test(t) ? "Diaspora"
          : /shqipëri|tiranë|rama\b|berisha/.test(t) ? "Shqipëria"
          : /ekonomi|çmim|euro|bank|biznes|tatim/.test(t) ? "Ekonomi"
          : /serbi|maqedoni|mal i zi|beograd|vuçiq/.test(t) ? "Rajoni"
          : /trump|putin|rusi|ukrain|izrael|bota|nato|be\b|evrop/.test(t) ? "Bota"
          : /showbiz|këngëtar|aktor|film|muzik/.test(t) ? "Magazina"
          : "Kosova"
        );
        if (d.source_url) void loadReference(d.source_url, true);
        window.scrollTo({ top: 0 });
        return;
      }
    } catch {}

    // Ruajtja automatike e lajmit te ri (vetem kur s'vjen nga RSS)
    try {
      const raw = localStorage.getItem("tempulli-draft-lajmi");
      if (raw) {
        const d = JSON.parse(raw);
        if ((d.title || d.content) && Date.now() - (d.at || 0) < 7 * 86400000) {
          setTitle(d.title || "");
          setLead(d.lead || "");
          setContent(d.content || "");
          setCategory(d.category || "Kosova");
          setRestoredDraft(true);
        }
      }
    } catch {}
    });
  }, []);

  useEffect(() => {
    if (editingPost) return;
    const t = setTimeout(() => {
      try {
        if (title || content) localStorage.setItem("tempulli-draft-lajmi", JSON.stringify({ title, lead, content, category, at: Date.now() }));
      } catch {}
    }, 800);
    return () => clearTimeout(t);
  }, [title, lead, content, category, editingPost]);

  useEffect(() => {
    queueMicrotask(() => {
      fetchPosts();
      fetchStats();
    });

    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  async function loadReference(url: string, autoFill = false) {
    setRefState("loading");
    setRefOpen(true);
    const { data } = await supabase.auth.getSession();
    try {
      const res = await fetch("/api/rss/article", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token || ""}` },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (!res.ok) return setRefState("error");
      const text: string = json.text || "";
      setRefText(text);
      setRefState("");
      if (autoFill && text) {
        // fut lajmin e plote: paragrafi i pare = hyrja, pjesa tjeter = teksti
        const paras = text.split(/\n{2,}/);
        const first = paras[0] && !paras[0].startsWith("#") ? paras.shift() || "" : "";
        setLead((l) => l || first);
        setContent((c) => c || paras.join("\n\n"));
        setRefOpen(false);
      }
    } catch {
      setRefState("error");
    }
  }

  async function uploadImage() {
    if (!imageFile) return null;

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `posts/${fileName}`;

    const { error } = await supabase.storage
      .from("news-images")
      .upload(filePath, imageFile);

    if (error) {
      alert("Gabim gjatë upload-it të fotos: " + error.message);
      return null;
    }

    const { data } = supabase.storage
      .from("news-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  function resetForm() {
    setTitle("");
    setCategory("Kosova");
    setSubcategory("");
    setLead("");
    setKeyPoints("");
    setContent("");
    setImageFile(null);
    setIsFeatured(false);
    setIsSidebar(false);
    setIsBreaking(false);
    setAuthorName("");
    setIsSponsored(false);
    setSponsorName("");
    setSourceName("");
    setProgram("");
    setSourceUrl("");
    setRssImage("");
    setRefText("");
    setRefState("");
    setTags("");
    setSeoTitle("");
    setSeoDescription("");
    setImageCaption("");
    setAuto({ tags: true, seoTitle: true, seoDescription: true, imageCaption: true });
    try {
      localStorage.removeItem("tempulli-draft-lajmi");
    } catch {}
    setEditingPost(null);
  }

  async function addPost(status: "published" | "draft") {
    if (!title || !content) {
      alert("Shkruaj titullin dhe përmbajtjen.");
      return;
    }
    if (status === "published" && !confirmArticle({ title, lead, content, hasImage: !!imageFile, category })) return;

    setLoading(true);
    const imageUrl = await uploadImage();

    // Linku duhet te jete unik: nese ekziston, shto nje numer ne fund
    let slug = createSlug(title);
    const { data: same } = await supabase.from("posts").select("id").eq("slug", slug).limit(1);
    if (same && same.length) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

    // Vetem nje lajm kryesor: i vjetri hiqet kur zgjidhet i riu
    if (isFeatured) {
      await supabase.from("posts").update({ is_featured: false }).eq("is_featured", true);
    }

    const { error } = await supabase.from("posts").insert({
      title,
      slug,
      category,
      subcategory: subcategoryToSave,
      lead,
      ...(program ? { program } : {}),
      ...(keyPoints.trim() ? { key_points: keyPoints.trim() } : {}),
      content,
      status,
      image_url: imageUrl,
      is_featured: isFeatured,
      is_sidebar: isSidebar,
      is_breaking: isBreaking,
      author_name: authorName.trim() || null,
      is_sponsored: isSponsored,
      sponsor_name: isSponsored ? sponsorName.trim() || null : null,
      ...(sourceName.trim() || sourceUrl.trim()
        ? { source_name: sourceName.trim() || null, source_url: sourceUrl.trim() || null }
        : {}),
      ...(tags.trim() ? { tags: tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 15) } : {}),
      ...(seoTitle.trim() ? { seo_title: seoTitle.trim() } : {}),
      ...(seoDescription.trim() ? { seo_description: seoDescription.trim() } : {}),
      ...(imageCaption.trim() ? { image_caption: imageCaption.trim() } : {}),
    });

    setLoading(false);

    if (error) {
      alert("Gabim gjatë publikimit: " + error.message);
      return;
    }

    refreshSite();
    if (status === "published") pingIndexNow(slug);
    resetForm();
    fetchPosts();
    fetchStats();
  }

  async function updatePost() {
    if (!editingPost) return;

    if (!title || !content) {
      alert("Shkruaj titullin dhe përmbajtjen.");
      return;
    }
    if (editingPost.status === "published" && !confirmArticle({ title, lead, content, hasImage: !!imageFile || !!editingPost.image_url, category })) return;

    setLoading(true);

    const newImageUrl = imageFile ? await uploadImage() : editingPost.image_url;

    // Vetem nje lajm kryesor: i vjetri hiqet kur zgjidhet i riu
    if (isFeatured) {
      await supabase.from("posts").update({ is_featured: false }).eq("is_featured", true).neq("id", editingPost.id);
    }

    const { error } = await supabase
      .from("posts")
      .update({
        title,
        category,
        subcategory: subcategoryToSave,
        lead,
        ...(program || (editingPost as { program?: string | null } | null)?.program ? { program: program || null } : {}),
        ...(keyPoints.trim() || editingPost.key_points ? { key_points: keyPoints.trim() || null } : {}),
        content,
        image_url: newImageUrl,
        is_featured: isFeatured,
        is_sidebar: isSidebar,
        is_breaking: isBreaking,
        author_name: authorName.trim() || null,
        is_sponsored: isSponsored,
        sponsor_name: isSponsored ? sponsorName.trim() || null : null,
        ...(sourceName.trim() || sourceUrl.trim() || editingPost.source_name || editingPost.source_url
          ? { source_name: sourceName.trim() || null, source_url: sourceUrl.trim() || null }
          : {}),
        ...(tags.trim() || editingPost.tags?.length ? { tags: tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 15) } : {}),
        ...(seoTitle.trim() || editingPost.seo_title ? { seo_title: seoTitle.trim() || null } : {}),
        ...(seoDescription.trim() || editingPost.seo_description ? { seo_description: seoDescription.trim() || null } : {}),
        ...(imageCaption.trim() || editingPost.image_caption ? { image_caption: imageCaption.trim() || null } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingPost.id);

    setLoading(false);

    if (error) {
      alert("Gabim gjatë editimit: " + error.message);
      return;
    }

    refreshSite();
    if (editingPost.status === "published" && editingPost.slug) pingIndexNow(editingPost.slug);
    resetForm();
    fetchPosts();
    fetchStats();
  }

  function startEdit(post: Post) {
    setEditingPost(post);
    setTitle(post.title);
    setCategory(toRubrika(post.category, post.subcategory, post.title));
    setSubcategory(post.subcategory || "");
    setLead(post.lead || "");
    setKeyPoints(post.key_points || "");
    setContent(post.content);
    setIsFeatured(!!post.is_featured);
    setIsSidebar(!!post.is_sidebar);
    setIsBreaking(!!post.is_breaking);
    setSourceName(post.source_name || "");
    setProgram((post as { program?: string | null }).program || "");
    setSourceUrl(post.source_url || "");
    setTags((post.tags || []).join(", "));
    setSeoTitle(post.seo_title || "");
    setSeoDescription(post.seo_description || "");
    setImageCaption(post.image_caption || "");
    setAuto({ tags: !post.tags?.length, seoTitle: !post.seo_title, seoDescription: !post.seo_description, imageCaption: !post.image_caption });
    setAuthorName(post.author_name || "");
    setIsSponsored(!!post.is_sponsored);
    setSponsorName(post.sponsor_name || "");
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function archivePost(id: number) {
    const { error } = await supabase
      .from("posts")
      .update({ status: "archived" })
      .eq("id", id);

    if (error) {
      alert("Gabim gjatë arkivimit: " + error.message);
      return;
    }

    refreshSite();
    fetchPosts();
  }

  async function restorePost(id: number) {
    const { error } = await supabase
      .from("posts")
      .update({ status: "published" })
      .eq("id", id);

    if (error) {
      alert("Gabim gjatë rikthimit: " + error.message);
      return;
    }

    refreshSite();
    fetchPosts();
  }

  async function deletePost(id: number) {
    const confirmDelete = confirm("A je i sigurt që do ta fshish përgjithmonë?");
    if (!confirmDelete) return;

    const { error } = await supabase.from("posts").delete().eq("id", id);

    if (error) {
      alert("Gabim gjatë fshirjes: " + error.message);
      return;
    }

    refreshSite();
    fetchPosts();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#d41c3d]">
            Tempulli Admin Dashboard
          </h1>
          <p className="mt-1 text-sm font-medium text-gray-500">
            Menaxho lajmet, statistikat dhe përmbajtjen kryesore të portalit.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="#lajmet-e-fundit"
            className="rounded-xl bg-pink-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-pink-700"
          >
            <LineIcon name="palette" /> Postim / Story nga një lajm ↓
          </a>
          <Link
            href="/admin/breaking"
            className="rounded-xl border bg-white px-4 py-3 text-sm font-extrabold shadow-sm hover:bg-gray-50"
          >
            <LineIcon name="zap" /> Breaking
          </Link>

          <Link
            href="/admin/billboard"
            className="rounded-xl border bg-white px-4 py-3 text-sm font-extrabold shadow-sm hover:bg-gray-50"
          >
            <LineIcon name="image" /> Billboard
          </Link>

          <a
            href="/"
            target="_blank"
            className="rounded-xl bg-[#d41c3d] px-4 py-3 text-sm font-extrabold text-white shadow-sm"
          >
            Shiko faqen ↗
          </a>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-semibold text-gray-500">Total lajme</p>
          <div className="mt-2 flex items-end justify-between">
            <h3 className="text-4xl font-extrabold text-black">{posts.length}</h3>
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#d41c3d]">
              Artikuj
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-semibold text-gray-500">Vizita totale</p>
          <div className="mt-2 flex items-end justify-between">
            <h3 className="text-4xl font-extrabold text-black">
              {stats.totalViews}
            </h3>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
              Total
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-semibold text-gray-500">Vizita sot</p>
          <div className="mt-2 flex items-end justify-between">
            <h3 className="text-4xl font-extrabold text-black">
              {stats.todayViews}
            </h3>
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-600">
              Sot
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <p className="text-sm font-semibold text-gray-500">
            Faqja më e vizituar
          </p>
          <h3 className="mt-3 truncate text-xl font-extrabold text-black">
            {stats.topPage}
          </h3>
          <p className="mt-1 text-xs font-medium text-gray-400">Kreu / Ballina</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 xl:col-span-2">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-black">
                {editingPost ? "Edito lajmin" : "Shto lajm të ri"}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Plotëso të dhënat kryesore dhe publiko lajmin.
              </p>
            </div>

            {editingPost && (
              <button
                onClick={resetForm}
                className="w-fit rounded-xl bg-gray-100 px-4 py-2 text-sm font-extrabold text-black"
              >
                Anulo editimin
              </button>
            )}
          </div>

          <div className="grid gap-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titulli i lajmit"
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
            />

            <input
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Autori (p.sh. Emri Mbiemri) – bosh = Redaksia Tempulli"
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
            />

            <label className="block text-sm font-bold text-gray-700">
              Rubrika
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
              >
                {RUBRIKA_NAMES.map((r) => (
                  <option key={r} value={r}>{rubrikaLabel(r)}</option>
                ))}
              </select>
            </label>

            {programs.length > 0 && (
              <label className="block text-sm font-bold text-gray-700">
                Programi <span className="font-medium text-gray-400">(opsionale)</span>
                <select value={program} onChange={(e) => setProgram(e.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]">
                  <option value="">— Asnjë program —</option>
                  {programs.map((pr) => <option key={pr.slug} value={pr.slug}>{pr.name}</option>)}
                </select>
              </label>
            )}

            <div>
              <p className="text-sm font-bold text-gray-700">Shfaqe edhe te <span className="font-medium text-gray-400">(sa rubrika të duash)</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {RUBRIKA_NAMES.filter((r) => r !== category).map((r) => {
                  const on = extraRubrics.includes(r);
                  return (
                    <button key={r} type="button" onClick={() => toggleExtra(r)} aria-pressed={on} className={`rounded-full border px-3 py-1.5 text-sm font-bold transition ${on ? "border-[#d41c3d] bg-[#d41c3d] text-white" : "border-gray-200 bg-white text-gray-700 hover:border-[#d41c3d]"}`}>
                      {on ? "✓ " : "+ "}{rubrikaLabel(r)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-bold text-gray-700">Burimi i lajmit <span className="font-medium text-gray-400">(bosh = lajm i Tempullit)</span></p>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                <select
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
                  aria-label="Burimi i lajmit"
                >
                  <option value="">— Pa burim (lajm i Tempullit)</option>
                  {[...new Set([...sourceOptions, ...(sourceName ? [sourceName] : [])])].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <input
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="Linku i lajmit origjinal (opsional)"
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
                />
              </div>
              {rssImage && (
                <p className="mt-2 text-xs text-gray-500">
                  Nga RSS: fotoja e burimit nuk merret automatikisht (të drejtat e autorit). Ngarko foton tënde ose një foto me leje.
                </p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                Shto burime të reja te <LineIcon name="news" /> Burimet &amp; RSS. Rishkruaje lajmin me fjalët e tua – mos e kopjo tekstin e plotë.
              </p>
            </div>

            <textarea
              value={lead}
              onChange={(e) => setLead(e.target.value)}
              placeholder="Paragrafi hyrës / lead - ky del më i theksuar në artikull"
              rows={3}
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
            />

            <div>
              <label className="mb-1 block text-sm font-bold text-gray-700">Në 3 pika <span className="font-normal text-gray-400">(opsionale – për lajme të gjata; një pikë për rresht, maks. 4)</span></label>
              <textarea
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
                placeholder={"Çka ndodhi\nPse ka rëndësi\nÇka pritet më tutje"}
                rows={3}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]"
              />
            </div>

            {restoredDraft && !editingPost && (
              <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                U rikthye lajmi që po shkruaje (ruajtje automatike).
                <button type="button" onClick={() => { resetForm(); setRestoredDraft(false); }} className="rounded-lg border border-amber-300 px-3 py-1 text-xs font-bold">Fillo nga e para</button>
              </p>
            )}
            {(refText || refState || sourceUrl) && !editingPost && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/60">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <p className="text-sm font-extrabold text-blue-900">
                    <LineIcon name="file" /> Teksti i burimit {sourceName ? `(${sourceName})` : ""} – vetëm për referencë, rishkruaje me fjalët e tua
                  </p>
                  <div className="flex gap-2">
                    {sourceUrl && (
                      <button type="button" onClick={() => loadReference(sourceUrl)} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-800">
                        {refState === "loading" ? "Duke marrë…" : "↻ Merr tekstin e plotë"}
                      </button>
                    )}
                    {refText && (
                      <button
                        type="button"
                        onClick={() => {
                          if (content.trim() && !confirm("Editori ka tekst. Ta zëvendësoj me tekstin e burimit?")) return;
                          const paras = refText.split(/\n{2,}/);
                          if (!lead.trim() && paras[0] && !paras[0].startsWith("#")) setLead(paras.shift() || "");
                          setContent(paras.join("\n\n"));
                        }}
                        className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        ↓ Fute në editor
                      </button>
                    )}
                    <button type="button" onClick={() => setRefOpen((v) => !v)} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-800">
                      {refOpen ? "Fshihe" : "Shfaqe"}
                    </button>
                  </div>
                </div>
                {refOpen && (
                  <div className="max-h-[420px] overflow-y-auto whitespace-pre-line border-t border-blue-200 bg-white px-5 py-4 text-[15px] leading-relaxed text-gray-800">
                    {refState === "loading" && !refText ? "Duke marrë tekstin e plotë nga burimi…" : refText || "Teksti nuk u mor."}
                    {refState === "error" && (
                      <p className="mt-3 text-sm font-semibold text-amber-700">
                        Teksti i plotë nuk u mor nga kjo faqe (mund të jetë video ose faqe e mbyllur). Hape origjinalin:{" "}
                        <a href={sourceUrl} target="_blank" rel="noreferrer" className="underline">lexo te burimi ↗</a>
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
            <RichEditor value={content} onChange={setContent} />

            <details className="rounded-xl border border-gray-200 bg-gray-50 p-4" open>
              <summary className="cursor-pointer text-sm font-extrabold text-gray-800">Më shumë: etiketat, SEO dhe përshkrimi i fotos <span className="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-800"><LineIcon name="sparkles" /> plotësohen vetë</span></summary>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs text-gray-500">
                <span>Fushat plotësohen vetë nga lajmi. Kur e ndryshon një fushë me dorë, ajo s&apos;ndryshohet më vetë.</span>
                <button
                  type="button"
                  onClick={() => setAuto({ tags: true, seoTitle: true, seoDescription: true, imageCaption: true })}
                  className="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 font-bold text-gray-700 hover:bg-gray-100"
                >
                  ↻ Plotëso prapë automatikisht
                </button>
              </div>
              <div className="mt-4 grid gap-4">
                <label className="block text-sm font-bold text-gray-700">
                  Etiketat <span className="font-medium text-gray-400">(të ndara me presje, p.sh. Kurti, zgjedhjet, Preshevë)</span>
                  <input value={tags} onChange={(e) => { setTags(e.target.value); setAuto((a) => ({ ...a, tags: false })); }} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]" />
                </label>
                <label className="block text-sm font-bold text-gray-700">
                  Përshkrimi / burimi i fotos kryesore <span className="font-medium text-gray-400">(p.sh. „Foto: Tempulli“ ose „Foto ilustruese“)</span>
                  <input value={imageCaption} onChange={(e) => { setImageCaption(e.target.value); setAuto((a) => ({ ...a, imageCaption: false })); }} maxLength={160} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]" />
                </label>
                <label className="block text-sm font-bold text-gray-700">
                  Titulli për Google <span className={`font-medium ${seoTitle.length > 60 ? "text-red-600" : "text-gray-400"}`}>({seoTitle.length}/60 · bosh = titulli i lajmit)</span>
                  <input value={seoTitle} onChange={(e) => { setSeoTitle(e.target.value); setAuto((a) => ({ ...a, seoTitle: false })); }} maxLength={90} placeholder={title} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]" />
                </label>
                <label className="block text-sm font-bold text-gray-700">
                  Përshkrimi për Google <span className={`font-medium ${seoDescription.length > 160 ? "text-red-600" : "text-gray-400"}`}>({seoDescription.length}/160 · bosh = hyrja e lajmit)</span>
                  <textarea value={seoDescription} onChange={(e) => { setSeoDescription(e.target.value); setAuto((a) => ({ ...a, seoDescription: false })); }} rows={2} maxLength={220} placeholder={lead} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white p-3 text-black outline-none focus:border-[#d41c3d]" />
                </label>
                {/* Si duket ne Google */}
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Si duket në Google</p>
                  <p className="mt-2 truncate text-xs text-gray-500">tempulli.info › article</p>
                  <p className="truncate text-lg text-[#1a0dab]">{(seoTitle || title || "Titulli i lajmit") + " | TEMPULLI"}</p>
                  <p className="line-clamp-2 text-sm text-gray-600">{seoDescription || lead || "Përshkrimi i lajmit del këtu."}</p>
                </div>
              </div>
            </details>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4 text-center hover:bg-gray-100">
                <span className="text-2xl"><LineIcon name="cloud" /></span>
                <span className="mt-2 text-sm font-extrabold text-black">
                  Kliko për të ngarkuar
                </span>
                <span className="text-xs text-gray-500">JPG, PNG, WEBP</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <p className="mb-3 text-sm font-extrabold text-black">
                  Opsionet e lajmit
                </p>

                <label className="mb-3 flex items-center gap-3 text-sm font-bold text-black">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Vendose si lajm kryesor në ballinë
                </label>

                <label className="mb-3 flex items-center gap-3 text-sm font-bold text-black">
                  <input
                    type="checkbox"
                    checked={isSidebar}
                    onChange={(e) => setIsSidebar(e.target.checked)}
                  />
                  Vendose në anën e djathtë të ballinës
                </label>

                <label className="flex items-center gap-3 text-sm font-bold text-black">
                  <input
                    type="checkbox"
                    checked={isBreaking}
                    onChange={(e) => setIsBreaking(e.target.checked)}
                  />
                  Shfaq si Breaking News
                </label>

                <label className="flex items-center gap-3 text-sm font-bold text-black">
                  <input
                    type="checkbox"
                    checked={isSponsored}
                    onChange={(e) => setIsSponsored(e.target.checked)}
                  />
                  Artikull i sponsorizuar (me pagesë)
                </label>

                {isSponsored && (
                  <input
                    value={sponsorName}
                    onChange={(e) => setSponsorName(e.target.value)}
                    placeholder="Emri i sponsorit (p.sh. Studio Foto Fari)"
                    className="w-full rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-black outline-none"
                  />
                )}
              </div>
            </div>

            {editingPost?.image_url && (
              <img
                src={editingPost.image_url}
                alt={editingPost.title}
                className="h-48 w-full rounded-2xl object-cover"
              />
            )}

            <div className="flex flex-wrap gap-3">
              {editingPost ? (
                <button
                  onClick={updatePost}
                  disabled={loading}
                  className="rounded-xl bg-[#d41c3d] px-6 py-3 font-extrabold text-white disabled:opacity-60"
                >
                  {loading ? "Duke ruajtur..." : "Ruaj ndryshimet"}
                </button>
              ) : (
                <>
                  <button
                    onClick={() => addPost("published")}
                    disabled={loading}
                    className="rounded-xl bg-[#d41c3d] px-6 py-3 font-extrabold text-white disabled:opacity-60"
                  >
                    {loading ? "Duke publikuar..." : "Publiko"}
                  </button>

                  <button
                    onClick={() => addPost("draft")}
                    disabled={loading}
                    className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-extrabold text-black disabled:opacity-60"
                  >
                    Ruaj si Draft
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
            <h2 className="mb-5 text-2xl font-extrabold text-black">
              Statistika
            </h2>

            <div className="space-y-3 text-sm font-bold">
              <div className="flex justify-between">
                <span className="text-gray-500">Published</span>
                <span>{posts.filter((p) => p.status === "published").length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Draft</span>
                <span>{posts.filter((p) => p.status === "draft").length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Archived</span>
                <span>{posts.filter((p) => p.status === "archived").length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Kryesor</span>
                <span>{posts.filter((p) => p.is_featured).length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Anash</span>
                <span>{posts.filter((p) => p.is_sidebar).length}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Breaking</span>
                <span>{posts.filter((p) => p.is_breaking).length}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
            <h2 className="mb-4 text-xl font-extrabold text-black">
              Veprime të shpejta
            </h2>

            <div className="grid gap-3">
              <Link
                href="/admin/breaking"
                className="rounded-xl border px-4 py-3 text-sm font-extrabold hover:bg-gray-50"
              >
                <LineIcon name="zap" /> Breaking News
              </Link>

              <Link
                href="/admin/live"
                className="rounded-xl border px-4 py-3 text-sm font-extrabold hover:bg-gray-50"
              >
                <LineIcon name="signal" /> LIVE Updates
              </Link>

              <Link
                href="/admin/billboard"
                className="rounded-xl border px-4 py-3 text-sm font-extrabold hover:bg-gray-50"
              >
                <LineIcon name="image" /> Billboard Ads
              </Link>

              <Link
                href="/admin/campaigns"
                className="rounded-xl border px-4 py-3 text-sm font-extrabold hover:bg-gray-50"
              >
                <LineIcon name="megaphone" /> Campaigns
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
            <h2 className="mb-4 text-xl font-extrabold text-black">
              Burimi i trafikut
            </h2>

            <div className="space-y-4 text-sm font-bold">
              {[
                ["Direct", "45.6%"],
                ["Facebook", "24.3%"],
                ["Google", "18.7%"],
                ["Instagram", "6.4%"],
              ].map(([source, value]) => (
                <div key={source}>
                  <div className="mb-1 flex justify-between">
                    <span>{source}</span>
                    <span>{value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-[#d41c3d]"
                      style={{ width: value }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <section id="lajmet-e-fundit" className="scroll-mt-20 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-black">
              Lajmet e fundit
            </h2>
            <p className="text-sm text-gray-500">
              Faqja {currentPage} nga {totalPages || 1}
            </p>
          </div>
        </div>

        {posts.length === 0 ? (
          <p className="text-gray-500">Ende nuk ka lajme.</p>
        ) : (
          <>
            <div className="space-y-3">
              {paginatedPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start">
                    {post.image_url ? (
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="h-28 w-full rounded-xl object-cover md:w-44"
                      />
                    ) : (
                      <div className="h-28 w-full rounded-xl bg-gray-200 md:w-44" />
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-lg font-extrabold leading-snug text-black">
                        {post.title}
                      </h3>

                      <p className="mt-1 text-sm font-extrabold text-[#d41c3d]">
                        {toRubrika(post.category, post.subcategory, post.title)} •{" "}
                        {post.status}
                        {post.is_featured ? " • LAJM KRYESOR" : ""}
                        {post.is_sidebar ? " • ANASH" : ""}
                        {post.is_breaking ? " • BREAKING" : ""}
                      </p>

                      {post.lead ? (
                        <p className="mt-2 line-clamp-2 text-sm font-semibold text-gray-700">
                          {post.lead}
                        </p>
                      ) : (
                        <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                          {post.content}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 md:flex-col">
                      {post.status === "draft" && (
                        <button
                          onClick={() => restorePost(post.id)}
                          className="rounded-xl bg-[#d41c3d] px-3 py-2 text-sm font-extrabold text-white"
                        >
                          Publiko
                        </button>
                      )}
                      <button
                        onClick={() => startEdit(post)}
                        className="rounded-xl bg-blue-50 px-3 py-2 text-sm font-extrabold text-blue-700"
                      >
                        Edito
                      </button>
                      {post.status === "published" && (
                        <button
                          onClick={() => setStoryPost(post)}
                          className="rounded-xl bg-pink-50 px-3 py-2 text-sm font-extrabold text-pink-700"
                        >
                          <LineIcon name="palette" /> Postim / Story
                        </button>
                      )}

                      {post.status === "archived" ? (
                        <button
                          onClick={() => restorePost(post.id)}
                          className="rounded-xl bg-green-50 px-3 py-2 text-sm font-extrabold text-green-700"
                        >
                          Rikthe
                        </button>
                      ) : (
                        <button
                          onClick={() => archivePost(post.id)}
                          className="rounded-xl bg-yellow-50 px-3 py-2 text-sm font-extrabold text-yellow-700"
                        >
                          Arkivo
                        </button>
                      )}

                      <button
                        onClick={() => deletePost(post.id)}
                        className="rounded-xl bg-red-50 px-3 py-2 text-sm font-extrabold text-red-600"
                      >
                        Fshi
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="rounded-xl border px-4 py-2 font-extrabold text-black disabled:opacity-30"
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }).map((_, index) => {
                  const pageNumber = index + 1;

                  return (
                    <button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`rounded-xl px-4 py-2 font-extrabold ${
                        currentPage === pageNumber
                          ? "bg-[#d41c3d] text-white"
                          : "bg-gray-100 text-black"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-xl border px-4 py-2 font-extrabold text-black disabled:opacity-30"
                >
                  ›
                </button>
              </div>
            )}
          </>
        )}
      </section>
      {storyPost && <StoryMaker post={storyPost} onClose={() => setStoryPost(null)} />}
    </div>
  );
}