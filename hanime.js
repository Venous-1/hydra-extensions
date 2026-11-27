hydra.register({
  name: "Hanime",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://hanime.tv/browse/trending?page=${page}`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://hanime.tv/browse/recent?page=${page}`);
  },

  async search(query, page = 1) {
    const url = `https://hanime.tv/search?query=${encodeURIComponent(query)}&page=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];

    // Current layout
    doc.querySelectorAll(".video-item-container").forEach((card) => {
      const link = card.querySelector("a.video-link, a");
      const titleEl = card.querySelector(".title");
      const img = card.querySelector("img.main-thumb, img");

      if (!link) return;

      const href = link.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;

      items.push({
        id,
        title: (titleEl?.textContent || link.getAttribute("title") || "").trim(),
        posterUrl: img?.getAttribute("src") || img?.getAttribute("data-src"),
        type: "anime",
      });
    });

    // Fallback for older layout
    if (items.length === 0) {
      doc.querySelectorAll("a[href*='/videos/hentai/']").forEach((a) => {
        const href = a.getAttribute("href") || "";
        const id = href.split("/").filter(Boolean).pop();
        const img = a.querySelector("img");
        if (!id) return;

        items.push({
          id,
          title: (a.getAttribute("title") || img?.getAttribute("alt") || "").trim(),
          posterUrl: img?.getAttribute("src") || img?.getAttribute("data-src"),
          type: "anime",
        });
      });
    }

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://hanime.tv/videos/hentai/${id}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1, .video-title")?.textContent?.trim() || id;
    const description = doc.querySelector(".video-description, .description, .synopsis")?.textContent?.trim() || "";
    const poster = doc.querySelector("img.main-thumb, .poster img, img")?.getAttribute("src");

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
    const url = `https://hanime.tv/videos/hentai/${episodeId}`;
    const res = await hydra.http.get(url);

    let streams = await hydra.extractors.fromPage(url);

    if (!streams || streams.length === 0) {
      const matches = res.body.match(/https?:\/\/[^"'\s]+\.(m3u8|mp4)[^"'\s]*/gi) || [];
      streams = matches.map((link) => ({
        url: link,
        quality: link.includes("1080") ? "1080p" : link.includes("720") ? "720p" : "Auto",
      }));
    }

    return streams.map((s) => ({
      ...s,
      headers: {
        Referer: "https://hanime.tv/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    }));
  },
});
