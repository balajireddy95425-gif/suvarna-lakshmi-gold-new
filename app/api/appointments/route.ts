import { COLLECTIONS, deleteDocument, setDocument } from "../../../db";
import type {
  AppointmentDocument,
  LeadDocument,
} from "../../../db/schema";

import { notifyAdmins } from "../../lib/business-notifications";
import { parseAttribution } from "../../lib/lead-attribution";
import { limitSubmission, RateLimitError } from "../../lib/rate-limit";
import { PRIMARY_BRANCH } from "../../lib/site-config";
import {
  assertSameOrigin,
  isConsentAccepted,
} from "../../lib/request-security";

import {
  cleanText,
  normalizeIndianPhone,
  safeError,
  validateEmail,
  validateName,
} from "../../lib/validation";

export async function POST(request: Request) {
  try {
    /*
     * ---------------------------------------------------------
     * 1. SECURITY
     * ---------------------------------------------------------
     */
    assertSameOrigin(request);

    const body = (await request.json()) as Record<string, unknown>;

    /*
     * Honeypot spam protection
     */
    if (cleanText(body.company)) {
      return Response.json(
        {
          success: true,
          ignored: true,
        },
        {
          status: 201,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * 2. VALIDATE CUSTOMER DATA
     * ---------------------------------------------------------
     */

    const name = validateName(body.name);

    const phone = normalizeIndianPhone(body.phone);

    const email = validateEmail(body.email);

    const requestedBranch =
      cleanText(body.branch, 80) || PRIMARY_BRANCH;

    const serviceType =
      cleanText(body.serviceType, 20).toLowerCase() === "doorstep"
        ? "doorstep"
        : "branch";

    const locality =
      cleanText(body.locality, 80) || requestedBranch;

    const goldStatus =
      cleanText(body.goldStatus, 20).toLowerCase() === "pledged"
        ? "pledged"
        : "unpledged";

    const approxWeight =
      cleanText(body.approxWeight, 30) || "Not specified";

    const appointmentDate =
      cleanText(body.appointmentDate, 10);

    const timeSlot =
      cleanText(body.timeSlot, 30);

    /*
     * Google Ads / UTM attribution
     */
    const attribution = parseAttribution(body);

    /*
     * ---------------------------------------------------------
     * 3. VALIDATE APPOINTMENT
     * ---------------------------------------------------------
     */

    const today = new Date()
      .toISOString()
      .slice(0, 10);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) ||
      appointmentDate < today
    ) {
      throw new Error(
        "Choose a valid present or future appointment date."
      );
    }

    if (!timeSlot) {
      throw new Error(
        "Select an appointment time."
      );
    }

    if (!isConsentAccepted(body.consent)) {
      throw new Error(
        "Please accept the appointment consent to continue."
      );
    }

    /*
     * Rate-limit duplicate submissions
     */
    await limitSubmission(
      request,
      phone,
      "appointment"
    );

    /*
     * ---------------------------------------------------------
     * 4. PREPARE DATA
     * ---------------------------------------------------------
     */

    const branch =
      serviceType === "doorstep"
        ? `Doorstep — ${locality}`
        : requestedBranch;

    const customerNote = [
      `Evaluation type: ${serviceType}.`,
      `Locality: ${locality}.`,
      `Gold status: ${goldStatus}.`,
      `Approximate weight: ${approxWeight}.`,
      cleanText(body.note, 300),
    ]
      .filter(Boolean)
      .join(" ");

    const leadId = crypto.randomUUID();

    const appointmentId = crypto.randomUUID();

    const now = new Date().toISOString();

    /*
     * ---------------------------------------------------------
     * 5. SAVE LEAD TO DATABASE
     * ---------------------------------------------------------
     */

    await setDocument<LeadDocument>(
      COLLECTIONS.leads,
      leadId,
      {
        id: leadId,

        name,

        phone,

        email,

        source:
          serviceType === "doorstep"
            ? "doorstep_appointment"
            : "branch_appointment",

        locality,

        itemType:
          goldStatus === "pledged"
            ? "Pledged gold"
            : "Gold evaluation",

        approxWeight,

        sellingTimeline:
          appointmentDate,

        branch,

        status:
          "appointment_scheduled",

        priority:
          goldStatus === "pledged"
            ? "urgent"
            : "high",

        assignedTo: "",

        assignedName: "",

        assignedAt: null,

        notes: customerNote,

        nextFollowUp:
          appointmentDate,

        firstContactedAt: null,

        lastContactedAt: null,

        createdAt: now,

        updatedAt: now,

        /*
         * Google Ads / UTM attribution
         */
        ...attribution,
      }
    );

    /*
     * ---------------------------------------------------------
     * 6. SAVE APPOINTMENT
     * ---------------------------------------------------------
     */

    try {
      await setDocument<AppointmentDocument>(
        COLLECTIONS.appointments,
        appointmentId,
        {
          id: appointmentId,

          leadId,

          name,

          phone,

          email,

          branch,

          appointmentDate,

          timeSlot,

          status: "pending",

          assignedTo: "",

          assignedName: "",

          customerNote,

          staffNote: "",

          createdAt: now,

          updatedAt: now,

          /*
           * Google Ads / UTM attribution
           */
          ...attribution,
        }
      );
    } catch (appointmentWriteError) {
      /*
       * If appointment creation fails,
       * remove the lead so we don't create
       * an incomplete record.
       */
      await deleteDocument(
        COLLECTIONS.leads,
        leadId
      ).catch(() => undefined);

      throw appointmentWriteError;
    }

    /*
     * ---------------------------------------------------------
     * 7. SEND LEAD TO GOOGLE SHEETS
     * ---------------------------------------------------------
     *
     * The Apps Script Web App URL must be stored in:
     *
     * GOOGLE_SHEETS_LEADS_URL
     *
     * The Apps Script itself writes into the
     * LEADS sheet/tab.
     *
     * ---------------------------------------------------------
     */

    try {
      const sheetsUrl =
        process.env.GOOGLE_SHEETS_LEADS_URL;

      if (!sheetsUrl) {
        console.error(
          "GOOGLE_SHEETS_LEADS_URL is not configured."
        );
      } else {
        const sheetResponse =
          await fetch(sheetsUrl, {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              /*
               * Basic lead information
               */
              date: now,

              name,

              phone,

              email,

              source:
                serviceType === "doorstep"
                  ? "doorstep_appointment"
                  : "branch_appointment",

              locality,

              goldStatus,

              approxWeight,

              appointmentDate,

              branch,

              status:
                "appointment_scheduled",

              priority:
                goldStatus === "pledged"
                  ? "urgent"
                  : "high",

              assignedTo: "",

              /*
               * Google Ads attribution
               */
              gclid:
                attribution.gclid || "",

              gbraid:
                attribution.gbraid || "",

              wbraid:
                attribution.wbraid || "",

              /*
               * UTM attribution
               */
              utmSource:
                attribution.utmSource || "",

              utmMedium:
                attribution.utmMedium || "",

              utmCampaign:
                attribution.utmCampaign || "",

              utmTerm:
                attribution.utmTerm || "",

              utmContent:
                attribution.utmContent || "",

              /*
               * Page information
               */
              landingPage:
                attribution.landingPage || "",

              referrer:
                attribution.referrer || "",
            }),
          });

        /*
         * Check Google Apps Script response
         */
        const sheetResponseText =
          await sheetResponse.text();

        if (!sheetResponse.ok) {
          throw new Error(
            `Google Sheets returned HTTP ${sheetResponse.status}: ${sheetResponseText}`
          );
        }

        console.log(
          "Google Sheets lead sync response:",
          sheetResponseText
        );
      }
    } catch (sheetError) {
      /*
       * IMPORTANT:
       *
       * Google Sheets failure should NOT
       * delete the lead from your database.
       */
      console.error(
        "Google Sheets lead sync failed:",
        sheetError
      );
    }

    /*
     * ---------------------------------------------------------
     * 8. NOTIFY ADMINS
     * ---------------------------------------------------------
     */

    try {
      await notifyAdmins({
        type: "appointment",

        title:
          serviceType === "doorstep"
            ? "New doorstep evaluation request"
            : "New branch evaluation request",

        message:
          `${name} (${phone}) requested ` +
          `${serviceType} evaluation in ` +
          `${locality} on ` +
          `${appointmentDate} at ${timeSlot}. ` +
          `Assign a staff follow-up.`,

        entityId:
          appointmentId,
      });
    } catch (notificationError) {
      console.error(
        "Appointment notification failed:",
        notificationError
      );
    }

    /*
     * ---------------------------------------------------------
     * 9. SUCCESS RESPONSE
     * ---------------------------------------------------------
     */

    return Response.json(
      {
        success: true,

        appointmentId,

        leadId,

        message:
          "Evaluation request received. The team will confirm availability and representative details shortly.",
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    /*
     * ---------------------------------------------------------
     * 10. ERROR RESPONSE
     * ---------------------------------------------------------
     */

    return Response.json(
      {
        error: safeError(error),
      },
      {
        status:
          error instanceof RateLimitError
            ? 429
            : 400,
      }
    );
  }
}