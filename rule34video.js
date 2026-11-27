hydra.register({
  name: "Rule34Video",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://rule34video.com/page/${page}/`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://rule34video.com/page/${page}/`);
  },

  async search(query, page = 1) {
    const url = `https://rule34video.com/?s=${encodeURIComponent(query)}&paged=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll("article, .video-item, .post").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop() || href;
      const title = (a.getAttribute("title") || card.querySelector("h2, .title")?.textContent || "").trim();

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
    const url = id.startsWith("http") ? id : `https://rule34video.com/${id}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    return {
      id,
      title,
      type: "anime",
      episodes: [{ id, name: "Watch", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    const url = episodeId.startsWith("http") ? episodeId : `https://rule34video.com/${episodeId}/`;
    let streams = await hydra.extractors.fromPage(url);
    return streams.map((s) => ({
      ...s,
      headers: { Referer: "https://rule34video.com/" },
    }));
  },
});
