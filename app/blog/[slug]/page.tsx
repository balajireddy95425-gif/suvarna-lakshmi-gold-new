export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS, findFirst, listDocuments } from "../../../db";
import type { BlogPostDocument } from "../../../db/schema";
import { ContentShell } from "../../components/ContentShell";
import { SITE_NAME, SITE_URL } from "../../lib/site-config";

type ContentBlock =
  | { type: "h2" | "h3" | "p"; text: string }
  | { type: "ul"; items: string[] };

function contentBlocks(content: string): ContentBlock[] {
  const lines = content.replace(/\r/g, "").split("\n").map((line) => line.trim());
  const blocks: ContentBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  const flushList = () => {
    if (list.length) blocks.push({ type: "ul", items: list });
    list = [];
  };

  for (const line of lines) {
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }
    if (line.startsWith("### ")) {
      flushParagraph(); flushList(); blocks.push({ type: "h3", text: line.slice(4) }); continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph(); flushList(); blocks.push({ type: "h2", text: line.slice(3) }); continue;
    }
    if (line.startsWith("- ")) {
      flushParagraph(); list.push(line.slice(2)); continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return blocks;
}

function faqEntries(blocks: ContentBlock[]) {
  const entries: Array<{ question: string; answer: string }> = [];
  let inFaq = false;
  let current: { question: string; answer: string[] } | null = null;
  const save = () => {
    if (current?.question && current.answer.length) entries.push({ question: current.question, answer: current.answer.join(" ") });
    current = null;
  };
  for (const block of blocks) {
    if (block.type === "h2") {
      if (/frequently asked questions|^faq$/i.test(block.text)) { save(); inFaq = true; continue; }
      if (inFaq) break;
    }
    if (!inFaq) continue;
    if (block.type === "h3") { save(); current = { question: block.text, answer: [] }; continue; }
    if (current && block.type === "p") current.answer.push(block.text);
    if (current && block.type === "ul") current.answer.push(block.items.join("; "));
  }
  save();
  return entries;
}

async function publishedPost(slug: string) {
  return findFirst<BlogPostDocument>(COLLECTIONS.blogPosts, {
    filters: [
      { field: "slug", op: "==", value: slug },
      { field: "status", op: "==", value: "published" },
    ],
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) return {};
  return {
    title: { absolute: post.metaTitle || post.title },
    description: post.metaDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      url: `${SITE_URL}/blog/${post.slug}`,
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) { notFound(); throw new Error("Blog post not found."); }

  const blocks = contentBlocks(post.content);
  const faqs = faqEntries(blocks);
  const related = (await listDocuments<BlogPostDocument>(COLLECTIONS.blogPosts, {
    filters: [{ field: "status", op: "==", value: "published" }],
    orderBy: { field: "publishedAt", direction: "desc" },
    limit: 6,
  })).filter((item) => item.id !== post.id).slice(0, 3);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt,
      author: { "@type": "Organization", name: SITE_NAME },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    },
    ...(faqs.length ? [{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    }] : []),
  ];

  return <ContentShell eyebrow={post.category} title={post.title} description={post.excerpt}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <article className="guide-article blog-detail">
      <span>Published {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })} • Updated {new Date(post.updatedAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</span>
      {blocks.map((block, index) => {
        if (block.type === "h2") return <h2 key={index}>{block.text}</h2>;
        if (block.type === "h3") return <h3 key={index}>{block.text}</h3>;
        if (block.type === "ul") return <ul className="marketing-checklist" key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
        return <p key={index}>{block.text}</p>;
      })}
      <div className="blog-conversion-cta"><div><span>Need a physical evaluation?</span><h2>Review purity, net weight and the applicable rate before deciding.</h2></div><div><Link href="/#appointment" className="button button-gold">Book Evaluation</Link><Link href="/#calculator" className="button button-glass">Unlock Estimate</Link></div></div>
    </article>
    {related.length > 0 && <section className="related-guides"><h2>Related guides</h2><div className="blog-card-grid">{related.map((item) => <article className="blog-card" key={item.id}><span>{item.category}</span><h3><Link href={`/blog/${item.slug}`}>{item.title}</Link></h3><p>{item.excerpt}</p><Link href={`/blog/${item.slug}`} className="text-link">Read guide →</Link></article>)}</div></section>}
  </ContentShell>;
}
