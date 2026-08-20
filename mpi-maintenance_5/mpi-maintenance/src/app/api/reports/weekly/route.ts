import { NextRequest, NextResponse } from "next/server";
import { getWeeklyReport, listAvailableWeeks } from "@/lib/reports";
import { weekKey, weekLabel } from "@/lib/week";

export async function GET(req: NextRequest) {
  const week = req.nextUrl.searchParams.get("week") || weekKey(new Date());
  const rows = await getWeeklyReport(week);
  const weeks = await listAvailableWeeks();
  return NextResponse.json({
    week,
    label: weekLabel(week),
    rows,
    availableWeeks: weeks.map((w) => ({ key: w, label: weekLabel(w) })),
  });
}
