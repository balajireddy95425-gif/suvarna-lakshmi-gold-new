export type MarketingFaq = { question: string; answer: string };

export type ServiceContent = {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  intro: string;
  highlights: string[];
  process: string[];
  faqs: MarketingFaq[];
};

export type AreaContent = {
  slug: string;
  area: string;
  title: string;
  description: string;
  isBranch: boolean;
  availability: string;
  localNote: string;
  kannadaSummary: string;
  nearbyAreas: string[];
};

export const SERVICES: ServiceContent[] = [
  {
    slug: "sell-gold-bengaluru",
    eyebrow: "Sell gold in Bangalore",
    title: "Sell Gold in Bangalore with Transparent Valuation",
    description: "Looking to sell gold in Bangalore? Review tested purity, eligible net weight, the published buying rate and clearly explained deductions before deciding.",
    intro: "Suvarna Lakshmi Gold Buyers provides a no-obligation gold evaluation at its Andhralli Mani Road location, with doorstep appointments subject to confirmation in selected Bangalore service areas. The process explains the tested purity, eligible net gold weight, applicable published rate and any deductions before a final decision is made.",
    highlights: ["Visible weight and purity testing", "Published indicative buying rates with update time", "Eligible net gold weight explained", "Clear deduction breakdown", "Evaluation at Andhralli Mani Road, Bangalore", "No obligation to accept the valuation"],
    process: ["Check the latest published indicative buying rate", "Book a Bangalore branch or confirmed doorstep evaluation", "Review the gross weight and eligible net gold weight", "See the purity result and applicable rate", "Review the final calculation before deciding"],
    faqs: [
      { question: "How is my gold value calculated?", answer: "The valuation uses physically tested purity, eligible net gold weight and the applicable published buying rate, with stones or other non-gold components explained separately where relevant." },
      { question: "Is the website estimate the final offer?", answer: "No. The website estimate is indicative. Final value is confirmed only after physical purity testing and eligible net-weight verification." },
      { question: "Can broken or old gold jewellery be evaluated?", answer: "Yes. Old or broken jewellery can be evaluated, subject to ownership verification, physical testing and the eligible net gold content." },
      { question: "Do I have to sell after testing?", answer: "No. You can review the explained valuation and decide without obligation." },
      { question: "Which documents should I carry?", answer: "Carry a valid government-issued photo ID and any ownership, purchase or pledge documents relevant to your transaction." },
      { question: "Where is Suvarna Lakshmi Gold Buyers located?", answer: "Suvarna Lakshmi Gold Buyers is located on Andhralli Mani Road, Bangalore. Call to confirm business hours and open directions from the branch page before travelling." },
    ],
  },
  {
    slug: "release-pledged-gold-bengaluru",
    eyebrow: "Pledged-gold assistance",
    title: "Understand the Process to Release Pledged Gold in Bangalore",
    description: "Get a clear explanation of settlement, valuation and next steps before taking a decision about pledged jewellery.",
    intro: "Pledged-gold cases need careful verification. Suvarna Lakshmi Gold Buyers can discuss the lender, outstanding amount, jewellery details and appointment options before any transaction is considered.",
    highlights: ["Private, respectful consultation", "Lender and outstanding amount captured clearly", "Valuation explained before a decision", "No fear-based or pressure selling"],
    process: ["Share the lender and approximate outstanding amount", "Confirm the appointment and required documents", "Review the settlement and valuation path", "Proceed only after written confirmation"],
    faqs: [
      { question: "Can every pledged-gold case be completed?", answer: "No. Eligibility depends on the lender, ownership, documents, outstanding amount and operational verification." },
      { question: "Should I share loan documents online?", answer: "Share only the minimum details needed for an initial call. Sensitive documents should be handled through the verified process explained by the team." },
    ],
  },
  {
    slug: "doorstep-gold-buyer-bengaluru",
    eyebrow: "Selected Bangalore service areas",
    title: "Book a Verified Doorstep Gold Evaluation in Bangalore",
    description: "Request a convenient home evaluation in selected areas, subject to staff availability and verification.",
    intro: "Doorstep service is positioned as a service area—not a fake branch. The team confirms representative details, appointment timing and the evaluation process before the visit.",
    highlights: ["Representative details shared before arrival", "Appointment confirmation and locality check", "No-obligation evaluation", "Branch option remains available"],
    process: ["Choose doorstep service in the booking form", "Enter your Bangalore locality", "Receive confirmation and representative details", "Review the valuation before accepting"],
    faqs: [
      { question: "Is doorstep service available everywhere in Bangalore?", answer: "Availability depends on locality, timing, staff capacity and operational verification. The team confirms the appointment before travel." },
      { question: "How do I verify the representative?", answer: "Match the name, phone number and staff details sent in the appointment confirmation before allowing the evaluation to begin." },
    ],
  },
  {
    slug: "sell-old-gold-jewellery",
    eyebrow: "Old jewellery valuation",
    title: "Sell Old Gold Jewellery with a Clear Net-Weight Calculation",
    description: "Understand how purity, stones, non-gold parts and net gold weight affect the final valuation.",
    intro: "The headline gold rate is not the same as the final jewellery value. Suvarna Lakshmi Gold Buyers explains gross weight, estimated non-gold weight, tested purity and the rate applied.",
    highlights: ["Gross and net weight explained", "Stone and non-gold components identified", "Purity test shown clearly", "Indicative rate and value unlocked after verified contact details"],
    process: ["Enter gross weight in the calculator", "Subtract estimated stones or non-gold weight", "Select the expected karat", "Confirm the result through physical testing"],
    faqs: [
      { question: "Are stones paid at the gold rate?", answer: "No. Stones and non-gold parts are normally excluded from the net gold calculation and should be explained separately." },
      { question: "Can old or damaged jewellery be evaluated?", answer: "Yes, subject to ownership verification and physical purity testing." },
    ],
  },
  {
    slug: "sell-gold-coins-bars",
    eyebrow: "Coins and bars",
    title: "Sell Gold Coins and Bars in Bangalore after Purity Verification",
    description: "Book an evaluation for gold coins or bars and review the tested purity, weight and applied rate.",
    intro: "Coins and bars may carry markings or certificates, but the final buying decision still depends on physical verification and the documented process.",
    highlights: ["Weight shown on a precision scale", "Purity verified before valuation", "Certificate details recorded when available", "Written calculation available"],
    process: ["Bring the coin or bar and available certificate", "Verify weight and purity", "Review the applicable published rate", "Accept or decline the final valuation"],
    faqs: [
      { question: "Is a certificate compulsory?", answer: "Not always, but any available bill or certificate can support verification. Physical testing remains important." },
    ],
  },
  {
    slug: "gold-purity-testing",
    eyebrow: "Know what is being tested",
    title: "Gold Purity Testing in Bangalore with the Result Explained",
    description: "See how karat, purity percentage and net gold weight influence the valuation.",
    intro: "Suvarna Lakshmi Gold Buyers presents purity testing as part of a complete valuation—not as a standalone promise. The customer should be able to see the result and understand how it changes the calculation.",
    highlights: ["Non-destructive testing where operationally appropriate", "Result explained in plain language", "Purity connected to the published rate", "No-obligation decision after evaluation"],
    process: ["Record the jewellery and gross weight", "Perform the approved purity test", "Explain karat and purity percentage", "Calculate the indicative net value"],
    faqs: [
      { question: "Does one purity reading guarantee the final value?", answer: "No. The complete valuation may also consider net weight, stones, non-gold parts and operational verification." },
    ],
  },
  {
    slug: "todays-gold-selling-rate",
    eyebrow: "Published buying rates",
    title: "Today’s Indicative Gold Selling Rate in Bangalore",
    description: "View the latest published 18K, 22K and 24K buying rates with an update timestamp.",
    intro: "The website shows admin-published indicative buying rates. These are not jewellery-shop retail prices and the final transaction value is confirmed only after testing.",
    highlights: ["18K, 22K and 24K rates", "Visible update timestamp", "Admin review and override controls", "Final value subject to testing"],
    process: ["View the latest published rate", "Use the calculator for an indicative result", "Book an evaluation", "Confirm the final tested value"],
    faqs: [
      { question: "Why can the final value differ from the displayed rate?", answer: "Jewellery value depends on tested purity, net gold weight, stones and other clearly explained deductions." },
    ],
  },
  {
    slug: "gold-value-calculator",
    eyebrow: "Contact-unlocked estimate",
    title: "Gold Value Calculator with Contact-Unlocked Bangalore Estimate",
    description: "Enter weight, karat and estimated stone or non-gold weight, then provide a valid name and mobile number to unlock the indicative value.",
    intro: "The homepage calculator accepts the gold details first and keeps the rate and indicative value locked until a valid name, mobile number and consent are submitted. Each unlock is stored in the separate Estimates queue.",
    highlights: ["Rate and value unlocked after contact verification", "Gross-to-net weight adjustment", "Estimate stored in a separate follow-up queue", "Physical testing required for final value"],
    process: ["Enter gross jewellery weight", "Enter estimated stone/non-gold weight and choose purity", "Provide a valid name and mobile number", "Unlock the indicative rate and value"],
    faqs: [
      { question: "Does entering calculator inputs create a record?", answer: "No. A separate estimate record is created only after you submit your name, mobile number and consent to unlock the indicative value." },
    ],
  },
  {
    slug: "compare-gold-offers",
    eyebrow: "Compare the calculation",
    title: "Compare Gold Offers by Weight, Purity, Rate and Deductions",
    description: "Compare written valuations line by line instead of relying only on a highest-price headline.",
    intro: "A meaningful comparison uses the same tested purity and net weight. Suvarna Lakshmi Gold Buyers can explain how another written valuation compares with its own calculation.",
    highlights: ["Compare like-for-like purity", "Use the same net gold weight", "Check the exact rate timestamp", "Review every deduction"],
    process: ["Bring the written valuation", "Match purity and net weight", "Compare the rate and deduction lines", "Choose the offer you understand and trust"],
    faqs: [
      { question: "Do you guarantee the highest price?", answer: "No unrealistic guarantee is made. The goal is a transparent, comparable valuation." },
    ],
  },
  {
    slug: "book-free-evaluation",
    eyebrow: "No-obligation booking",
    title: "Book a Gold Evaluation at the Branch or Your Doorstep",
    description: "Choose a preferred date, time, visit type and Bangalore locality for confirmation by the team.",
    intro: "Booking creates an appointment request, not a completed transaction. The admin team confirms availability and assigns a staff owner for follow-up.",
    highlights: ["Branch or doorstep preference", "Locality captured before confirmation", "Assigned follow-up owner", "No obligation to sell"],
    process: ["Choose branch or doorstep", "Select date and preferred time", "Receive confirmation", "Review the valuation before deciding"],
    faqs: [
      { question: "Is my requested time guaranteed?", answer: "No. The team confirms availability after receiving the request." },
    ],
  },
];

