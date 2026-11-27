hydra.register({
  name: "HAHO",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://haho.moe/anime?page=${page}`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://haho.moe/anime?page=${page}&sort=latest`);
  },

  async search(query, page = 1) {
    const url = `https://haho.moe/search?q=${encodeURIComponent(query)}&page=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);
    const items = [];

    doc.querySelectorAll("a[href*='/anime/'], .card, .anime-card").forEach((card) => {
      const a = card.tagName === "A" ? card : card.querySelector("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;
      const img = card.querySelector("img");
      items.push({
        id,
        title: (a.getAttribute("title") || card.querySelector(".title, h3")?.textContent || id).trim(),
        posterUrl: img?.getAttribute("src") || img?.getAttribute("data-src"),
        type: "anime",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://haho.moe/anime/${id}`;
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
    const url = `https://haho.moe/anime/${episodeId}`;
    let streams = await hydra.extractors.fromPage(url);
    return (streams || []).map((s) => ({
      ...s,
      headers: { Referer: "https://haho.moe/" },
    }));
  },
});
