// Hanime extension for Hydra
// Place this file in your repository folder

hydra.register({
  name: "Hanime",
  lang: "en",
  nsfw: true,

  async getPopular(page = 1) {
    const url = `https://hanime.tv/browse/trending?page=${page}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll(".card").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a || !img) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;

      items.push({
        id,
        title: img.getAttribute("alt") || a.textContent.trim(),
        posterUrl: img.getAttribute("src") || img.getAttribute("data-src"),
        type: "anime",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getLatest(page = 1) {
    const url = `https://hanime.tv/browse/recent?page=${page}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll(".card").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a || !img) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;

      items.push({
        id,
        title: img.getAttribute("alt") || a.textContent.trim(),
        posterUrl: img.getAttribute("src") || img.getAttribute("data-src"),
        type: "anime",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async search(query, page = 1) {
    const url = `https://hanime.tv/search?q=${encodeURIComponent(query)}&page=${page}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const items = [];
    doc.querySelectorAll(".card").forEach((card) => {
      const a = card.querySelector("a");
      const img = card.querySelector("img");
      if (!a || !img) return;

      const href = a.getAttribute("href") || "";
      const id = href.split("/").filter(Boolean).pop();
      if (!id) return;

      items.push({
        id,
        title: img.getAttribute("alt") || a.textContent.trim(),
        posterUrl: img.getAttribute("src") || img.getAttribute("data-src"),
        type: "anime",
      });
    });

    return { items, hasNext: items.length > 0 };
  },

  async getDetails(id) {
    const url = `https://hanime.tv/videos/hentai/${id}`;
    const res = await hydra.http.get(url);
    const doc = hydra.html(res.body, res.url);

    const title = doc.querySelector("h1")?.textContent.trim() || id;
    const description = doc.querySelector(".video-description")?.textContent.trim() || "";
    const poster = doc.querySelector(".video-player img, .poster img")?.getAttribute("src");

    // Hanime usually has only one "episode"
    return {
      id,
      title,
      description,
      posterUrl: poster,
      type: "anime",
      episodes: [
        {
          id: id,
          name: "Watch",
          number: 1,
        },
      ],
    };
  },

  async getVideoStreams(episodeId) {
    const url = `https://hanime.tv/videos/hentai/${episodeId}`;
    const res = await hydra.http.get(url);

    // Try the built-in extractors first
    let streams = await hydra.extractors.fromPage(url);

    if (!streams || streams.length === 0) {
      // Fallback: look for m3u8 or mp4 in the page
      const matches = res.body.match(/https?:\/\/[^"'\s]+\.(m3u8|mp4)[^"'\s]*/gi) || [];
      streams = matches.map((link) => ({
        url: link,
        quality: link.includes("1080") ? "1080p" : link.includes("720") ? "720p" : "Auto",
        headers: {
          Referer: "https://hanime.tv/",
          "User-Agent": "Mozilla/5.0",
        },
      }));
    }

    // Always add proper headers
    return streams.map((s) => ({
      ...s,
      headers: {
        ...(s.headers || {}),
        Referer: "https://hanime.tv/",
      },
    }));
  },
});