hydra.register({
  name: "HentaiHaven",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://hentaihaven.xxx/page/${page}/`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://hentaihaven.xxx/page/${page}/`);
  },

  async search(query, page = 1) {
    const url = `https://hentaihaven.xxx/page/${page}/?s=${encodeURIComponent(query)}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll("article, .post, .item").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop() || href;
      const title = (a.getAttribute("title") || card.querySelector("h2, h3, .title")?.textContent || "").trim();

      if (!id || !title) return;

      items.push({
        id,
        title,
        posterUrl: img?.getAttribute("src") || img?.getAttribute("data-src"),
        type: "anime",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = id.startsWith("http") ? id : `https://hentaihaven.xxx/${id}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    const description = doc.querySelector(".entry-content, .description")?.textContent?.trim() || "";
    const poster = doc.querySelector("img")?.getAttribute("src");

    return {
      id,
      title,
      description,
      posterUrl: poster,
      type: "anime",
      episodes: [{ id, name: "Watch", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    const url = episodeId.startsWith("http") ? episodeId : `https://hentaihaven.xxx/${episodeId}/`;
    const res = await hydra.http.get(url);

    let streams = await hydra.extractors.fromPage(url);

    if (!streams || streams.length === 0) {
      const matches = res.body.match(/https?:\/\/[^"'\s]+\.(m3u8|mp4)[^"'\s]*/gi) || [];
      streams = matches.map((link) => ({
        url: link,
        quality: "Auto",
      }));
    }

    return streams.map((s) => ({
      ...s,
      headers: { Referer: "https://hentaihaven.xxx/" },
    }));
  },
});
