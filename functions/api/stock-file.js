
export async function onRequestGet({ request }) {
  const incoming = new URL(request.url);
  const raw = incoming.searchParams.get('url');
  if (!raw) return new Response('Не указана ссылка на видео.', { status: 400 });
  let target;
  try { target = new URL(raw); } catch { return new Response('Некорректная ссылка.', { status: 400 }); }
  const host = target.hostname.toLowerCase();
  if (target.protocol !== 'https:' || !(host === 'pixabay.com' || host.endsWith('.pixabay.com'))) {
    return new Response('Разрешены только видео с доменов Pixabay.', { status: 400 });
  }
  try {
    const upstream = await fetch(target.toString(), { headers: { 'User-Agent': 'OlyaContentFactory/0.36' } });
    if (!upstream.ok) return new Response('Pixabay не отдал видеофайл.', { status: 502 });
    const headers = new Headers();
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'video/mp4');
    headers.set('Cache-Control', 'private, max-age=300');
    headers.set('Content-Disposition', 'inline; filename="pixabay-video.mp4"');
    const length = upstream.headers.get('Content-Length');
    if (length) headers.set('Content-Length', length);
    return new Response(upstream.body, { status: 200, headers });
  } catch {
    return new Response('Ошибка загрузки видео с Pixabay.', { status: 502 });
  }
}
