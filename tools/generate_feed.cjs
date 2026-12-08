const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const content = fs.readFileSync(path.join(root, "content.js"), "utf8");
const { links, news } = vm.runInNewContext(content + "\nportal");
const xml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
})[character]);

const feed = [`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
  <title>CogniFlow News</title><link>${xml(links.origin)}/#news</link>
  <description>Nachrichten und Veröffentlichungen aus dem CogniFlow-Förderprojekt.</description>
  <language>de</language><atom:link href="${xml(links.origin)}/feed.xml" rel="self" type="application/rss+xml"/>`];
for (const item of [...news].sort((a, b) => b.date.localeCompare(a.date))) {
  const permalink = `${links.origin}/#meldung-${item.id}`;
  feed.push(`  <item><title>${xml(item.title)}</title><link>${xml(permalink)}</link>
    <guid>${xml(permalink)}</guid><pubDate>${new Date(item.date).toUTCString()}</pubDate>
    <category>${xml(item.type)}</category><description>${xml(item.description)}</description></item>`);
}
feed.push("</channel></rss>\n");
fs.writeFileSync(path.join(root, "feed.xml"), feed.join("\n"));
