// An authenticated preview protects its static assets too. Vendor loaders may
// request credentials:"omit", which triggers an SSO redirect instead of WASM.
// Only explicitly listed same-origin GET assets may use the browser's existing
// session. Never follow redirects or forward arbitrary requests/cookies.
self.installRuntimeAssetFetch = (baseUrl, assets) => {
  const base = new URL(baseUrl, self.location.href);
  if (base.origin !== self.location.origin)
    throw Error("Runtime must be same-origin.");
  const allowed = new Set(assets.map((name) => new URL(name, base).href));
  const originalFetch = self.fetch.bind(self);
  self.fetch = async (input, init) => {
    const request = input instanceof Request ? input : null;
    const url = new URL(request ? request.url : input, base);
    if (
      url.origin !== base.origin ||
      !allowed.has(url.href) ||
      (init?.method || request?.method || "GET") !== "GET"
    )
      throw Error("Network and host files are unavailable in this runtime.");
    let response;
    try {
      response = await originalFetch(url, {
        method: "GET",
        mode: "same-origin",
        credentials: "same-origin",
        redirect: "error",
        referrerPolicy: "no-referrer",
        cache: init?.cache || request?.cache || "default",
        signal: init?.signal || request?.signal,
      });
    } catch (error) {
      if (error?.name === "AbortError") throw error;
      throw Error(
        "Could not download " +
          url.pathname.split("/").pop() +
          ". Check your connection and sign in to this deployment if it is protected, then retry.",
        { cause: error },
      );
    }
    if (response.status === 401 || response.status === 403)
      throw Error(
        "Runtime asset access denied. Sign in to this deployment and retry.",
      );
    if (!response.ok)
      throw Error(
        "Runtime asset " +
          url.pathname.split("/").pop() +
          " returned HTTP " +
          response.status +
          ".",
      );
    return response;
  };
};
