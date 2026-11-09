/**
 * What a payer can do about a payment PesaPal turned down, from PesaPal's own
 * reason (its words vary by network and bank, so only the common ones are
 * recognised). → a hint, or "" when the reason isn't one we know.
 */
const HINTS = [
  [/insufficient|not enough|low balance|balance/i, "Your balance wasn't enough. Top up, or pay with another number or a card."],
  [/time ?out|timed out|expired|no response/i, "The prompt timed out before it was approved. Try again and approve it on your phone straight away."],
  [/pin/i, "The PIN wasn't accepted. Try again and enter your mobile money PIN carefully."],
  [/cancel|declin|reject/i, "The payment was declined or cancelled. Try again, or pay another way."],
  [/bank|authori[sz]|card|3d ?secure/i, "Your bank didn't approve the card. Try another card, or pay with mobile money."],
  [/limit/i, "This payment is over your account's limit. Pay with another number or a card."],
];

export const failureHint = (reason) => HINTS.find(([pattern]) => pattern.test(reason ?? ""))?.[1] ?? "";
