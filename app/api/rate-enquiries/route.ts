import { COLLECTIONS, findFirst, listDocuments, setDocument, updateDocument } from "../../../db";
import type { GoldRateDocument, LeadDocument, RateEnquiryDocument } from "../../../db/schema";
import { notifyAdmins } from "../../lib/business-notifications";
import { parseAttribution, populatedAttribution } from "../../lib/lead-attribution";
import { limitSubmission, RateLimitError } from "../../lib/rate-limit";
import { assertSameOrigin, isConsentAccepted } from "../../lib/request-security";
import { cleanText, normalizeIndianPhone, safeError, validateName } from "../../lib/validation";
import { PRIMARY_BRANCH } from "../../lib/site-config";

const RATE_CACHE_HEADERS = { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" };

export async function GET() {
  try {
    const rows = await listDocuments<GoldRateDocument>(COLLECTIONS.goldRates, {
      filters: [{ field: "isPublished", op: "==", value: true }],
      orderBy: { field: "pricePerGram", direction: "desc" },
      limit: 10,
    });
    return Response.json({
      rates: rows.map((row) => ({ karat: row.karat, pricePerGram: row.pricePerGram })),
      updatedAt: rows[0]?.updatedAt ?? null,
      source: rows[0]?.source || "Manual",
    }, { headers: RATE_CACHE_HEADERS });
  } catch (error) {
    console.error("GET /api/rate-enquiries failed; using emergency fallback:", error);
    return Response.json({
      rates: [],
      updatedAt: null,
      source: "Temporarily unavailable",
      fallbackActive: true,
      message: "Published gold rates are temporarily unavailable. Please contact the branch for the current rate.",
    }, {
      status: 200,
      headers: { ...RATE_CACHE_HEADERS, "X-Rate-Fallback": "true" },
    });
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = (await request.json()) as Record<string, unknown>;
    if (cleanText(body.company)) return Response.json({ success: true, ignored: true }, { status: 201 });

    const name = validateName(body.name);
    const phone = normalizeIndianPhone(body.phone);
    if (!isConsentAccepted(body.consent)) throw new Error("Please accept the enquiry consent to continue.");

    const branch = cleanText(body.branch, 80) || PRIMARY_BRANCH;
    const source = cleanText(body.source, 100) || "website_gold_rate";
    const attribution = parseAttribution(body);
    await limitSubmission(request, phone, "rate-enquiry");

    const now = new Date().toISOString();
    const enquiryId = crypto.randomUUID();
    const existing = await findFirst<LeadDocument>(COLLECTIONS.leads, {
      filters: [{ field: "phone", op: "==", value: phone }],
      orderBy: { field: "createdAt", direction: "desc" },
    });
    const leadId = existing?.id || crypto.randomUUID();

    if (existing) {
      await updateDocument(COLLECTIONS.leads, existing.id, {
        name,
        source,
        branch,
        locality: branch,
        priority: "high",
        status: existing.status === "closed" ? "new" : existing.status,
        notes: `Requested a current gold-rate follow-up.\n${existing.notes}`.slice(0, 2000),
        updatedAt: now,
        ...populatedAttribution(attribution),
      });
    } else {
      await setDocument<LeadDocument>(COLLECTIONS.leads, leadId, {
        id: leadId,
        name,
        phone,
        email: "",
        source,
        locality: branch,
        itemType: "Gold rate enquiry",
        approxWeight: "Not specified",
        sellingTimeline: "Not specified",
        branch,
        status: "new",
        priority: "high",
        assignedTo: "",
        assignedName: "",
        assignedAt: null,
        notes: "Requested a current gold-rate follow-up.",
        nextFollowUp: null,
        firstContactedAt: null,
        lastContactedAt: null,
        createdAt: now,
        updatedAt: now,
        ...attribution,
      });
    }

    await setDocument<RateEnquiryDocument>(COLLECTIONS.rateEnquiries, enquiryId, {
      id: enquiryId,
      name,
      phone,
      branch,
      source,
      consent: true,
      status: "new",
      createdAt: now,
    });

    try {
      await notifyAdmins({
        type: "rate_enquiry",
        title: "New gold-rate enquiry",
        message: `${name} (${phone}) requested a rate follow-up for ${branch}.`,
        entityId: enquiryId,
      });
    } catch (notificationError) {
      console.error("Rate enquiry notification failed:", notificationError);
    }

    return Response.json({ success: true, enquiryId, leadId, message: "Your rate enquiry is in the admin queue." }, { status: 201 });
  } catch (error) {
    console.error("POST /api/rate-enquiries failed:", error);
    return Response.json({ error: safeError(error) }, { status: error instanceof RateLimitError ? 429 : 400 });
  }
}
