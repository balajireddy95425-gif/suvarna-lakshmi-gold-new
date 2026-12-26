import { COLLECTIONS, findFirst, getDocument, setDocument, updateDocument } from ".";
import { validatePasswordStrength } from "../app/lib/password";
import { hashPassword } from "../app/lib/mongodb-auth";
import type { BlogPostDocument, BranchDocument, GoldRateDocument, StaffUserDocument, UserRole } from "./schema";
import { STARTER_BLOG_POSTS } from "./starter-blog-posts";
import { BUSINESS_HOURS, COMPANY_EMAIL, GOOGLE_MAPS_URL, PRIMARY_ADDRESS, PRIMARY_BRANCH, PRIMARY_PHONE_DISPLAY, SITE_NAME } from "../app/lib/site-config";

let bootstrapPromise: Promise<void> | null = null;

export function ensureBaseData() {
  bootstrapPromise ??= seedBaseData().catch((error) => {
    bootstrapPromise = null;
    throw error;
  });
  return bootstrapPromise;
}

async function createIfMissing<T extends { id: string }>(collectionName: string, id: string, document: T) {
  if (!await getDocument<T>(collectionName, id)) await setDocument(collectionName, id, document);
}

async function ensureInitialUser(input: { role: UserRole; name: string; email?: string; password?: string }, now: string) {
  const email = input.email?.trim().toLowerCase();
  if (!email || !input.password) return;
  const password = validatePasswordStrength(input.password);
  const existing = await findFirst<StaffUserDocument>(COLLECTIONS.users, {
    filters: [{ field: "email", op: "==", value: email }],
  });
  const passwordHash = await hashPassword(password);
  if (existing) {
    await updateDocument(COLLECTIONS.users, existing.id, {
      name: input.name.trim(),
      role: input.role,
      isActive: true,
      passwordHash,
      sessionVersion: (existing.sessionVersion || 0) + 1,
      updatedAt: now,
    });
    return;
  }
  const id = crypto.randomUUID();
  await setDocument<StaffUserDocument>(COLLECTIONS.users, id, {
    id,
    passwordHash,
    sessionVersion: 1,
    email,
    name: input.name.trim(),
    role: input.role,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  });
}

export async function seedBaseData() {
  const now = new Date().toISOString();
  const starterRates = ([
    ["24K", Number(process.env.INITIAL_GOLD_RATE_24K || 0)],
    ["22K", Number(process.env.INITIAL_GOLD_RATE_22K || 0)],
    ["18K", Number(process.env.INITIAL_GOLD_RATE_18K || 0)],
  ] as const);
  await Promise.all(starterRates.map(async ([karat, configuredRate]) => {
    const id = `gold-${karat.toLowerCase()}`;
    const hasConfiguredRate = Number.isFinite(configuredRate) && configuredRate >= 100;
    await createIfMissing<GoldRateDocument>(COLLECTIONS.goldRates, id, {
      id,
      karat,
      pricePerGram: hasConfiguredRate ? Math.round(configuredRate) : 0,
      marketPricePerGram: null,
      adjustmentPercent: 100,
      source: hasConfiguredRate ? "Configured initial rate" : "Awaiting admin or GoldAPI rate",
      isAutomatic: false,
      isPublished: hasConfiguredRate,
      updatedBy: "system",
      updatedAt: now,
    });
  }));

  const branchId = "andhralli-mani-road";
  await createIfMissing<BranchDocument>(COLLECTIONS.branches, branchId, {
    id: branchId,
    name: `${PRIMARY_BRANCH} Branch`,
    slug: branchId,
    address: PRIMARY_ADDRESS,
    phone: PRIMARY_PHONE_DISPLAY,
    email: COMPANY_EMAIL,
    businessHours: BUSINESS_HOURS,
    mapsUrl: GOOGLE_MAPS_URL,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  await Promise.all(STARTER_BLOG_POSTS.map(async (post, index) => {
    const publishedAt = new Date(Date.parse(now) - index * 86_400_000).toISOString();
    await createIfMissing<BlogPostDocument>(COLLECTIONS.blogPosts, post.slug, {
      id: post.slug,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      category: "Gold Education",
      status: "published",
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
    });
  }));

  const initialUsers = [
    { role: "admin" as const, name: process.env.INITIAL_ADMIN_NAME || `${SITE_NAME} Admin`, email: process.env.INITIAL_ADMIN_EMAIL, password: process.env.INITIAL_ADMIN_PASSWORD },
    { role: "staff" as const, name: process.env.INITIAL_STAFF_1_NAME || "Staff One", email: process.env.INITIAL_STAFF_1_EMAIL, password: process.env.INITIAL_STAFF_1_PASSWORD },
    { role: "staff" as const, name: process.env.INITIAL_STAFF_2_NAME || "Staff Two", email: process.env.INITIAL_STAFF_2_EMAIL, password: process.env.INITIAL_STAFF_2_PASSWORD },
  ];
  for (const initialUser of initialUsers) await ensureInitialUser(initialUser, now);
}
