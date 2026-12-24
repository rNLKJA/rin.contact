/**
 * /llms.txt: the homepage as plain text, so an AI assistant can find the facts
 * in one request. The words and numbers are the homepage's own, from
 * components/home/v6/content.js. pages/index.md.js serves it as Markdown.
 */
import { buildV6 } from "@/components/home/v6/content";
import { getSiteCounts } from "@/lib/site-counts";

export default function PlainText() {
  return null;
}

export async function getServerSideProps({ res, resolvedUrl }) {
  const { markdown } = buildV6(await getSiteCounts());
  const type = resolvedUrl.includes(".md") ? "markdown" : "plain";
  res.setHeader("Content-Type", `text/${type}; charset=utf-8`);
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=43200");
  // It is the homepage in another format, so search results should show the homepage.
  res.setHeader("Link", '<https://rin.contact/>; rel="canonical"');
  res.end(markdown);
  return { props: {} };
}
