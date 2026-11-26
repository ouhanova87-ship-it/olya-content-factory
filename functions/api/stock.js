
export async function onRequestGet({ request, env }) {
  const key = env.PIXABAY_API_KEY;
  if (!key) return json({ error: 'Не задан секрет PIXABAY_API_KEY в Cloudflare Pages.' }, 503);

  const incoming = new URL(request.url);
  const q = (incoming.searchParams.get('q') || '').trim().slice(0, 100);
  const requestedOrientation = incoming.searchParams.get('orientation') || 'vertical';

  if (!q) return json({ error: 'Укажи поисковый запрос.' }, 400);

  const orientation = ['vertical', 'horizontal', 'all'].includes(requestedOrientation)
    ? requestedOrientation : 'vertical';

  const api = new URL('https://pixabay.com/api/videos/');
  api.searchParams.set('key', key);
  api.searchParams.set('q', q);
  api.searchParams.set('safesearch', 'true');
  api.searchParams.set('per_page', '12');
  api.searchParams.set('order', 'popular');

  if (orientation !== 'all') api.searchParams.set('orientation', orientation);

  try {
    const response = await fetch(api.toString(), {
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) return json({
      error: `Pixabay вернул ошибку (${response.status}). Проверь API-ключ и лимит запросов.`
    }, 502);

    const payload = await response.json();

    const hits = (payload.hits || []).map(hit => {
      const video = hit.videos?.medium || hit.videos?.small || hit.videos?.large;
      if (!video?.url) return null;

      return {
        id: hit.id,
        tags: hit.tags || '',
        user: hit.user || '',
        width: video.width || 0,
        height: video.height || 0,
        duration: hit.duration || 0,
        previewUrl: video.url,
        downloadUrl: video.url,
        pageUrl: hit.pageURL || 'https://pixabay.com/videos/'
      };
    }).filter(Boolean);

    return json({ hits, total: payload.total || 0 });
  } catch {
    return json({ error: 'Не удалось связаться с Pixabay. Попробуй позже.' }, 502);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
