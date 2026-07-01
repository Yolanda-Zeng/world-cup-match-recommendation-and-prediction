import { NextRequest, NextResponse } from "next/server";

import { getWorldCupFeed } from "@/lib/providers/football-data";

export const revalidate = 60;

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const dateFrom = request.nextUrl.searchParams.get("dateFrom") ?? "2026-06-11";
  const dateTo = request.nextUrl.searchParams.get("dateTo") ?? "2026-07-20";

  if (!datePattern.test(dateFrom) || !datePattern.test(dateTo) || dateFrom > dateTo) {
    return NextResponse.json({ error: "日期范围无效" }, { status: 400 });
  }

  return NextResponse.json(await getWorldCupFeed(dateFrom, dateTo));
}
