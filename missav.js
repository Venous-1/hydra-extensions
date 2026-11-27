hydra.register({
  name: "MissAV",
  lang: "en",

  async getPopular(page = 1) {
    return this._fetchList(`https://missav.ws/dm${page > 1 ? page : ""}/`);
  },

  async getLatest(page = 1) {
    return this._fetchList(`https://missav.ws/dm${page > 1 ? page : ""}/`);
  },

  async search(query, page = 1) {
    const url = `https://missav.ws/search/${encodeURIComponent(query)}?page=${page}`;
    return this._fetchList(url);
  },

  async _fetchList(url) {
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll("div.thumbnail, .video-item, a[href*='/en/']").forEach((card) => {
      const a = card.tagName === "A" ? card : card.querySelector("a");
      if (!a) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;

      const img = card.querySelector("img") || a.querySelector("img");
      const title = (a.getAttribute("title") || card.querySelector(".title, h3")?.textContent || id).trim();

      items.push({
        id,
        title,
        posterUrl: img?.getAttribute("src") || img?.getAttribute("data-src"),
        type: "movie",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://missav.ws/en/${id}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1")?.textContent?.trim() || id;
    const description = doc.querySelector(".description, .content")?.textContent?.trim() || "";
    const poster = doc.querySelector("img")?.getAttribute("src");

    return {
      id,
      title,
      description,
      posterUrl: poster,
      type: "movie",
      episodes: [{ id, name: "Watch", number: 1 }],
    };
  },

  async getVideoStreams(episodeId) {
    const url = `https://missav.ws/en/${episodeId}`;
    const res = await hydra.http.get(url);

    let streams = await hydra.extractors.fromPage(url);

    if (!streams || streams.length === 0) {
      const matches = res.body.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/gi) || [];
      streams = matches.map((link) => ({
        url: link,
        quality: "Auto",
      }));
    }

    return streams.map((s) => ({
      ...s,
      headers: {
        Referer: "https://missav.ws/",
        "User-Agent": "Mozilla/5.0",
      },
    }));
  },
});
