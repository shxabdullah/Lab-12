import { forwardToNest } from "@/lib/nest-api";

export const dynamic = "force-dynamic";

export async function GET() {
  return forwardToNest("/orders");
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type");
  return forwardToNest("/orders", {
    method: "POST",
    headers: contentType ? { "Content-Type": contentType } : undefined,
    data: await request.text(),
  });
}
