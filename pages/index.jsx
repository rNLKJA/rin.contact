import { useRouter } from "next/router";
import { ROLES, EDUCATION } from "@/lib/career-data";
import { PROJECTS } from "@/lib/projects-data";
import { COURSEWORK } from "@/lib/coursework-data";
import { getAllPosts } from "@/lib/posts";
import { buildSkillsAtlas } from "@/lib/skills-atlas";
import en from "@/locales/en-AU.json";
import zh from "@/locales/zh-Hans.json";
import { assertProfilePage } from "@/lib/structured-data-check";
import HomeHead, { PROFILE_PAGE_SCHEMA } from "@/components/home/HomeHead";
import HomeExtras from "@/components/home/HomeExtras";
import ClassicHome from "@/components/home/ClassicHome";

export default function Home(props) {
  const { locale = "en-AU" } = useRouter();
  return (
    <>
      <HomeExtras />
      <HomeHead locale={locale} />
      <ClassicHome {...props} />
    </>
  );
}

// The glyph counters read the same data as the pages they link to (career,
// projects, coursework and the skills atlas), so the numbers can't drift.
// The explorer tiles also read live data computed at build time.
export async function getStaticProps({ locale = "en-AU" }) {
  // Fails the build if the ProfilePage loses its Person name or a valid date.
  assertProfilePage(PROFILE_PAGE_SCHEMA, "/");

  const posts = (await getAllPosts()).map(({ slug, title, date, tags }) => ({
    slug,
    title,
    date: date ?? null,
    tags: tags ?? [],
  }));
  const dict = locale === "zh-Hans" ? zh : en;
  const atlas = buildSkillsAtlas(locale, { dict, posts });

  // Compute postsByMonth for the explorer (last 6 months)
  const postsByMonth = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const count = posts.filter((p) => {
      if (!p.date) return false;
      const pDate = new Date(p.date);
      return pDate.getFullYear() === year && pDate.getMonth() === month;
    }).length;
    postsByMonth.push(count);
  }

  // Compute careerMonths for the explorer (last 12 months of role activity)
  const careerMonths = [];
  const ORIGIN_YEAR = 2023;
  const MONTHS_BACK = 12;
  const startMonth = (now.getFullYear() - ORIGIN_YEAR) * 12 + now.getMonth() - MONTHS_BACK;
  const endMonth = (now.getFullYear() - ORIGIN_YEAR) * 12 + now.getMonth();

  for (let m = startMonth; m <= endMonth; m++) {
    const hasRole = ROLES.some((role) => {
      const roleStart = new Date(role.start);
      const roleEnd = role.end ? new Date(role.end) : now;
      const roleStartMonth = (roleStart.getFullYear() - ORIGIN_YEAR) * 12 + roleStart.getMonth();
      const roleEndMonth = (roleEnd.getFullYear() - ORIGIN_YEAR) * 12 + roleEnd.getMonth();
      return m >= roleStartMonth && m <= roleEndMonth;
    });
    careerMonths.push(hasRole);
  }

  // Build resume year strip: 2019-2026, mark years with role or degree starts
  const currentYear = now.getFullYear();
  const resumeYears = [];
  for (let year = 2019; year <= currentYear; year++) {
    const hasRole = ROLES.some((r) => new Date(r.start).getFullYear() === year);
    const hasDegree = EDUCATION.some((e) => {
      const yearRange = e.year.split("–");
      const startYear = parseInt(yearRange[0]);
      return startYear === year;
    });
    resumeYears.push({ year, hasEntry: hasRole || hasDegree });
  }

  // Total resume count: roles + degrees
  const resumeCount = ROLES.length + EDUCATION.length;

  // Total published posts
  const totalPosts = posts.length;

  // Projects with a live demo: the card's own, or the coursework lab it grew out of
  const demos = PROJECTS.filter(
    (p) => p.demo || COURSEWORK.some((c) => c.slug === p.coursework && c.liveUrl)
  ).length;

  return {
    props: {
      glyphStats: {
        roles: ROLES.length,
        projects: PROJECTS.length,
        demos,
        coursework: COURSEWORK.length,
        skills: atlas.stats.skills,
      },
      explorerData: {
        postsByMonth,
        totalPosts,
        careerMonths,
        projectCount: PROJECTS.length,
        roleCount: ROLES.length,
        resumeYears,
        resumeCount,
      },
    },
  };
}
