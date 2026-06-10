import { NextResponse } from "next/server";
import { repositories } from "@/lib/dashboard-data";

export async function GET() {
  return NextResponse.json({ repositories });
}

