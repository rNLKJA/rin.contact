import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { ROLES, EDUCATION } from "@/lib/career-data";
import { getAllPosts } from "@/lib/posts";
import { getSiteCounts } from "@/lib/site-counts";
import { assertProfilePage } from "@/lib/structured-data-check";
import HomeHead, { PROFILE_PAGE_SCHEMA } from "@/components/home/HomeHead";
import HomeExtras from "@/components/home/HomeExtras";
import { buildV6 } from "@/components/home/v6/content";

// English opens V6. Chinese keeps the classic homepage until V6 is translated.
// Each is its own chunk, so a visitor only loads the one they see.
const V6Home = dynamic(() => import("@/components/home/v6/V6Home"));
const ClassicHome = dynamic(() => import("@/components/home/ClassicHome"));

export default function Home({ v6, ...classic }) {
  const { locale = "en-AU" } = useRouter();
  return (
    <>
      <HomeExtras launcher={!v6} />
      <HomeHead locale={locale} />
      {v6 ? <V6Home {...v6} /> : <ClassicHome {...classic} />}
    </>
  );
}

// The glyph counters read the same data as the pages they link to (career,
// projects, coursework and the skills atlas), so the numbers can't drift.
// The explorer tiles also read live data computed at build time.
export async function getStaticProps({ locale = "en-AU" }) {
  // Fails the build if the ProfilePage loses its Person name or a valid date.
  assertProfilePage(PROFILE_PAGE_SCHEMA, "/");

  const counts = await getSiteCounts(locale);
  if (locale !== "zh-Hans") return { props: { v6: buildV6(counts), ownShell: true } };

  const posts = await getAllPosts();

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

  return {
    props: {
      glyphStats: {
        roles: ROLES.length,
        projects: counts.projects,
        demos: counts.demos,
        coursework: counts.coursework,
        skills: counts.skills,
      },
      explorerData: {
        postsByMonth,
        totalPosts,
        careerMonths,
        projectCount: counts.projects,
        roleCount: ROLES.length,
        resumeYears,
        resumeCount,
      },
    },
  };
}
