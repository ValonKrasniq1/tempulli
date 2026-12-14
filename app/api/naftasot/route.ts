/* Parapamje per adminin: mesataret e sotme nga feed-i zyrtar i NaftaSot (vetem server) */
import { NextResponse } from "next/server";
import { getNaftaSot } from "../../../lib/naftasot";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getNaftaSot();
  return NextResponse.json({ ok: !!data, data });
}
