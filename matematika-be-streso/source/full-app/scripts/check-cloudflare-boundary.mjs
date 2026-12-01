// Exercise the actual Worker request boundary with only framework dependencies stubbed.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile(new URL("../worker/index.ts", import.meta.url), "utf8");
const isolated = source.replace(/^import .*$/gm, "").replaceAll("import.meta.env.DEV", "false");
const { outputText } = ts.transpileModule(isolated, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
});
const stubs = `
const catalogRoute = pathname => pathname === '/pamokos' ? 'catalog' : undefined;
const lessonCatalog = async () => new Response('catalog');
const catalogLessonPath = pathname => ['/bandymai/lesson.html','/bandymai/lesson.js','/pamokos/lesson'].includes(pathname) ? '/bandymai/lesson' : undefined;
const publicLessonUrl = () => '/pamokos/lesson';
const lessonAccessStatus = async request => request.headers.has('oai-authenticated-user-id') ? 200 : request.headers.has('published-fixture') ? 403 : 404;
const lockedLesson = async () => new Response('teaser');
const handler = { fetch: async request => Response.json(Object.fromEntries(request.headers)) };
const runWithConnectorBinding = (binding, callback) => callback();
`;
const { default: worker } = await import("data:text/javascript;base64," + Buffer.from(stubs + outputText).toString("base64"));
const forged = {
  "OAI-Authenticated-User-Email": "andrej.spilevoj@gmail.com",
  "oai-authenticated-user-id": "forged-owner",
  "oai-authenticated-user-full-name": "forged",
  cookie: "math_session=student-cookie",
};
const request = () => new Request("https://example.com/api/me", { headers: forged });
const standalone = await worker.fetch(request(), { DEPLOYMENT_TARGET: "cloudflare" }, {});
const headers = await standalone.json();
assert.equal(headers["oai-authenticated-user-email"], undefined);
assert.equal(headers["oai-authenticated-user-id"], undefined);
assert.equal(headers["oai-authenticated-user-full-name"], undefined);
assert.equal(headers.cookie, "math_session=student-cookie");
for (const path of ["/signin-with-chatgpt", "/signout-with-chatgpt"]) {
  const response = await worker.fetch(new Request("https://example.com" + path), { DEPLOYMENT_TARGET: "cloudflare" }, {});
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), path==="/signin-with-chatgpt"?"https://example.com/api/google/start":"https://example.com/");
}
const sites = await worker.fetch(request(), {}, {});
assert.equal((await sites.json())["oai-authenticated-user-id"], "forged-owner");
console.log("Cloudflare boundary: forged identity stripped, student cookies preserved, teacher sign-in redirects to server-side Google authorization, Sites path preserved.");

const catalog = await worker.fetch(new Request("https://example.com/pamokos"), {}, {});
assert.equal(await catalog.text(), "catalog");
const hidden = await worker.fetch(new Request("https://example.com/bandymai/lesson.html", {headers: forged}), {DEPLOYMENT_TARGET:"cloudflare"}, {});
assert.equal(hidden.status, 404);
assert.equal(hidden.headers.get("cache-control"), "private, no-store");

const published = {headers:{"published-fixture":"yes"}};
const redirected = await worker.fetch(new Request("https://example.com/bandymai/lesson.html", published), {}, {});
assert.equal(redirected.status, 308);
assert.equal(redirected.headers.get("location"), "https://example.com/pamokos/lesson");
const locked = await worker.fetch(new Request("https://example.com/pamokos/lesson", published), {}, {});
assert.equal(await locked.text(), "teaser");
const lockedScript = await worker.fetch(new Request("https://example.com/bandymai/lesson.js", {headers:{"published-fixture":"yes"}}), {}, {});
assert.equal(lockedScript.status, 403);
