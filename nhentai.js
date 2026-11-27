hydra.register({
  name: "nhentai",
  lang: "en",

  async getPopular(page = 1) {
    const url = `https://nhentai.net/?page=${page}`;
    let debug = "";

    try {
      const res = await hydra.http.get(url);
      const title = (res.body.match(/<title>(.*?)<\/title>/i) || [])[1] || "no title";
      const hasGallery = res.body.includes("gallery");
      const hasCloudflare = res.body.includes("Just a moment") || res.body.includes("Cloudflare") || res.body.includes("challenge");

      debug = [
        "Status: " + res.status,
        "Title: " + title,
        "Length: " + res.body.length,
        "Has gallery: " + hasGallery,
        "Cloudflare: " + hasCloudflare,
        "Preview: " + res.body.slice(0, 300).replace(/\s+/g, " ")
      ].join(" | ");
    } catch (err) {
      debug = "ERROR: " + (err.message || err);
    }

    // Return the debug info as a fake item so you can see it in the UI
    return {
      items: [{
        id: "debug",
        title: debug,
        type: "manga"
      }],
      hasNext: false
    };
  },

  async getLatest() { return this.getPopular(); },
  async search() { return this.getPopular(); },

  async getDetails() {
    return { id: "debug", title: "debug", episodes: [] };
  },

  async getVideoStreams() { return []; }
});
