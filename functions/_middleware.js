const HOME = "https://bupai.net/";

// This Pages project used to serve the access-key site. Its links and QR
// codes must never forward old credentials, cookies or form submissions.
export function onRequest({ request }) {
  const url = new URL(request.url);
  const read = request.method === "GET" || request.method === "HEAD";
  const destination = new URL(HOME);
  if (read && url.pathname === "/robots.txt") {
    destination.pathname = "/robots.txt";
  } else if (
    read &&
    url.hostname === "www.bupai.net" &&
    !url.searchParams.has("key") &&
    !/^\/(?:kiosk|attestation)(?:\/|$)/.test(url.pathname)
  ) {
    // Keep live www links (including invitations and password resets) working.
    destination.pathname = url.pathname;
    destination.search = url.search;
  }

  return new Response(null, {
    status: read ? 301 : 303,
    headers: {
      Location: destination.href,
      "Referrer-Policy": "no-referrer",
      "Cache-Control": read && !url.search ? "public, max-age=300" : "no-store",
    },
  });
}
