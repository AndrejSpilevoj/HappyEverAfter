import { publicLessonUrl } from '../lib/lesson-offers';
import { catalogLessonPath } from '../lib/lesson-payments';
import { lessonAccessStatus, lessonCatalog, lockedLesson } from '../lib/server';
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
    const pathname = new URL(request.url).pathname;
    const route = catalogRoute(pathname);
    if (route && (request.method === 'GET' || request.method === 'HEAD')) {
      const response = await lessonCatalog(request, route);
      return request.method === 'HEAD' ? new Response(null, response) : response;
    }
    const path = catalogLessonPath(pathname);
    const readPage = request.method === 'GET' || request.method === 'HEAD';
    const pageUrl = new URL(request.url);
    const staticLesson = path?.startsWith('/bandymai/') && !decodeURIComponent(pathname).replace(/\/+$/, '').endsWith('.js');
    if (path && !pathname.startsWith('/api/')) {
      const status = await lessonAccessStatus(request, path);
      if (status !== 404 && readPage && staticLesson && pathname !== publicLessonUrl(path)) {
        pageUrl.pathname = publicLessonUrl(path);
        return new Response(null, {status: 308, headers: {Location: pageUrl.toString(), 'Cache-Control': 'private, no-store'}});
      }
      if (status === 403 && (request.method === 'GET' || request.method === 'HEAD') &&
          !decodeURIComponent(pathname).replace(/\/+$/, '').endsWith('.js')) {
        return lockedLesson(request,path);
      }
      if (status !== 200) return new Response(
        status === 404 ? 'Pamoka nerasta.' : 'Šiai pamokai reikia prieigos. Atverkite /prieiga ir įveskite kodą.',
        { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" } },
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
      request = new Request(pageUrl, request);
    }
    const lessonAsset = new URL(request.url).pathname.startsWith('/bandymai/');
    const response = assets && lessonAsset && readPage
      ? await assets.fetch(request)
      : await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
    if (!path) return response;
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "private, no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};

export default worker;
