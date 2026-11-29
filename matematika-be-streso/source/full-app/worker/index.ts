import { protectedLessonPath } from '../lib/lesson-payments';
import { canOpenPurchasedLesson } from '../lib/server';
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
    const payments = env as Cloudflare.Env & { LESSON_SANDBOX_ENABLED?: string; LESSON_LIVE_ENABLED?: string };
    const path = payments.LESSON_LIVE_ENABLED === 'true' || payments.LESSON_SANDBOX_ENABLED === 'true'
      ? protectedLessonPath(new URL(request.url).pathname)
      : undefined;
    if (path && !await canOpenPurchasedLesson(request, path)) {
      return new Response("Šiai pamokai reikia prieigos. Atverkite /prieiga ir įveskite kodą.", {
        status: 403, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
      });
    }
    // The Worker handles lesson requests before static asset routing.
    // Keep existing extensionless links working after checking paid access.
    const lessonUrl = new URL(request.url);
    if ((request.method === 'GET' || request.method === 'HEAD') &&
        /^\/bandymai\/[a-z0-9-]+\/?$/.test(lessonUrl.pathname) &&
        (protectedLessonPath(lessonUrl.pathname) || /^\/bandymai\/saknys\/?$/.test(lessonUrl.pathname))) {
      lessonUrl.pathname = lessonUrl.pathname.replace(/\/$/, '') + '.html';
      return new Response(null, {
        status: 307,
        headers: { Location: lessonUrl.href, 'Cache-Control': 'private, no-store' },
      });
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
    const response = await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
    if (!path) return response;
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "private, no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};

export default worker;
