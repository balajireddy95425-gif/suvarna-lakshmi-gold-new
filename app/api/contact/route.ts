import { COLLECTIONS, setDocument } from "../../../db";
import type { LeadDocument } from "../../../db/schema";
import { notifyAdmins } from "../../lib/business-notifications";
import { parseAttribution } from "../../lib/lead-attribution";
import { limitSubmission, RateLimitError } from "../../lib/rate-limit";
import { assertSameOrigin, isConsentAccepted } from "../../lib/request-security";
import { cleanText, normalizeIndianPhone, safeError, validateEmail, validateName } from "../../lib/validation";
import { PRIMARY_BRANCH } from "../../lib/site-config";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = await request.json() as Record<string, unknown>;
    if (cleanText(body.company)) return Response.json({ success: true, ignored: true }, { status: 201 });

    const name = validateName(body.name);
    const phone = normalizeIndianPhone(body.phone);
    const email = validateEmail(body.email);
    const message = cleanText(body.message, 600);
    const locality = cleanText(body.locality, 80) || cleanText(body.branch, 80) || PRIMARY_BRANCH;
    const itemType = cleanText(body.itemType, 60) || "Not specified";
    const approxWeight = cleanText(body.approxWeight, 40) || "Not specified";
    const sellingTimeline = cleanText(body.sellingTimeline, 60) || "Not specified";
    const attribution = parseAttribution(body);

    if (!message) throw new Error("Tell us how we can help.");
    if (!isConsentAccepted(body.consent)) throw new Error("Please accept the enquiry consent to continue.");
    await limitSubmission(request, phone, "contact");

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const priority: LeadDocument["priority"] = sellingTimeline.toLowerCase().includes("today") ? "urgent" : sellingTimeline === "Not specified" ? "normal" : "high";
    const notes = [
      `Customer enquiry: ${message}`,
      `Locality: ${locality}.`,
      `Item type: ${itemType}.`,
      `Approximate weight: ${approxWeight}.`,
      `Selling timeline: ${sellingTimeline}.`,
    ].join(" ");

    await setDocument<LeadDocument>(COLLECTIONS.leads, id, {
      id,
      name,
      phone,
      email,
      source: cleanText(body.source, 100) || "contact_form",
      locality,
      itemType,
      approxWeight,
      sellingTimeline,
      branch: locality,
      status: "new",
      priority,
      assignedTo: "",
      assignedName: "",
      assignedAt: null,
      notes,
      nextFollowUp: null,
      firstContactedAt: null,
      lastContactedAt: null,
      createdAt: now,
      updatedAt: now,
      ...attribution,
    });

    try {
      await notifyAdmins({
        type: "contact",
        title: "New website enquiry",
        message: `${name} (${phone}) submitted a ${itemType} enquiry from ${locality}.`,
        entityId: id,
      });
    } catch (notificationError) {
      console.error("Contact notification failed:", notificationError);
    }

    return Response.json({ success: true, leadId: id, message: "Thanks. Your enquiry is with our admin team for assignment." }, { status: 201 });
  } catch (error) {
    return Response.json({ error: safeError(error) }, { status: error instanceof RateLimitError ? 429 : 400 });
  }
}
