hydra.register({
  name: "MissAV Live",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://missav.live/dm${page > 1 ? page : ""}/`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://missav.live/dm${page > 1 ? page : ""}/`);
  },

  async search(query, page = 1) {
    const url = `https://missav.live/search/${encodeURIComponent(query)}?page=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);
    const items = [];

    doc.querySelectorAll(".thumbnail, .video-item, a[href*='/en/']").forEach((card) => {
      const a = card.tagName === "A" ? card : card.querySelector("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;
      const img = card.querySelector("img");
      items.push({
        id,
        title: (a.getAttribute("title") || card.querySelector(".title")?.textContent || id).trim(),
        posterUrl: img?.getAttribute("src") || img?.getAttribute("data-src"),
        type: "movie",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://missav.live/en/${id}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);
    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    return {
      id,
      title,
      type: "movie",
      episodes: [{ id, name: "Watch", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    const url = `https://missav.live/en/${episodeId}`;
    let streams = await hydra.extractors.fromPage(url);
    return (streams || []).map((s) => ({
      ...s,
      headers: { Referer: "https://missav.live/" },
    }));
  },
});
