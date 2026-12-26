import { COLLECTIONS, findFirst, getDocument, setDocument } from "../db";
import { ensureBaseData } from "../db/bootstrap";
import { hashPassword } from "../app/lib/mongodb-auth";
import type { AppointmentDocument, EstimateEnquiryDocument, LeadDocument, RateEnquiryDocument, StaffUserDocument, UserRole } from "../db/schema";

const sampleMode = process.argv.includes("--sample");
const attribution = { gclid:"", gbraid:"", wbraid:"", utmSource:"", utmMedium:"", utmCampaign:"", utmTerm:"", utmContent:"", landingPage:"/", referrer:"" };

async function ensureDemoUser(input: { email: string; name: string; role: UserRole; password: string }, now: string) {
  const email = input.email.toLowerCase();
  const existing = await findFirst<StaffUserDocument>(COLLECTIONS.users, {
    filters: [{ field: "email", op: "==", value: email }],
  });
  if (existing) return;
  const id = crypto.randomUUID();
  await setDocument<StaffUserDocument>(COLLECTIONS.users, id, {
    id,
    passwordHash: await hashPassword(input.password),
    sessionVersion: 1,
    email,
    name: input.name,
    role: input.role,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  });
}

async function createIfMissing<T extends { id: string }>(collectionName: string, id: string, document: T) {
  if (!await getDocument<T>(collectionName, id)) await setDocument(collectionName, id, document);
}

async function main() {
  await ensureBaseData();
  if (!sampleMode) {
    console.log("MongoDB production base data and initial account setup completed.");
    return;
  }

  const now = new Date();
  const iso = now.toISOString();
  const staffOneEmail = "staff1.demo@suvarnalakshmi.example";
  const staffTwoEmail = "staff2.demo@suvarnalakshmi.example";
  const demoUsers = [
    { email: "admin.demo@suvarnalakshmi.example", name: "Demo Administrator", role: "admin" as const, password: "AdminDemo@12345" },
    { email: staffOneEmail, name: "Priya Follow-up", role: "staff" as const, password: "StaffOneDemo@12345" },
    { email: staffTwoEmail, name: "Arjun Follow-up", role: "staff" as const, password: "StaffTwoDemo@12345" },
  ];
  for (const user of demoUsers) await ensureDemoUser(user, iso);

  const leads: LeadDocument[] = [
    { id: "demo-lead-contact", name: "Rahul Kumar", phone: "+91 98765 41002", email: "rahul@example.com", source: "contact_form", locality: "Andhralli Mani Road", itemType: "Jewellery", approxWeight: "10–25 g", sellingTimeline: "This week", branch: "Andhralli Mani Road", status: "contacted", priority: "normal", assignedTo: staffOneEmail, assignedName: "Priya Follow-up", assignedAt: iso, notes: "Customer asked about acceptable identity documents.", nextFollowUp: new Date(now.getTime() + 86_400_000).toISOString(), firstContactedAt: iso, lastContactedAt: iso, createdAt: iso, updatedAt: iso, ...attribution },
    { id: "demo-lead-appointment", name: "Meera Shah", phone: "+91 98765 41003", email: "meera@example.com", source: "appointment", locality: "Andhralli Mani Road", itemType: "Gold evaluation", approxWeight: "20 g", sellingTimeline: new Date(now.getTime() + 2 * 86_400_000).toISOString().slice(0, 10), branch: "Andhralli Mani Road", status: "appointment_scheduled", priority: "high", assignedTo: staffTwoEmail, assignedName: "Arjun Follow-up", assignedAt: iso, notes: "Confirm parking directions before visit.", nextFollowUp: new Date(now.getTime() + 3_600_000).toISOString(), firstContactedAt: iso, lastContactedAt: iso, createdAt: iso, updatedAt: iso, ...attribution },
  ];
  for (const lead of leads) await createIfMissing(COLLECTIONS.leads, lead.id, lead);

  const appointment: AppointmentDocument = {
    id: "demo-appointment", leadId: "demo-lead-appointment", name: "Meera Shah", phone: "+91 98765 41003", email: "meera@example.com", branch: "Andhralli Mani Road", appointmentDate: new Date(now.getTime() + 2 * 86_400_000).toISOString().slice(0, 10), timeSlot: "12:00 PM", status: "approved", assignedTo: staffTwoEmail, assignedName: "Arjun Follow-up", customerNote: "Please confirm parking availability.", staffNote: "Phone confirmation pending.", createdAt: iso, updatedAt: iso, ...attribution,
  };
  await createIfMissing(COLLECTIONS.appointments, appointment.id, appointment);

  const estimate: EstimateEnquiryDocument = {
    id: "demo-estimate", name: "Ananya Rao", phone: "+91 98765 41001", branch: "Andhralli Mani Road", locality: "Andhralli Mani Road", goldStatus: "unpledged", grossWeight: 20, stoneWeight: 1, netWeight: 19, purity: "22K", pricePerGram: 6802, estimatedValue: 129238, consent: true, status: "new", priority: "high", assignedTo: "", assignedName: "", assignedAt: null, notes: "Demo calculator unlock.", nextFollowUp: null, linkedLeadId: "", createdAt: iso, updatedAt: iso, ...attribution,
  };
  await createIfMissing(COLLECTIONS.estimateEnquiries, estimate.id, estimate);

  const enquiry: RateEnquiryDocument = { id: "demo-rate-enquiry", name: "Ananya Rao", phone: "+91 98765 41001", branch: "Andhralli Mani Road", source: "gold_estimate", consent: true, status: "new", createdAt: iso };
  await createIfMissing(COLLECTIONS.rateEnquiries, enquiry.id, enquiry);

  console.log("MongoDB sample accounts and data created idempotently.");
  console.log("Demo admin: admin.demo@suvarnalakshmi.example / AdminDemo@12345");
  console.log("Demo staff 1: staff1.demo@suvarnalakshmi.example / StaffOneDemo@12345");
  console.log("Demo staff 2: staff2.demo@suvarnalakshmi.example / StaffTwoDemo@12345");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
