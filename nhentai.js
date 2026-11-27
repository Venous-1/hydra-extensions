hydra.register({
  name: "nhentai",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://nhentai.net/?page=${page}`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://nhentai.net/?page=${page}`);
  },

  async search(query, page = 1) {
    const url = `https://nhentai.net/search/?q=${encodeURIComponent(query)}&page=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];

    // Main selector used by nhentai
    doc.querySelectorAll("div.gallery").forEach((gallery) => {
      const a = gallery.querySelector("a");
      const img = gallery.querySelector("img");
      const caption = gallery.querySelector(".caption");

      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.match(/\/g\/(\d+)/)?.[1];
      if (!id) return;

      items.push({
        id,
        title: (caption?.textContent || img?.getAttribute("alt") || id).trim(),
        posterUrl: img?.getAttribute("data-src") || img?.getAttribute("src"),
        type: "manga",
      });
    });

    return { items, hasNext: items.length >= 20 };
  },

  async getDetails(id) {
    const url = `https://nhentai.net/g/${id}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1, h2")?.textContent?.trim() || id;

    return {
      id,
      title,
      type: "manga",
      episodes: [{ id, name: "Read", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    // Placeholder for manga pages
    return [];
  },
});
