/* QR Codes */
import QRCode from "qrcode";

/** A QR code for a link, as a PNG data URL (dark on white, so every phone camera reads it). */
export const qrDataUrl = (text, width = 512) => QRCode.toDataURL(text, { width, margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b0a09", light: "#ffffff" } });
