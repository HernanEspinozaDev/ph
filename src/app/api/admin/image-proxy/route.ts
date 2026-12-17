import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';
import { requireAdminApi } from '@/lib/admin-api';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const ALLOWED_HOST = 'imagenes.pasteleriahijitos.cl';

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const rawUrl = request.nextUrl.searchParams.get('url');
  if (!rawUrl) {
    return NextResponse.json({ error: 'Falta el parámetro url.' }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: 'URL inválida.' }, { status: 400 });
  }

  if (parsed.protocol !== 'https:' || parsed.hostname !== ALLOWED_HOST) {
    return NextResponse.json({ error: 'Origen no permitido.' }, { status: 400 });
  }

  const key = parsed.pathname.replace(/^\/+/, '');
  if (!key) {
    return NextResponse.json({ error: 'Ruta de imagen inválida.' }, { status: 400 });
  }

  try {
    // Try R2 binding first when available (production)
    try {
      const { env } = getRequestContext();
      if (env?.ASSETS) {
        const object = await env.ASSETS.get(key);
        if (object) {
          const buffer = await object.arrayBuffer();
          const contentType = object.httpMetadata?.contentType || 'image/webp';
          return new NextResponse(buffer, {
            status: 200,
            headers: {
              'Content-Type': contentType,
              'Cache-Control': 'private, max-age=3600',
            },
          });
        }
      }
    } catch {
      // Fallback to public HTTPS fetch (needed in local dev when local R2 is empty)
    }

    const upstream = await fetch(parsed.toString(), { cache: 'force-cache' });
    if (!upstream.ok) {
      return NextResponse.json(
        { error: `No se pudo obtener la imagen (${upstream.status}).` },
        { status: upstream.status === 404 ? 404 : 502 }
      );
    }

    const contentType = upstream.headers.get('content-type') || 'image/webp';
    if (!contentType.startsWith('image/')) {
      return NextResponse.json({ error: 'El recurso no es una imagen.' }, { status: 400 });
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Image proxy error:', error);
    return NextResponse.json({ error: 'Error al cargar la imagen.' }, { status: 500 });
  }
}
