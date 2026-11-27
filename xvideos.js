hydra.register({
  name: "XVideos",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://www.xvideos.com/?p=${page - 1}`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://www.xvideos.com/new/${page}`);
  },

  async search(query, page = 1) {
    const url = `https://www.xvideos.com/?k=${encodeURIComponent(query)}&p=${page - 1}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll(".thumb-block").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop()?.split(".")[0] || href;
      const title = (card.querySelector(".title a")?.textContent || a.getAttribute("title") || "").trim();

      items.push({
        id,
        title,
        posterUrl: img?.getAttribute("data-src") || img?.getAttribute("src"),
        type: "movie",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://www.xvideos.com/video.${id}/`;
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
    const url = `https://www.xvideos.com/video.${episodeId}/`;
    let streams = await hydra.extractors.fromPage(url);
    return streams.map((s) => ({
      ...s,
      headers: { Referer: "https://www.xvideos.com/" },
    }));
  },
});
