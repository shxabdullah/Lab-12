import { forwardToNest } from "@/lib/nest-api";

export const dynamic = "force-dynamic";

export async function GET() {
  return forwardToNest("/products");
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type");
  return forwardToNest("/products", {
    method: "POST",
    headers: contentType ? { "Content-Type": contentType } : undefined,
    data: await request.text(),
  });
}
