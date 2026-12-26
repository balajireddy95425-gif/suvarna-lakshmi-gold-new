import { COLLECTIONS, getMongoDb } from "../db";
import type { AttributionFields, EstimateEnquiryDocument, EstimateStatus, LeadDocument } from "../db/schema";

const deleteLegacy = process.argv.includes("--delete-legacy");
const db = await getMongoDb();
const leads = db.collection<Partial<LeadDocument> & { id: string }>(COLLECTIONS.leads);
const estimates = db.collection<EstimateEnquiryDocument>(COLLECTIONS.estimateEnquiries);
const appointments = db.collection(COLLECTIONS.appointments);

const legacy = await leads.find({ source: { $in: ["gold_estimate", "pledged_gold_estimate"] } }).toArray();
const emptyAttribution: AttributionFields = {
  gclid: "", gbraid: "", wbraid: "", utmSource: "", utmMedium: "", utmCampaign: "",
  utmTerm: "", utmContent: "", landingPage: "", referrer: "",
};

function numberFrom(text: string, pattern: RegExp) {
  const value = text.match(pattern)?.[1]?.replace(/,/g, "");
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function mappedStatus(status: LeadDocument["status"] | undefined): EstimateStatus {
  if (status === "converted") return "converted";
  if (status === "qualified") return "qualified";
  if (status === "appointment_scheduled" || status === "appointment_confirmed" || status === "branch_visited") return "appointment_scheduled";
  if (status === "not_qualified" || status === "duplicate" || status === "spam" || status === "closed") return status;
  if (status === "contacted" || status === "interested") return "contacted";
  return "new";
}

let created = 0;
let alreadyPresent = 0;
let deleted = 0;
let retainedForAppointments = 0;
let skipped = 0;

for (const lead of legacy) {
  const notes = lead.notes || "";
  const purity = (notes.match(/\b(18K|22K|24K)\b/i)?.[1]?.toUpperCase() || "") as EstimateEnquiryDocument["purity"];
  const grossWeight = numberFrom(notes, /gross\s+([\d.,]+)\s*g/i) || numberFrom(lead.approxWeight || "", /([\d.,]+)/);
  const stoneWeight = numberFrom(notes, /stones\/non-gold\s+([\d.,]+)\s*g/i);
  const netWeight = numberFrom(notes, /estimated net\s+([\d.,]+)\s*g/i) || Math.max(0, grossWeight - stoneWeight);
  const pricePerGram = numberFrom(notes, /published rate\s+₹?\s*([\d,]+)/i);
  const estimatedValue = numberFrom(notes, /indicative value\s+₹?\s*([\d,]+)/i) || Math.round(netWeight * pricePerGram);
  const locality = notes.match(/Locality:\s*([^\.]+)/i)?.[1]?.trim() || lead.locality || lead.branch || "Basaveshwara Nagar";
  const parsedGoldStatus = notes.match(/Gold status:\s*(pledged|unpledged)/i)?.[1]?.toLowerCase();
  const goldStatus: EstimateEnquiryDocument["goldStatus"] = parsedGoldStatus === "pledged" || lead.source === "pledged_gold_estimate" ? "pledged" : "unpledged";

  if (!lead.name || !lead.phone || !["18K", "22K", "24K"].includes(purity) || grossWeight <= 0 || netWeight <= 0 || pricePerGram <= 0 || estimatedValue <= 0) {
    console.warn(`Skipped ${lead.id}: legacy notes did not contain a complete estimate.`);
    skipped += 1;
    continue;
  }

  const estimateId = `legacy-${lead.id}`;
  const exists = await estimates.findOne({ id: estimateId }, { projection: { _id: 1 } });
  if (!exists) {
    const createdAt = lead.createdAt || new Date().toISOString();
    await estimates.insertOne({
      id: estimateId,
      name: lead.name,
      phone: lead.phone,
      branch: lead.branch || locality,
      locality,
      goldStatus,
      grossWeight,
      stoneWeight,
      netWeight,
      purity,
      pricePerGram,
      estimatedValue,
      consent: true,
      status: mappedStatus(lead.status),
      priority: lead.priority || "high",
      assignedTo: lead.assignedTo || "",
      assignedName: lead.assignedName || "",
      assignedAt: lead.assignedAt || null,
      notes: `Migrated from legacy Leads queue. ${notes}`.slice(0, 2000),
      nextFollowUp: lead.nextFollowUp || null,
      linkedLeadId: "",
      createdAt,
      updatedAt: lead.updatedAt || createdAt,
      ...emptyAttribution,
      gclid: lead.gclid || "",
      gbraid: lead.gbraid || "",
      wbraid: lead.wbraid || "",
      utmSource: lead.utmSource || "",
      utmMedium: lead.utmMedium || "",
      utmCampaign: lead.utmCampaign || "",
      utmTerm: lead.utmTerm || "",
      utmContent: lead.utmContent || "",
      landingPage: lead.landingPage || "",
      referrer: lead.referrer || "",
    });
    created += 1;
  } else {
    alreadyPresent += 1;
  }

  if (deleteLegacy) {
    const linkedAppointment = await appointments.findOne({ leadId: lead.id }, { projection: { _id: 1 } });
    if (linkedAppointment) {
      retainedForAppointments += 1;
      console.warn(`Retained legacy lead ${lead.id}: an appointment still references it.`);
    } else {
      await leads.deleteOne({ id: lead.id });
      deleted += 1;
    }
  }
}

console.log(JSON.stringify({ scanned: legacy.length, created, alreadyPresent, skipped, deleted, retainedForAppointments, deleteLegacy }, null, 2));
process.exit(0);
