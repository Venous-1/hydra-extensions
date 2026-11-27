hydra.register({
  name: "nhentai",
  lang: "en",

  async getPopular(page = 1) {
    const url = `https://nhentai.net/?page=${page}`;
    const res = await hydra.http.get(url);

    // Debug output
    console.log("=== NHENTAI DEBUG ===");
    console.log("URL:", url);
    console.log("Status:", res.status);
    console.log("Title:", (res.body.match(/<title>(.*?)<\/title>/i) || [])[1]);
    console.log("Body length:", res.body.length);
    console.log("Has 'gallery' class:", res.body.includes("gallery"));
    console.log("Has Cloudflare:", res.body.includes("Just a moment") || res.body.includes("Cloudflare") || res.body.includes("challenge"));
    console.log("First 800 chars:", res.body.slice(0, 800));

    return { items: [], hasNext: false };
  },

  async getLatest() { return this.getPopular(); },
  async search() { return this.getPopular(); },
  async getDetails() { return { id: "test", title: "test", episodes: [] }; },
  async getVideoStreams() { return []; },
});
