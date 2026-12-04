const fs = require("fs");

const envFile = ".env.local";

if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (match) {
      process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Mungon konfigurimi publik i Supabase.");
  process.exit(1);
}

const supabase = createClient(url, key);

(async () => {
  const { data, error } = await supabase
    .from("posts")
    .select("category,subcategory")
    .eq("status", "published")
    .limit(1000);

  if (error) {
    console.error("Gabim Supabase:", error.message);
    process.exit(1);
  }

  const counts = {};

  for (const post of data || []) {
    const key = JSON.stringify({
      category: post.category,
      subcategory: post.subcategory
    });

    counts[key] = (counts[key] || 0) + 1;
  }

  console.log("\nKATEGORITE REALE NE SUPABASE:\n");

  for (const [key, count] of Object.entries(counts)) {
    console.log(`${count} lajme | ${key}`);
  }

  console.log("\nGjithsej te lexuara:", (data || []).length);
})();
