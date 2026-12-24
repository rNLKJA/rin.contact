/**
 * Title, description, share tags and search data for the homepage. Every
 * version of the homepage renders this, so what search engines read doesn't
 * depend on which one a visitor sees.
 */
import Head from "next/head";
import SeoHead from "@/components/seo/SeoHead";
import { CERTS } from "@/lib/career-data";
import { PROJECTS } from "@/lib/projects-data";
import { ogImageUrl } from "@/lib/og";
import { PERSON_ID, personWithout } from "@/lib/person-schema";

export const PROFILE_PAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": "https://rin.contact/#profilepage",
  url: "https://rin.contact",
  name: "Rin Huang (黄孙创宇) — Official Portfolio",
  datePublished: "2024-01-01T00:00:00+10:30",
  dateModified: "2026-12-25T00:00:00+10:30",
  // mainEntity carries the whole Person, name included. It used to be a bare
  // { "@id": ".../#person" } with no Person node on this page, which Search
  // Console reported as "Missing field 'name' (in 'mainEntity')". The other
  // #person references on this page resolve to it. No image: see personWithout.
  mainEntity: personWithout("image"),
  about: { "@id": PERSON_ID },
  // isPartOf links this page into the WebSite entity — completing the entity graph
  isPartOf: { "@id": "https://rin.contact/#website" },
  // breadcrumb cross-reference tightens the structured data graph
  breadcrumb: { "@id": "https://rin.contact/#breadcrumb" },
  // primaryImageOfPage helps Google associate the OG image with this entity in image search
  primaryImageOfPage: {
    "@type": "ImageObject",
    "@id": "https://rin.contact/#og-image",
    url: ogImageUrl({
      title: "Rin Huang",
      subtitle: "Senior Data Analyst @ SAPOL",
      section: "home",
      path: "/",
    }),
    width: 1200,
    height: 630,
    caption:
      "Rin Huang (黄孙创宇, Sunchuangyu Huang) — Senior Data Analyst & Research Software Engineer",
  },
  // significantLinks tells Google that LinkedIn/GitHub are related pages, not competitors
  significantLinks: ["https://linkedin.com/in/sunchuangyuhuang", "https://github.com/rNLKJA"],
  speakable: {
    "@type": "SpeakableSpecification",
    // V6 uses .role and .does, the classic homepage #hero-bio and .hero-role.
    cssSelector: ["h1", ".role", ".does", "#hero-bio", ".hero-role", "h2"],
  },
};

const BREADCRUMB_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": "https://rin.contact/#breadcrumb",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Rin Huang",
      item: "https://rin.contact/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Career",
      item: "https://rin.contact/career/",
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Projects",
      item: "https://rin.contact/projects/",
    },
    {
      "@type": "ListItem",
      position: 4,
      name: "Skills",
      item: "https://rin.contact/skills/",
    },
    {
      "@type": "ListItem",
      position: 5,
      name: "Contact",
      item: "https://rin.contact/#contact",
    },
  ],
};

const PROJECTS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": "https://rin.contact/#projects",
  name: "Projects by Rin Huang (Sunchuangyu Huang)",
  description: "Software, data science, and analytics projects by Rin Huang",
  author: { "@id": "https://rin.contact/#person" },
  // A project with a public GitHub repository is SoftwareSourceCode, with its
  // stack and repository. Every other project is a plain CreativeWork with the
  // stack as keywords. They used to be SoftwareApplication, a type Google only
  // accepts with offers and a rating or review, and these projects have neither.
  itemListElement: PROJECTS.map((project, index) => {
    const repository = project.link && project.link.includes("github.com") ? project.link : null;
    const stack = project.stack && project.stack.length > 0 ? project.stack : null;

    const item = {
      "@type": repository ? "SoftwareSourceCode" : "CreativeWork",
      name: project.title,
      description: project.summary,
      author: { "@id": "https://rin.contact/#person" },
    };

    if (repository) {
      if (stack) item.programmingLanguage = stack;
      item.codeRepository = repository;
    } else if (stack) {
      item.keywords = stack.join(", ");
    }

    return { "@type": "ListItem", position: index + 1, item };
  }),
};

// Built from CERTS in lib/career-data.js so the JSON-LD always lists the same
// verified credentials as /career, /cv and /resume. Issue dates are kept to the
// year (ISO 8601 allows a bare year) rather than guessing a month.
const CREDENTIAL_CATEGORY = {
  VETASSESS: "ProfessionalAssessment",
  IELTS: "LanguageAssessment",
  NAATI: "LanguageCredential",
  "University of Melbourne": "microcredential",
};

const ISSUER_URL = {
  Google: "https://google.com",
  Microsoft: "https://microsoft.com",
  Neo4j: "https://neo4j.com",
  Atlassian: "https://atlassian.com",
  GitHub: "https://github.com",
  "University of Melbourne": "https://www.unimelb.edu.au",
};

// schema.org has no `holder` property on a credential, so the link runs from
// the person instead: the #person node hasCredential each of these, the same
// shape /resume uses.
const CREDENTIALS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://rin.contact/#person",
  hasCredential: CERTS.map((c) => ({
    "@type": "EducationalOccupationalCredential",
    name: c.name,
    credentialCategory: CREDENTIAL_CATEGORY[c.issuer] || "certification",
    recognizedBy: {
      "@type": c.issuer === "University of Melbourne" ? "CollegeOrUniversity" : "Organization",
      name: c.issuer,
      ...(ISSUER_URL[c.issuer] ? { url: ISSUER_URL[c.issuer] } : {}),
    },
    ...(c.year ? { dateCreated: c.year } : {}),
  })),
};