export const AREAS: AreaContent[] = [
  {
    slug: "andhralli-mani-road",
    area: "Andhralli Mani Road",
    title: "Gold Buyers near Andhralli Mani Road, Bangalore",
    description: "Visit Suvarna Lakshmi Gold Buyers on Andhralli Mani Road, Bangalore for a transparent, no-obligation gold evaluation.",
    isBranch: true,
    availability: "Physical location available. Please call to confirm timing before visiting.",
    localNote: "This is the listed Suvarna Lakshmi Gold Buyers address in Bangalore. Use the directions link for current travel time.",
    kannadaSummary: "ನಮ್ಮ ವಿಳಾಸಕ್ಕೆ ಭೇಟಿ ನೀಡಿ, ಸುವರ್ಣ ಲಕ್ಷ್ಮಿ ಗೋಲ್ಡ್ ಬೈಯರ್ಸ್‌ನಲ್ಲಿ ತೂಕ, ಶುದ್ಧತೆ, ದರ ಮತ್ತು ಕಡಿತಗಳ ವಿವರ ತಿಳಿದುಕೊಂಡು ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಿ.",
    nearbyAreas: ["Nagarbhavi", "Yeshwanthpur"],
  },
  {
    slug: "basaveshwara-nagar",
    area: "Basaveshwara Nagar",
    title: "Gold Buyer Service in Basaveshwara Nagar, Bangalore",
    description: "Request a no-obligation doorstep gold evaluation in Basaveshwara Nagar, subject to appointment confirmation, or visit us at Andhralli Mani Road.",
    isBranch: false,
    availability: "Doorstep service area only and subject to confirmation; this page does not represent a physical branch.",
    localNote: "This is a service-area page, not a branch listing. Our physical address is Andhralli Mani Road, Bangalore.",
    kannadaSummary: "ಬಸವೇಶ್ವರನಗರದಲ್ಲಿ ಮನೆಬಾಗಿಲಿಗೆ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪನ ಸೇವೆ ಲಭ್ಯತೆ ಮತ್ತು ದೃಢೀಕರಣಕ್ಕೆ ಒಳಪಟ್ಟಿದೆ. ಇದು ಶಾಖೆಯ ಪುಟವಲ್ಲ.",
    nearbyAreas: ["Rajajinagar", "Vijayanagar", "Mahalakshmi Layout", "Nandini Layout"],
  },
  {
    slug: "rajajinagar",
    area: "Rajajinagar",
    title: "Doorstep Gold Buyer Service in Rajajinagar",
    description: "Request a confirmed doorstep gold evaluation in Rajajinagar or visit us at Andhralli Mani Road.",
    isBranch: false,
    availability: "Doorstep service area only; this page does not represent a physical branch.",
    localNote: "Appointments are confirmed based on representative availability and the address shared by the customer.",
    kannadaSummary: "ರಾಜಾಜಿನಗರದಲ್ಲಿ ಮನೆಬಾಗಿಲಿಗೆ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪನಕ್ಕಾಗಿ ವಿನಂತಿಸಬಹುದು. ಇದು ಶಾಖೆಯ ವಿಳಾಸವಲ್ಲ; ಸೇವೆ ಮುಂಚಿತ ದೃಢೀಕರಣಕ್ಕೆ ಒಳಪಟ್ಟಿದೆ.",
    nearbyAreas: ["Basaveshwara Nagar", "Malleshwaram", "Mahalakshmi Layout", "Vijayanagar"],
  },
  {
    slug: "vijayanagar",
    area: "Vijayanagar",
    title: "Sell Gold Transparently in Vijayanagar",
    description: "Book doorstep service in Vijayanagar or visit us at Andhralli Mani Road for a clear valuation.",
    isBranch: false,
    availability: "Doorstep service area only; no branch is claimed at this location.",
    localNote: "The team confirms serviceability, appointment timing and representative details before travel.",
    kannadaSummary: "ವಿಜಯನಗರದಲ್ಲಿ ಮನೆಬಾಗಿಲಿಗೆ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪನ ಸೇವೆಯನ್ನು ಬುಕ್ ಮಾಡಬಹುದು. ತೂಕ, ಶುದ್ಧತೆ ಮತ್ತು ದರವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಲಾಗುತ್ತದೆ.",
    nearbyAreas: ["Basaveshwara Nagar", "Nagarbhavi", "Kamakshipalya", "Rajajinagar"],
  },
  {
    slug: "nagarbhavi",
    area: "Nagarbhavi",
    title: "Doorstep Gold Evaluation in Nagarbhavi",
    description: "Request a no-obligation doorstep gold evaluation in Nagarbhavi, subject to appointment confirmation.",
    isBranch: false,
    availability: "Doorstep coverage is subject to locality and staff availability.",
    localNote: "This is a service-area page, not a branch listing. Our physical address is Andhralli Mani Road, Bangalore.",
    kannadaSummary: "ನಗರಭಾವಿಯಲ್ಲಿ ಮನೆಬಾಗಿಲಿಗೆ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪನ ಸೇವೆ ಲಭ್ಯತೆ ಮತ್ತು ದೃಢೀಕರಣಕ್ಕೆ ಒಳಪಟ್ಟಿದೆ. ಇದು ಶಾಖೆಯ ಪುಟವಲ್ಲ.",
    nearbyAreas: ["Vijayanagar", "Kamakshipalya", "Sunkadakatte", "Basaveshwara Nagar"],
  },
  {
    slug: "malleshwaram",
    area: "Malleshwaram",
    title: "Gold Buyer Doorstep Service in Malleshwaram",
    description: "Arrange a doorstep evaluation in Malleshwaram or book a visit at Andhralli Mani Road.",
    isBranch: false,
    availability: "Doorstep service is available only after confirmation; this is not a physical branch page.",
    localNote: "Customers receive appointment and representative details before an approved doorstep visit.",
    kannadaSummary: "ಮಲ್ಲೇಶ್ವರಂನಲ್ಲಿ ದೃಢೀಕರಣದ ನಂತರ ಮನೆಬಾಗಿಲಿಗೆ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪನಕ್ಕಾಗಿ ವಿನಂತಿಸಬಹುದು. ಇದು ಶಾಖೆಯ ವಿಳಾಸವಲ್ಲ.",
    nearbyAreas: ["Rajajinagar", "Yeshwanthpur", "Mahalakshmi Layout", "Basaveshwara Nagar"],
  },
  {
    slug: "yeshwanthpur",
    area: "Yeshwanthpur",
    title: "Gold Buyer Service for Yeshwanthpur Customers",
    description: "Request a confirmed doorstep appointment in Yeshwanthpur or visit Suvarna Lakshmi Gold Buyers at Andhralli Mani Road.",
    isBranch: false,
    availability: "Doorstep service area only and subject to confirmation.",
    localNote: "No physical branch is represented on this page. Use the booking form to confirm service availability.",
    kannadaSummary: "ಯಶವಂತಪುರದಲ್ಲಿ ಮನೆಬಾಗಿಲಿಗೆ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪನ ಸೇವೆ ಮುಂಚಿತ ದೃಢೀಕರಣಕ್ಕೆ ಒಳಪಟ್ಟಿದೆ. ನಮ್ಮ ವಿಳಾಸಕ್ಕೆ ಭೇಟಿ ನೀಡಬಹುದು.",
    nearbyAreas: ["Malleshwaram", "Nandini Layout", "Mahalakshmi Layout", "Rajajinagar"],
  },
];

export function findService(slug: string) {
  return SERVICES.find((item) => item.slug === slug);
}

export function findArea(slug: string) {
  return AREAS.find((item) => item.slug === slug);
}
