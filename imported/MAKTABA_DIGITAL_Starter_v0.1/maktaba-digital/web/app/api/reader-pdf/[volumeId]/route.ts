
import { NextRequest, NextResponse } from "next/server";
import { API } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ volumeId: string }> }
) {
  const { volumeId } = await context.params;

  if (!/^[1-9]\d*$/.test(volumeId)) {
    return new NextResponse("Invalid volume ID", {
      status: 400,
    });
  }

  try {
    const response = await fetch(
      `${API}/public/volumes/${volumeId}/pdf/`,
      {
        cache: "no-store",
        redirect: "manual",
        headers: request.headers.get("range") ? {Range: request.headers.get("range")!} : {},
      }
    );

    if (!response.ok) {
      return new NextResponse("PDF unavailable", {
        status: response.status >= 500 ? 502 : response.status,
      });
    }

    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        "Content-Type": "application/pdf",
        ...(response.headers.get("content-range") ? {"Content-Range":response.headers.get("content-range")!} : {}),
        ...(response.headers.get("content-length") ? {"Content-Length":response.headers.get("content-length")!} : {}),
        "Accept-Ranges":"bytes",
        "Content-Disposition": 'inline; filename="book.pdf"',
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
      },
    });
  } catch {
    return new NextResponse("Backend unavailable", {
      status: 502,
    });
  }
}
