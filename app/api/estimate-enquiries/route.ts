import { COLLECTIONS, findFirst, getDocument, setDocument, updateDocument } from "../../../db";
import type { EstimateEnquiryDocument, GoldRateDocument } from "../../../db/schema";
import { notifyAdmins } from "../../lib/business-notifications";
import { parseAttribution, populatedAttribution } from "../../lib/lead-attribution";
import { limitSubmission, RateLimitError } from "../../lib/rate-limit";
import { assertSameOrigin, isConsentAccepted } from "../../lib/request-security";
import { cleanText, normalizeIndianPhone, safeError, validateName } from "../../lib/validation";
import { PRIMARY_BRANCH } from "../../lib/site-config";

const ALLOWED_PURITY = new Set(["18K", "22K", "24K"]);
const ALLOWED_STATUS = new Set(["pledged", "unpledged"]);
const currency = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = (await request.json()) as Record<string, unknown>;
    if (cleanText(body.company)) return Response.json({ success: true, ignored: true }, { status: 201 });

    // Contact details are deliberately validated before the rate/value is returned.
    const name = validateName(body.name);
    const phone = normalizeIndianPhone(body.phone);
    if (!isConsentAccepted(body.consent)) throw new Error("Please accept the estimate follow-up consent to unlock the value.");

    const grossWeight = Number(body.weight);
    const stoneWeight = Number(body.stoneWeight || 0);
    const purity = cleanText(body.purity, 3).toUpperCase();
    const locality = cleanText(body.locality, 80) || PRIMARY_BRANCH;
    const goldStatusInput = cleanText(body.goldStatus, 20).toLowerCase();
    const goldStatus = ALLOWED_STATUS.has(goldStatusInput) ? goldStatusInput as "pledged" | "unpledged" : "unpledged";
    const branch = cleanText(body.branch, 80) || locality;
    const attribution = parseAttribution(body);

    if (!Number.isFinite(grossWeight) || grossWeight <= 0 || grossWeight > 100000) throw new Error("Enter a valid gross gold weight.");
    if (!Number.isFinite(stoneWeight) || stoneWeight < 0 || stoneWeight >= grossWeight) throw new Error("Stone or non-gold weight must be lower than the gross weight.");
    if (!ALLOWED_PURITY.has(purity)) throw new Error("Select a valid gold purity.");

    await limitSubmission(request, phone, "estimate");
    const publishedRate = await findFirst<GoldRateDocument>(COLLECTIONS.goldRates, {
      filters: [
        { field: "karat", op: "==", value: purity },
        { field: "isPublished", op: "==", value: true },
      ],
    });
    if (!publishedRate) throw new Error("The selected gold rate is temporarily unavailable.");

    const netWeight = grossWeight - stoneWeight;
    const estimatedValue = Math.round(netWeight * publishedRate.pricePerGram);
    const now = new Date().toISOString();
    const requestedEnquiryId = cleanText(body.enquiryId, 100);
    const existingEstimate = requestedEnquiryId
      ? await getDocument<EstimateEnquiryDocument>(COLLECTIONS.estimateEnquiries, requestedEnquiryId)
      : null;
    const canUpdateExisting = Boolean(existingEstimate && existingEstimate.phone === phone);
    const enquiryId = canUpdateExisting ? requestedEnquiryId : crypto.randomUUID();
    const notes = [
      `Estimate unlocked for ${purity}.`,
      `Gross ${grossWeight} g; stones/non-gold ${stoneWeight} g; estimated net ${netWeight.toFixed(1)} g.`,
      `Locality: ${locality}. Gold status: ${goldStatus}.`,
      "Final value remains subject to physical purity and net-weight verification.",
    ].join(" ");

    if (canUpdateExisting && existingEstimate) {
      await updateDocument(COLLECTIONS.estimateEnquiries, enquiryId, {
        name,
        branch,
        locality,
        goldStatus,
        grossWeight,
        stoneWeight,
        netWeight,
        purity,
        pricePerGram: publishedRate.pricePerGram,
        estimatedValue,
        consent: true,
        priority: goldStatus === "pledged" || grossWeight >= 25 ? "urgent" : existingEstimate.priority,
        notes: `${notes} ${existingEstimate.notes}`.slice(0, 2000),
        updatedAt: now,
        ...populatedAttribution(attribution),
      });
    } else {
      await setDocument<EstimateEnquiryDocument>(COLLECTIONS.estimateEnquiries, enquiryId, {
        id: enquiryId,
        name,
        phone,
        branch,
        locality,
        goldStatus,
        grossWeight,
        stoneWeight,
        netWeight,
        purity: purity as EstimateEnquiryDocument["purity"],
        pricePerGram: publishedRate.pricePerGram,
        estimatedValue,
        consent: true,
        status: "new",
        priority: goldStatus === "pledged" || grossWeight >= 25 ? "urgent" : "high",
        assignedTo: "",
        assignedName: "",
        assignedAt: null,
        notes,
        nextFollowUp: null,
        linkedLeadId: "",
        createdAt: now,
        updatedAt: now,
        ...attribution,
      });
    }

    try {
      await notifyAdmins({
        type: "estimate_enquiry",
        title: goldStatus === "pledged" ? "New pledged-gold estimate unlock" : "New gold estimate unlock",
        message: `${name} (${phone}) unlocked ${purity} / ${netWeight.toFixed(1)} g estimate for ${locality}: ${currency(estimatedValue)}.`,
        entityId: enquiryId,
      });
    } catch (notificationError) {
      console.error("Admin notification failed:", notificationError);
    }

    return Response.json({
      success: true,
      enquiryId,
      pricePerGram: publishedRate.pricePerGram,
      netWeight,
      estimatedValue,
      message: "Estimate unlocked. The team can follow up from the separate Estimates queue.",
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/estimate-enquiries failed:", error);
    return Response.json({ error: safeError(error) }, { status: error instanceof RateLimitError ? 429 : 400 });
  }
}
