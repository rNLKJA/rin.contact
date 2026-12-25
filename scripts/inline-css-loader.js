/**
 * Webpack loader for components/home/v6/styles.data.js (wired up in
 * next.config.js). It swaps the placeholder for v6.css as a string, without its
 * comments and indents, so the stylesheet stays a normal CSS file to edit.
 */
const { readFileSync } = require("node:fs");
const path = require("node:path");

module.exports = function inlineCssLoader() {
  const file = path.join(path.dirname(this.resourcePath), "v6.css");
  this.addDependency(file);
  const css = readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
  return `export default ${JSON.stringify(css)};\n`;
};
