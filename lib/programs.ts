import { supabase } from "./supabase";

export type Program = {
  slug: string;
  name: string;
  description: string;
  host: string;
  schedule: string;
  logo_url: string | null;
  color: string;
  sort_order: number;
  active: boolean;
  updated_at?: string;
};

export async function getPrograms(): Promise<Program[]> {
  const { data } = await supabase.from("programs").select("*").eq("active", true).order("sort_order", { ascending: true });
  return (data as Program[]) || [];
}

export async function getProgram(slug: string): Promise<Program | null> {
  const { data } = await supabase.from("programs").select("*").eq("slug", slug).eq("active", true).maybeSingle();
  return (data as Program) || null;
}
