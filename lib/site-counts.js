/**
 * How much there is on the site: the numbers on the homepage, in /llms.txt and
 * in `curl rin.contact`. Each is counted from the records behind the page it
 * links to, so none of them can drift. Server only: it reads the posts folder.
 */
import en from "@/locales/en-AU.json";
import zh from "@/locales/zh-Hans.json";
import { COURSEWORK } from "@/lib/coursework-data";
import { getAllPosts } from "@/lib/posts";
import { PROJECTS } from "@/lib/projects-data";
import { buildSkillsAtlas } from "@/lib/skills-atlas";

export async function getSiteCounts(locale = "en-AU") {
  const posts = (await getAllPosts()).map(({ slug, title, date, tags }) => ({
    slug,
    title,
    date: date ?? null,
    tags: tags ?? [],
  }));
  const atlas = buildSkillsAtlas(locale, { dict: locale === "zh-Hans" ? zh : en, posts });
  return {
    projects: PROJECTS.length,
    // Projects with a live demo: the card's own, or the coursework lab it grew out of
    demos: PROJECTS.filter(
      (p) => p.demo || COURSEWORK.some((c) => c.slug === p.coursework && c.liveUrl)
    ).length,
    skills: atlas.stats.skills,
    coursework: COURSEWORK.length,
    writing: posts.length,
  };
}
