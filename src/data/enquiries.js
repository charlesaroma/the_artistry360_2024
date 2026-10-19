/* Enquiries Seed */
// Messages from the public contact form. The Studio's Overview lists the
// newest and counts the unread; the contact form adds to this list.
const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();

export const enquiriesSeed = [
  { id: "enq_001", name: "Nakamya Faith", email: "faith.nakamya@example.com", subject: "Acting Tier 1", message: "When does the next Tier 1 intake start, and what are the fees?", receivedAt: hoursAgo(0.05), read: false },
  { id: "enq_002", name: "Mugisha Brian", email: "b.mugisha@example.com", subject: "Masterclass", message: "Is the method acting masterclass open to people outside the academy?", receivedAt: hoursAgo(3), read: false },
  { id: "enq_003", name: "Auma Patricia", email: "p.auma@example.com", subject: "General enquiry", message: "Do you offer weekend classes for working adults?", receivedAt: hoursAgo(26), read: true },
  { id: "enq_004", name: "Kato Samuel", email: "s.kato@example.com", subject: "Screen acting", message: "I'd like to know more about the screen acting programme.", receivedAt: hoursAgo(50), read: true },
];
