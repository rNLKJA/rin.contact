import React from "react";
import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import SeoHead from "@/components/seo/SeoHead";
import PostCard from "@/components/blog/PostCard";
import ShareButtons from "@/components/blog/ShareButtons";
import ReadingProgress from "@/components/blog/ReadingProgress";
import BackToTop from "@/components/ui/BackToTop";
import AuthorBio from "@/components/blog/AuthorBio";
import PostCover from "@/components/covers/PostCover";
import { useI18n } from "@/contexts/I18nContext";
import { getPostBySlug, getPostSlugs, getAllPosts } from "@/lib/posts";
import { ogImageUrl, ogPath } from "@/lib/og";
import { formatAsOf, schemaDateTime } from "@/lib/career-format";

const NewsletterSignup = dynamic(() => import("@/components/blog/NewsletterSignup"), {
  ssr: false,
});

// Most posts are English only. Without a Chinese version (posts/zh-Hans/), the
// /zh-Hans/ page renders the same English post inside the zh-Hans chrome, so it opens
// with this note. The note is bilingual on purpose and identical in every locale, so
// it lives here rather than in locales.
const ENGLISH_ONLY_NOTE = { zh: "本文仅有英文版", en: "This post is available in English only" };

export default function BlogPost({ post, relatedPosts = [] }) {
  const { t, locale = "en-AU" } = useI18n();
  const isZh = locale === "zh-Hans";
  // The post's own language: Chinese only on a zh-Hans page with a Chinese version.
  const inChinese = post?.lang === "zh-Hans";
  const englishInZh = isZh && !inChinese;

  if (!post) {
    return (
      <div className="max-w-[700px] mx-auto px-6 md:px-12 py-24">
        <p className="text-sm text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A]">
          {t("blog.postNotFound")}
        </p>
        <Link href="/blog" className="text-sm text-accent-ink hover:underline mt-4 inline-block">
          ← {t("blog.backToBlog")}
        </Link>
      </div>
    );
  }

  const postUrl = `https://rin.contact${inChinese ? "/zh-Hans" : ""}/blog/${post.slug}/`;

  const formattedDate = !post.date
    ? null
    : inChinese
      ? formatAsOf(post.date, "zh-Hans")
      : new Date(post.date).toLocaleDateString("en-AU", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

  // Structured data wants a full date-time with an offset, not the bare
  // "2026-06-24" a post's front matter holds. A post has one date, so it serves
  // as both published and modified. schemaDateTime() throws on any other
  // format, which fails the build instead of shipping a bad date.
  const publishedAt = post.date ? schemaDateTime(post.date) : undefined;

  // Per-post Open Graph card: until now blog posts shared with no image at all,
  // which kills engagement on LinkedIn/X. Build the branded card from the post's
  // own title + description, and reuse the same URL for the BlogPosting image so
  // the post is eligible for image-rich search results and Google Discover.
  // The card reuses the post's 2C cover: the numbers it plots sit beside the title.
  const ogImage = {
    title: post.title,
    subtitle: post.description || "Notes by Rin Huang",
    section: "blog",
    post: post.slug,
  };
  // The same URL SeoHead builds for og:image, path and locale included.
  const ogImageSrc = ogImageUrl({ ...ogImage, path: ogPath(`/blog/${post.slug}/`, locale) });

  return (
    <>
      <SeoHead
        title={`${post.title} — Rin Huang · rin.contact`}
        description={post.description || "Blog post by Rin Huang"}
        path={`/blog/${post.slug}/`}
        ogType="article"
        ogTitle={post.title}
        ogDescription={post.description}
        ogImage={ogImage}
        locale={locale}
      />

      <Head>
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Rin Huang — Blog RSS Feed"
          href="/blog/feed.xml"
        />
        {/* BlogPosting structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              description: post.description || "",
              image: ogImageSrc,
              datePublished: publishedAt,
              dateModified: publishedAt,
              inLanguage: post.lang,
              author: {
                "@type": "Person",
                name: "Rin Huang",
                url: "https://rin.contact",
                sameAs: "https://www.linkedin.com/in/sunchuangyuhuang/",
              },
              publisher: {
                "@type": "Person",
                name: "Rin Huang",
                url: "https://rin.contact",
              },
              url: postUrl,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": postUrl,
              },
              ...(post.tags?.length > 0 && { keywords: post.tags.join(", ") }),
            }),
          }}
        />
        {/* Breadcrumb schema for blog posts */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "@id": `${postUrl}#breadcrumb`,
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
                  name: "Blog",
                  item: "https://rin.contact/blog/",
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: post.title,
                  item: postUrl,
                },
              ],
            }),
          }}
        />
      </Head>

      <ReadingProgress />
      <BackToTop />

      <article className="max-w-[700px] mx-auto px-6 md:px-12 py-24">
        {/* Back link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-xs tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A] hover:text-black dark:hover:text-white transition-colors duration-200 mb-12"
        >
          ← {t("blog.backToBlog")}
        </Link>

        {englishInZh && (
          <p
            role="note"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 border border-[#E0E0E0] dark:border-[#3D3D3D] px-4 py-3 mb-10 text-xs text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A]"
          >
            <span className="block w-1.5 h-1.5 bg-[#FF3C3C]" aria-hidden="true" />
            <span>{ENGLISH_ONLY_NOTE.zh}</span>
            <span aria-hidden="true">/</span>
            <span lang="en-AU">{ENGLISH_ONLY_NOTE.en}</span>
          </p>
        )}

        {/* Post header */}
        <header className="mb-10">
          <p className="flex items-center gap-2.5 text-[11px] tracking-[0.3em] uppercase text-accent-ink mb-5">
            <span className="block w-2 h-2 bg-[#FF3C3C]" aria-hidden="true" />
            {t("blog.sectionLabel")}
          </p>
          <h1
            lang={englishInZh ? "en-AU" : undefined}
            className="text-3xl md:text-4xl font-semibold tracking-tight mb-4 text-black dark:text-white"
          >
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {formattedDate && (
              <time dateTime={post.date} className="text-[#6B6B6B] dark:text-[#9A9A9A] font-mono">
                {formattedDate}
              </time>
            )}
            {post.readingTime && (
              <span className="flex items-center gap-3 text-[#6B6B6B] dark:text-[#9A9A9A] font-mono">
                <span
                  className="w-1 h-1 rounded-full bg-[#CCCCCC] dark:bg-[#3D3D3D]"
                  aria-hidden="true"
                />
                {post.readingTime} {t("blog.minRead")}
              </span>
            )}
            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#E0E0E0] dark:border-[#3D3D3D] px-2 py-0.5 text-[10px] tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* 2C cover: the post's own numbers in dots, a drawn scene, or its outline */}
        <PostCover
          slug={post.slug}
          cover={post.cover}
          lang={post.lang}
          eager
          className="mb-10 border border-[#E0E0E0] dark:border-[#3D3D3D]"
        />

        {/* Post content — an English post inside the zh-Hans page is marked as
            English for screen readers */}
        <div
          lang={englishInZh ? "en-AU" : undefined}
          className="prose prose-base max-w-none
                     prose-headings:text-black dark:prose-headings:text-white
                     prose-a:text-[#FF3C3C] prose-a:no-underline hover:prose-a:underline
                     prose-strong:text-black dark:prose-strong:text-white
                     prose-code:text-[#FF3C3C] prose-code:bg-[#F5F5F5] dark:prose-code:bg-[#1A1A1A] prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs
                     prose-pre:bg-[#F5F5F5] dark:prose-pre:bg-[#0D0D0D] prose-pre:border prose-pre:border-[#E0E0E0] dark:prose-pre:border-[#2A2A2A]
                     prose-blockquote:border-l-[#FF3C3C] prose-blockquote:text-[#7A7A7A] dark:prose-blockquote:text-[#9A9A9A]
                     prose-li:text-[#3D3D3D] dark:prose-li:text-[#6B6B6B] dark:text-[#9A9A9A]
                     prose-p:text-[#3D3D3D] dark:prose-p:text-[#6B6B6B] dark:text-[#9A9A9A]
                     prose-p:mb-5
                     leading-relaxed"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />

        {/* Share — turn a reader who liked the post into reach for the writing */}
        <ShareButtons url={postUrl} title={post.title} />

        {/* Author card — a reader who finished the essay is a warm lead; show
            who wrote it and a direct path to work with him */}
        <AuthorBio />

        {/* Read next — topically related posts keep the reader in the work
            (surfaces the clusters) instead of dead-ending */}
        {relatedPosts.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#E0E0E0] dark:border-[#3D3D3D]">
            <p className="flex items-center gap-2.5 text-[10px] tracking-[0.3em] uppercase text-accent-ink mb-5">
              <span className="block w-2 h-2 bg-[#FF3C3C]" aria-hidden="true" />
              {t("blog.readNext")}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedPosts.map((p) => (
                <PostCard key={p.slug} {...p} />
              ))}
            </div>
          </div>
        )}

        {/* Newsletter signup */}
        <NewsletterSignup />

        {/* Footer */}
        <div className="mt-8 pt-8 border-t border-[#E0E0E0] dark:border-[#3D3D3D]">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-xs tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A] hover:text-black dark:hover:text-white transition-colors duration-200"
          >
            ← {t("blog.backToAllPosts")}
          </Link>
        </div>
      </article>
    </>
  );
}

// Build every post for every locale in the i18n config. Without the locale
// entries Next only generates the default locale, so /zh-Hans/blog/<slug>/ was a
// 404 even though /zh-Hans/blog/ links to it. The zh page renders the Chinese version,
// or the English post inside the zh-Hans chrome (see ENGLISH_ONLY_NOTE).
export async function getStaticPaths({ locales = ["en-AU"] }) {
  const slugs = getPostSlugs();
  const paths = locales.flatMap((locale) => slugs.map((slug) => ({ params: { slug }, locale })));
  return { paths, fallback: false };
}

export async function getStaticProps({ params, locale }) {
  const post = await getPostBySlug(params.slug, locale);
  const all = await getAllPosts(locale);

  // Surface topically related posts rather than just the chronologically-next
  // one: score every other post by how many tags it shares with this one, then
  // break ties by recency. This steers readers along the clusters (e.g. the
  // statistical-honesty posts, or the Signal pieces). Falls back to the most
  // recent posts when there is no tag overlap, so there are always suggestions.
  const tagSet = new Set(post?.tags || []);
  const relatedPosts = all
    .filter((p) => p.slug !== params.slug)
    .map((p) => ({ p, shared: (p.tags || []).filter((tag) => tagSet.has(tag)).length }))
    .sort((a, b) => b.shared - a.shared || new Date(b.p.date) - new Date(a.p.date))
    .slice(0, 2)
    .map((s) => s.p);

  return { props: { post, relatedPosts } };
}
