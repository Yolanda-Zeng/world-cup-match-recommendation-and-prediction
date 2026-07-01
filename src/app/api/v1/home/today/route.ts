import { getFeaturedMatch } from "@/lib/data";

export const revalidate = 300;

export function GET() {
  const match = getFeaturedMatch();
  return Response.json({
    generatedAt: new Date().toISOString(),
    featureSnapshotAt: "2026-06-28T04:00:00.000Z",
    timezone: "Asia/Shanghai",
    dataMode: "partial",
    match,
  });
}
