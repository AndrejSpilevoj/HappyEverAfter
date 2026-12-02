import { publicLessonUrl, topics } from './lesson-offers';

export const siteOrigin = 'https://matematikabestreso.lt';
export const homeTitle = 'Matematika be streso | Matematikos pamokos ir testai';
export const homeDescription = 'Matematika 7 ir 8 klasei: vaizdo pamokos, sprendimo pavyzdžiai žingsnis po žingsnio ir testai temoms pasikartoti.';

export const lessonPages = new Map(topics.flatMap(topic => topic.lessons.map(lesson => {
  const url = publicLessonUrl(lesson.path);
  return [url, { lesson, topic }] as const;
})));

export function sitemap(active: Set<string>) {
  const paths = ['/', '/pamokos'];
  for (const topic of topics) {
    if (topic.lessons.some(lesson => active.has(lesson.path))) paths.push('/' + topic.id + '-tema');
  }
  for (const [url, { lesson }] of lessonPages) {
    if (active.has(lesson.path)) paths.push(url);
  }
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => `  <url><loc>${siteOrigin}${path}</loc></url>`).join('\n') + '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' } },
  );
}

export function rewritePublicHtml(response: Response, page: string, lesson?: { title: string; description: string }, googleAnalytics = !lesson) {
  if (!response.ok || !response.headers.get('Content-Type')?.includes('text/html')) return response;
  const tracker = `<script type="module" src="/page-analytics.js" data-page="${page}"></script>`;
  const googleTracker = googleAnalytics ? '<script type="module" src="/google-analytics-choice.js"></script>' : '';
  const rewrite = new HTMLRewriter().on('body', { element: element => { element.append(tracker + googleTracker, { html: true }); } });
  if (lesson) {
    rewrite
      .on('title', { element: element => { element.setInnerContent(lesson.title); } })
      .on('meta[name="description"], meta[name="robots"], link[rel="canonical"]', { element: element => { element.remove(); } })
      .on('head', { element: element => {
        const description = lesson.description.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
        element.append(`<meta name="description" content="${description}"><link rel="canonical" href="${siteOrigin}${page}">`, { html: true });
      } });
  }
  const transformed = rewrite.transform(response);
  const headers = new Headers(transformed.headers);
  headers.delete('Content-Length');
  headers.delete('ETag');
  headers.delete('Last-Modified');
  return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
}
