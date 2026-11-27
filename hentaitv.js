hydra.register({
  name: "Hentai.tv",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://hentai.tv/page/${page}/`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://hentai.tv/page/${page}/`);
  },

  async search(query, page = 1) {
    const url = `https://hentai.tv/?s=${encodeURIComponent(query)}&paged=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll(".video-item, article, .post").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop() || href;
      const title = (a.getAttribute("title") || card.querySelector(".title, h2")?.textContent || "").trim();

      if (!title) return;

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
    const url = id.startsWith("http") ? id : `https://hentai.tv/${id}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    const description = doc.querySelector(".entry-content, .description")?.textContent?.trim() || "";

    return {
      id,
      title,
      description,
      type: "anime",
      episodes: [{ id, name: "Watch", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    const url = episodeId.startsWith("http") ? episodeId : `https://hentai.tv/${episodeId}/`;
    let streams = await hydra.extractors.fromPage(url);

    if (!streams || streams.length === 0) {
      const res = await hydra.http.get(url);
      const matches = res.body.match(/https?:\/\/[^"'\s]+\.(m3u8|mp4)[^"'\s]*/gi) || [];
      streams = matches.map((link) => ({ url: link, quality: "Auto" }));
    }

    return streams.map((s) => ({
      ...s,
      headers: { Referer: "https://hentai.tv/" },
    }));
  },
});
