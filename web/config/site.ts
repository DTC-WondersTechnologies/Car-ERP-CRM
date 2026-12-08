const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://dtc-wonderstechnologies.github.io/Car-ERP-CRM";

export const siteConfig = {
  name: "Car-CRM-ERP",
  description:
    "ERP & CRM for Bingwa Wa Magari Used Company Ltd — car stock, cost and profit per car, customer leads, sales and receipts, in TSH.",
  version: "0.1.0",
  url: siteUrl,
  author: {
    name: "Bingwa Wa Magari Used Company Ltd",
    url: siteUrl,
  },
} as const;

// Dealership details printed on customer-facing documents.
export const company = {
  name: "Bingwa Wa Magari Used Company Ltd",
  address: "Dar es Salaam, Tanzania",
  phone: "+255 712 000 001",
} as const;

// Signed-in demo user shown in the header menu and profile pages.
// Owner role per the Car ERP & CRM design (owner / manager / sales / accountant).
export const demoUser = {
  name: "Dina",
  email: "dina@example.com",
  role: "Owner",
  phone: "+255 712 000 001",
  location: "Dar es Salaam, Tanzania",
  bio: "Owner at Bingwa Wa Magari Used Company Ltd. Tracking car stock, costs, leads, sales and receipts.",
} as const;