export default function HomeHead({ locale }) {
  const isZh = locale === "zh-Hans";
  return (
    <>
      <Head>
        {/* viewport is set globally in _app.jsx */}

        {/* ── Primary meta ── */}
        <title>
          {isZh
            ? "Rin Huang (黄孙创宇) — 个人主页 | 高级数据分析师"
            : "Rin Huang (黄孙创宇) — Official Portfolio | Senior Data Analyst"}
        </title>
        <meta
          name="description"
          content={
            isZh
              ? "Rin Huang（黄孙创宇）的官方网站。现任南澳大利亚警察局（SAPOL）ASO7 高级数据分析师，曾联合创办 Mapiva，并曾任职于南澳总检察长部消费者与商业服务局（CBS）和墨尔本大学，也参与过 WEHI 和 CSIRO 的研究项目。完整的职业经历、项目成果和联系方式。"
              : "Official website of Rin Huang, ASO7 Senior Data Analyst at South Australia Police. He co-founded Mapiva and previously worked at Consumer and Business Services (Attorney-General's Department SA) and the University of Melbourne, with research projects at WEHI and CSIRO. Full career history, projects and contact. Also known as 黄孙创宇 (Huang Sunchuangyu)."
          }
        />
        <meta
          name="keywords"
          content="Rin Huang, Sunchuangyu Huang, Huang Sunchuangyu, 黄孙创宇, 黄孙 Rin, HUANG SUNCHUANGYU, Senior Data Analyst, Data Science, 高级数据分析师, 数据分析, 数据科学, 软件工程师, 澳大利亚, Research Software Engineer, Full-Stack Developer, Adelaide, South Australia Police, SAPOL, WEHI, CSIRO, Python, Machine Learning, Strategic Intelligence"
        />

        {/* ── Geo (local SEO) ── */}
        <meta name="geo.region" content="AU-SA" />
        <meta name="geo.placename" content="Adelaide, South Australia" />
        <meta name="geo.position" content="-34.9285;138.6007" />
        <meta name="ICBM" content="-34.9285, 138.6007" />

        {/* ── Profile page / breadcrumb / projects / credentials — homepage-only ── */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PROFILE_PAGE_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PROJECTS_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CREDENTIALS_SCHEMA) }}
        />
      </Head>

      <SeoHead
        title={
          isZh
            ? "Rin Huang (黄孙创宇) — 个人主页 | 高级数据分析师"
            : "Rin Huang (黄孙创宇) — Official Portfolio | Senior Data Analyst"
        }
        description={
          isZh
            ? `Rin Huang（黄孙创宇）的官方网站。南澳大利亚警察局（SAPOL）ASO7 高级数据分析师，曾联合创办 Mapiva。职业经历、项目成果、${CERTS.length} 项专业认证。亦被称为 Huang Sunchuangyu、HUANGSUNCHUANGYU。`
            : "Official website of Rin Huang, ASO7 Senior Data Analyst at South Australia Police. He co-founded Mapiva and previously worked at Consumer and Business Services (Attorney-General's Department SA) and the University of Melbourne, with research projects at WEHI and CSIRO. Full career history, projects and contact. Also known as 黄孙创宇 (Huang Sunchuangyu)."
        }
        path="/"
        ogImage={{
          title: "Rin Huang",
          subtitle: isZh ? "高级数据分析师 @ SAPOL" : "Senior Data Analyst @ SAPOL",
          section: "home",
        }}
        ogType="profile"
        ogTitle={
          isZh
            ? "Rin Huang (黄孙创宇) — 高级数据分析师 · 研究软件工程师"
            : "Rin Huang (黄孙创宇 · Huang Sunchuangyu) — Senior Data Analyst · Research Software Engineer"
        }
        ogDescription={
          isZh
            ? "Rin Huang（黄孙创宇）的个人主页。现任南澳大利亚警察局（SAPOL）ASO7 高级数据分析师。曾联合创办 Mapiva，也曾任职于南澳总检察长部消费者与商业服务局（CBS）和墨尔本大学，并参与 WEHI 和 CSIRO 的研究项目。职业经历、项目成果、技能与联系方式。"
            : "Official portfolio of Rin Huang (黄孙创宇), ASO7 Senior Data Analyst at South Australia Police. He co-founded Mapiva and previously worked at Consumer and Business Services (Attorney-General's Department SA) and the University of Melbourne, with research projects at WEHI and CSIRO. Career history, projects, skills and contact."
        }
        locale={locale}
        extraMeta={[
          { name: "twitter:site", content: "@rNLKJA" },
          { name: "twitter:creator", content: "@rNLKJA" },
          { name: "twitter:domain", content: "rin.contact" },
          { name: "twitter:label1", content: isZh ? "职位" : "Role" },
          {
            name: "twitter:data1",
            content: isZh ? "高级数据分析师 · 阿德莱德" : "Senior Data Analyst · Adelaide, SA",
          },
          { name: "twitter:label2", content: isZh ? "专长" : "Specialisation" },
          {
            name: "twitter:data2",
            content: isZh ? "数据科学 · 战略情报" : "Data Science · Strategic Intelligence",
          },
          { property: "profile:first_name", content: "Sunchuangyu" },
          { property: "profile:last_name", content: "Huang" },
          { property: "profile:username", content: "rNLKJA" },
          { property: "og:updated_time", content: "2026-12-25T00:00:00+10:30" },
          { property: "og:locale:alternate", content: isZh ? "en_AU" : "zh_CN" },
        ]}
      />
    </>
  );
}
