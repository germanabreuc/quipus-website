const fs = require("fs");
const path = require("path");

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

module.exports = function (eleventyConfig) {
  // Static passthrough
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({ "nuestros-podcasts.html": "nuestros-podcasts/index.html" });

  // nuestros-podcasts.html se reemplaza completo y no trae el ícono de pestaña.
  // Se agrega aquí, en la copia publicada, para no tener que editar ese archivo.
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    const pagina = path.join(dir.output, "nuestros-podcasts", "index.html");
    if (!fs.existsSync(pagina)) return;
    const html = fs.readFileSync(pagina, "utf8");
    if (/<link[^>]+rel=["']?(shortcut )?icon/i.test(html)) return;
    const icono = [
      '<link rel="icon" href="/assets/img/logos/favicon.ico" sizes="16x16 32x32 48x48">',
      '<link rel="icon" type="image/png" href="/assets/img/logos/favicon.png" sizes="192x192">',
      '<link rel="apple-touch-icon" href="/assets/img/logos/apple-touch-icon.png">',
      ].join("\n");
    fs.writeFileSync(pagina, html.replace(/<\/head>/i, (cierre) => `${icono}\n${cierre}`));
  });

  eleventyConfig.addCollection("blogPosts", function (collectionApi) {
    // Más reciente primero. Usa page.date (siempre es un objeto Date en Eleventy),
    // así funciona igual si la fecha viene como texto o como fecha del CMS.
    return collectionApi.getFilteredByGlob("src/blog/*.md").sort((a, b) => b.date - a.date);
  });

  eleventyConfig.addCollection("descargables", function (collectionApi) {
    return collectionApi.getFilteredByGlob("src/descargables/*.md");
  });

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  eleventyConfig.addFilter("readableDate", (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
