import { publicLessonUrl } from '../lib/lesson-offers';
import { catalogLessonPath } from '../lib/lesson-payments';
import { lessonAccessStatus, lessonCatalog, lessonSitemap, lockedLesson, api, isPublishedLesson } from '../lib/server';
import { lessonPages, rewritePublicHtml, siteOrigin } from '../lib/site-seo';
import { catalogRoute } from '../lib/lesson-catalog';
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    // Direct Cloudflare requests do not pass through the Sites identity gateway.
    // Never accept caller-supplied Sites identity headers on the standalone Worker.
    if ((env as Cloudflare.Env & { DEPLOYMENT_TARGET?: string }).DEPLOYMENT_TARGET === "cloudflare") {
      const headers = new Headers(request.headers);
      for (const name of [...headers.keys()]) {
        if (name.startsWith("oai-authenticated-user-")) headers.delete(name);
      }
      // Derive approximate location from Cloudflare, never from caller-supplied headers.
      const geo=(request as Request & {cf?:{city?:string;country?:string}}).cf;
      headers.set("x-math-geo-city",encodeURIComponent(geo?.city||"Nežinoma"));
      headers.set("x-math-geo-country",geo?.country||"XX");
      request = new Request(request, { headers });
      const requestUrl = new URL(request.url);
      if (requestUrl.hostname === "www.matematikabestreso.lt") {
        requestUrl.hostname = "matematikabestreso.lt";
        requestUrl.protocol = "https:";
        return Response.redirect(requestUrl.href, 308);
      }
      const pathname = requestUrl.pathname;
      if (pathname === "/signin-with-chatgpt") {
        return Response.redirect(new URL("/api/google/start", request.url).href, 302);
      }
      if (pathname === "/signout-with-chatgpt") {
        return Response.redirect(new URL("/", request.url).href, 302);
      }
    }
    const pageUrl = new URL(request.url);
    const pathname = pageUrl.pathname;
    const head = request.method === 'HEAD';
    const readPage = request.method === 'GET' || head;
    const finish = (response: Response) => head ? new Response(null, response) : response;
    const redirect = (path: string) => {
      pageUrl.pathname = path;
      return new Response(null, { status: 308, headers: { Location: pageUrl.href, 'Cache-Control': 'private, no-store' } });
    };
    if (readPage && pathname === '/robots.txt') {
      return finish(new Response(`User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      }));
    }
    if (readPage && pathname === '/sitemap.xml') return finish(await lessonSitemap());

    const route = catalogRoute(pathname);
    if (route && readPage) {
      const canonical = route === 'catalog' ? '/pamokos' : `/${route}-tema`;
      if (pathname !== canonical) return redirect(canonical);
      return finish(rewritePublicHtml(await lessonCatalog(request, route), canonical));
    }

    const path = lessonPages.get(pathname.replace(/\/+$/, ''))?.lesson.path ?? catalogLessonPath(pathname);
    const lessonScript = /\.js$/.test(pathname);
    const staticLesson = path?.startsWith('/bandymai/') && !lessonScript;
    const canonical = path ? publicLessonUrl(path) : undefined;
    const lessonPage = canonical ? lessonPages.get(canonical) : undefined;
    const lessonHtml = async (response: Response) => {
      if (!path || !canonical || !lessonPage) return response;
      const { lesson, topic } = lessonPage;
      const published = response.ok && await isPublishedLesson(path);
      const html = rewritePublicHtml(response, canonical, {
        title: `${lesson.title} | ${topic.grade} klasės matematika · Matematika be streso`,
        description: lesson.free
          ? `${lesson.title} – ${topic.grade} klasės matematikos pamoka su sprendimo pavyzdžiais ir testu.`
          : `${lesson.title} – ${topic.grade} klasės matematika. Peržiūrėk pamokos pavyzdžius ir išbandyk 5 užduotis.`,
      }, published);
      const headers = new Headers(html.headers);
      headers.set('Cache-Control', 'private, no-store');
      if (!published) headers.set('X-Robots-Tag', 'noindex');
      return new Response(html.body, { status: html.status, headers });
    };
    if (path && readPage && !lessonScript && canonical) {
      const status = await lessonAccessStatus(request, path);
      if (status === 404) return new Response(request.method === 'HEAD' ? null : 'Pamoka nerasta.', {
        status, headers: { 'Cache-Control': 'private, no-store' },
      });
      if (pathname !== canonical) return redirect(canonical);
      if (status === 403) return finish(await lessonHtml(await lockedLesson(new Request(request, { method: 'GET' }), path)));
      if (path.startsWith('/api/')) {
        const internalUrl = new URL(path, request.url);
        const internalRequest = new Request(internalUrl, { headers: request.headers });
        return finish(await lessonHtml(await api(internalRequest, path.slice(5).split('/'))));
      }
    } else if (path && !pathname.startsWith('/api/')) {
      const status = await lessonAccessStatus(request, path);
      if (status !== 200) return new Response(
        status === 404 ? 'Pamoka nerasta.' : 'Šiai pamokai reikia prieigos.',
        { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store' } },
      );
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    // Assets routed to the Worker first must be served through the asset binding.
    const assets = (env as Cloudflare.Env & { ASSETS?: Fetcher }).ASSETS;
    if (staticLesson && path && readPage) {
      pageUrl.pathname = path;
      request = new Request(pageUrl, { method: 'GET', headers: request.headers });
    }
    const lessonAsset = new URL(request.url).pathname.startsWith('/bandymai/');
    const response = assets && lessonAsset && readPage
      ? await assets.fetch(request)
      : await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
    if (!path) {
      if (pathname !== '/' || !(pageUrl.searchParams.has('area') || pageUrl.searchParams.has('view'))) return response;
      const headers = new Headers(response.headers);
      headers.set('X-Robots-Tag', 'noindex');
      return new Response(response.body, { status: response.status, headers });
    }
    if (staticLesson && readPage) return finish(await lessonHtml(response));
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "private, no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};

export default worker;
