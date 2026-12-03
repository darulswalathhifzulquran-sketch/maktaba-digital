
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ volumeId: string }> }
) {
  const { volumeId } = await context.params;

  if (!/^[1-9]\d*$/.test(volumeId)) {
    return new NextResponse('Invalid volume ID', { status: 400 });
  }

  const session = request.cookies.get('sessionid')?.value;

  if (!session) {
    return new NextResponse('Admin login required', { status: 401 });
  }

  const backend = 'http://backend:8000';

  try {
    const response = await fetch(
      `${backend}/api/v1/admin/volumes/${volumeId}/pdf/`,
      {
        method: 'GET',
        headers: {
          Cookie: `sessionid=${session}`,
        },
        cache: 'no-store',
        redirect: 'manual',
      }
    );

    if (!response.ok) {
      return new NextResponse(
        'PDF unavailable or access denied',
        {
          status: response.status >= 500 ? 502 : response.status,
        }
      );
    }

    const headers = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="book.pdf"',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
    });

    return new NextResponse(response.body, {
      status: 200,
      headers,
    });
  } catch {
    return new NextResponse('Backend unavailable', { status: 502 });
  }
}
