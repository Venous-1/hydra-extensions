hydra.register({
  name: "HentaiEnvy",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://hentaienvy.com/?page=${page}`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://hentaienvy.com/?page=${page}&sort=latest`);
  },

  async search(query, page = 1) {
    const url = `https://hentaienvy.com/search/?q=${encodeURIComponent(query)}&page=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);
    const items = [];

    doc.querySelectorAll(".gallery, .thumb, a[href*='/gallery/']").forEach((card) => {
      const a = card.tagName === "A" ? card : card.querySelector("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const id = href.match(/\/g\/(\d+)/)?.[1] || href.split("/").filter(Boolean).pop();
      if (!id) return;
      const img = card.querySelector("img");
      items.push({
        id,
        title: (card.querySelector(".caption, .title")?.textContent || img?.getAttribute("alt") || id).trim(),
        posterUrl: img?.getAttribute("data-src") || img?.getAttribute("src"),
        type: "manga",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://hentaienvy.com/g/${id}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);
    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    return {
      id,
      title,
      type: "manga",
      episodes: [{ id, name: "Read", number: 1 }],
    };
  },

  async getVideoStreams() {
    return [];
  },
});
