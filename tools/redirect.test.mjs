import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/_middleware.js";

const home = "https://bupai.net/";
const legacy = "bup-local-info.pages.dev";
for (const [method, source, target] of [
  ["GET", legacy + "/", home],
  ["HEAD", legacy + "/sites/2/?key=example", home],
  ["GET", legacy + "/index.html?from=search", home],
  ["GET", legacy + "/robots.txt", home + "robots.txt"],
  ["GET", "www.bupai.net/", home],
  ["GET", "www.bupai.net/?key=sample", home],
  ["GET", "www.bupai.net/kiosk/checkin", home],
  ["GET", "www.bupai.net/invite/example?lang=ko", home + "invite/example?lang=ko"],
  ["GET", "www.bupai.net/login", home + "login"],
  ["POST", legacy + "/?key=example", home],
  ["POST", "www.bupai.net/old", home],
]) {
  test(method + " " + source, async () => {
    const request = new Request("https://" + source, { method });
    const response = await onRequest({ request });
    assert.equal(response.status, method === "POST" ? 303 : 301);
    assert.equal(response.headers.get("location"), target);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.equal(response.headers.has("set-cookie"), false);
    if (source.includes("?") || method === "POST") {
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
  });
}
