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
    doc.querySelectorAll(".gallery").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;

      items.push({
        id,
        title: (card.querySelector(".caption")?.textContent || img?.getAttribute("alt") || id).trim(),
        posterUrl: img?.getAttribute("data-src") || img?.getAttribute("src"),
        type: "manga",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://nhentai.net/g/${id}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    const description = doc.querySelector("#tags")?.textContent?.trim() || "";

    // For manga we return pages as "episodes" or handle specially
    return {
      id,
      title,
      description,
      type: "manga",
      episodes: [{ id, name: "Read", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    // Manga: return page images instead of video
    const url = `https://nhentai.net/g/${episodeId}/`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const pages = [];
    doc.querySelectorAll(".thumb-container img").forEach((img) => {
      const src = img.getAttribute("data-src") || img.getAttribute("src");
      if (src) pages.push(src.replace("t.", ".").replace("/thumb", ""));
    });

    // Hydra expects VideoSource for video. For manga you may need a custom reader.
    // This is a placeholder that returns the first page as a "stream" for testing.
    return pages.length
      ? [{ url: pages[0], quality: "Pages", headers: { Referer: "https://nhentai.net/" } }]
      : [];
  },
});
