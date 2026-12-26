export const revalidate = 3600;
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { COLLECTIONS, listDocuments } from "../../db";
import type { BlogPostDocument } from "../../db/schema";
import { ContentShell } from "../components/ContentShell";

export const metadata: Metadata = {
  title: "Gold Selling Guides & Purity Education",
  description: "Helpful guides about gold purity, karat, valuation and preparing for a transparent gold evaluation in Bangalore.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await listDocuments<BlogPostDocument>(COLLECTIONS.blogPosts, {
    filters: [{ field: "status", op: "==", value: "published" }],
    orderBy: { field: "publishedAt", direction: "desc" },
  });

  return <ContentShell eyebrow="Gold knowledge center" title="Clear gold education for better decisions." description="Understand purity, valuation and the branch process before you choose to sell.">
    <div className="blog-card-grid">
      {posts.map((post) => <article className="blog-card" key={post.id}>
        <span>{post.category} • Updated {new Date(post.updatedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
        <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
        <p>{post.excerpt}</p>
        <Link href={`/blog/${post.slug}`} className="text-link">Read full guide →</Link>
      </article>)}
    </div>
    {!posts.length && <section className="guide-article"><h2>Guides are being prepared.</h2><p>Please check back soon or contact the branch for help with a gold evaluation.</p></section>}
  </ContentShell>;
}
