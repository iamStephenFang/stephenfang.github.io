const SITE_ORIGIN = "https://stephenfang.me";
const INCREMENT = `
  INSERT INTO article_views (post_id, views) VALUES (?, 1)
  ON CONFLICT(post_id) DO UPDATE SET views = views + 1
  RETURNING views
`;

function isLocal(url) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

function allowedOrigin(origin, url) {
  if (origin === SITE_ORIGIN) return true;
  return Boolean(
    origin &&
    isLocal(url) &&
    /^http:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(origin)
  );
}

function isPostId(id) {
  return (
    !!id &&
    id.length <= 512 &&
    /^\/[\p{L}\p{M}\p{N}._~-]+(?:\/[\p{L}\p{M}\p{N}._~-]+)*$/u.test(id) &&
    id.split("/").every(segment => segment !== "." && segment !== "..")
  );
}

export default {
  /** @param {Request} request @param {Env} env */
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (!allowedOrigin(origin, url)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const json = (body, status = 200) =>
      Response.json(body, { headers, status });

    if (url.pathname !== "/views") return json({ error: "Not found" }, 404);
    if (request.method !== "POST")
      return json({ error: "Method not allowed" }, 405);

    const postId = url.searchParams.get("post");
    if (!isPostId(postId)) return json({ error: "Invalid post ID" }, 400);

    try {
      const ip = request.headers.get("CF-Connecting-IP") ?? "local";
      const { success } = await env.RATE_LIMIT.limit({ key: ip });
      if (!success) return json({ error: "Too many requests" }, 429);

      const result = await env.DB.prepare(INCREMENT).bind(postId).first();
      return json({ views: result.views });
    } catch {
      return json({ error: "View count unavailable" }, 503);
    }
  },
};
