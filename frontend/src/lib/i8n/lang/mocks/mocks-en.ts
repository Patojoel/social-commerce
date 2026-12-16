import type { mocksFrLang } from "./mocks-fr";

// Temporary texts: remove with the app-shell.mock.ts files.
export const mocksEnLang: Record<keyof typeof mocksFrLang, string> = {
  "mock.order.title": "New order",
  "mock.order.description": "Order #1042 has just been placed.",
  "mock.payment.title": "Payment received",
  "mock.payment.description": "Payment for order #1041 is confirmed.",
  "mock.publication.title": "Post scheduled",
  "mock.publication.description": "Your post will go live tomorrow at 9 am.",
  "mock.business.title": "New business",
  "mock.business.description": "A business has just signed up on the platform.",
  "mock.paymentReview.title": "Payment to review",
  "mock.paymentReview.description": "A payment is awaiting review.",
};
