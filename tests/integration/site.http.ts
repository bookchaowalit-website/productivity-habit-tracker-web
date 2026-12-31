import { expect, test, type APIRequestContext } from "@playwright/test";
import { send } from "../http";
const tool = (request: APIRequestContext, name: string, args?: object) =>
  send(request, "/api/mcp", { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });

// The built server as a whole: what one route says another must serve.

test("every page the sitemap lists is served, and robots.txt points to that sitemap", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  const sitemapAt = /^Sitemap:\s*(\S+)$/im.exec(robots)?.[1];
  expect(sitemapAt).toBeTruthy();
  const served = await request.get(new URL(sitemapAt!).pathname);
  expect(served.status()).toBe(200);
  const pages = [...(await served.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(pages.length).toBeGreaterThan(0);
  for (const page of pages) {
    expect(new URL(page).origin, page).toBe(new URL(sitemapAt!).origin);
    expect((await request.get(new URL(page).pathname)).status(), page).toBe(200);
  }
});

test("every script, style, font and share picture the home page names is served", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/(?:_next|fonts)\/[^"]+)"/g)].map((match) => match[1]))];
  expect(assets.some((asset) => asset.split("?")[0].endsWith(".js"))).toBe(true);
  expect(assets.some((asset) => asset.split("?")[0].endsWith(".css"))).toBe(true);
  for (const asset of assets) {
    const response = await request.get(asset.replaceAll("&amp;", "&"));
    expect(response.status(), asset).toBe(200);
    if (asset.startsWith("/fonts/")) expect(response.headers()["cache-control"], asset).toContain("immutable");
  }

  const picture = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
  expect(picture).toBeTruthy();
  const shown = new URL(picture!.replaceAll("&amp;", "&"));
  const response = await request.get(shown.pathname + shown.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/");
});

test("the lanes the MCP tool names are the ones the page serves, and the streak rule answers for them", async ({ request }) => {
  const lanes = (await (await tool(request, "get_starter_lanes")).json()).result.lanes as { name: string }[];
  const html = await (await request.get("/")).text();
  for (const { name } of lanes) expect(html, name).toContain(name);
  const streak = async (checked: string[]) =>
    (await (await tool(request, "streak", { checked, today: "2026-03-11" })).json()).result.streak;
  expect(await streak(["2026-03-09", "2026-03-10", "2026-03-11"])).toBe(3);
  expect(await streak(["2026-03-08"])).toBe(0);
});
