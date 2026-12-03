
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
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
      `http://backend:8000/api/v1/public/volumes/${volumeId}/pdf/`,
      {
        cache: "no-store",
        redirect: "manual",
      }
    );

    if (!response.ok) {
      return new NextResponse("PDF unavailable", {
        status: response.status >= 500 ? 502 : response.status,
      });
    }

    return new NextResponse(response.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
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
