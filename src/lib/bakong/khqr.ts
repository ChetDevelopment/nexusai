import QRCode from "qrcode";
import crypto from "node:crypto";
import type { KHQRResult } from "./types";

const KHQR_PAYLOAD_FORMAT = "01";
const KHQR_COUNTRY_CODE = "KH";
const KHQR_CURRENCY_MAP: Record<string, string> = { KHR: "116", USD: "840" };

function calculateCRC16(data: string): string {
  let crc = 0xffff;
  const poly = 0x1021;

  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ poly;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }

  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

function encodeTLV(tag: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${tag}${length}${value}`;
}

export function generatePaymentRef(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `NX${ts}${rand}`;
}

export function md5Hex(data: string): string {
  return crypto.createHash("md5").update(data).digest("hex");
}

function buildKHQRPayload(params: {
  amount: number;
  currency: string;
  merchantAccount: string;
  merchantName: string;
  merchantCity: string;
  paymentRef: string;
  storeLabel?: string;
}): string {
  const currencyCode = KHQR_CURRENCY_MAP[params.currency] || "840";
  const amountFormatted = params.amount.toFixed(2);

  const accountTLV = encodeTLV("00", params.merchantAccount);
  const nameTLV = encodeTLV("01", params.merchantName.slice(0, 25));
  const cityTLV = encodeTLV("02", params.merchantCity.slice(0, 15));
  const merchantInfo = encodeTLV("31", accountTLV + nameTLV + cityTLV);

  const refTLV = encodeTLV("01", params.paymentRef.slice(0, 20));
  const additional = encodeTLV("62", refTLV);

  const payload = [
    encodeTLV("00", KHQR_PAYLOAD_FORMAT),
    encodeTLV("01", "12"),
    merchantInfo,
    encodeTLV("52", "0000"),
    encodeTLV("53", currencyCode),
    encodeTLV("54", amountFormatted),
    encodeTLV("58", KHQR_COUNTRY_CODE),
    encodeTLV("59", params.merchantName.slice(0, 25)),
    encodeTLV("60", params.merchantCity.slice(0, 15)),
    additional,
  ].join("");

  const crc = calculateCRC16(payload + "6304");
  return payload + "6304" + crc;
}

export async function generateKHQR(params: {
  amount: number;
  currency: "KHR" | "USD";
  merchantAccount: string;
  merchantName: string;
  merchantCity: string;
  paymentRef: string;
  storeLabel?: string;
}): Promise<KHQRResult> {
  const khqrString = buildKHQRPayload(params);
  const md5Hash = md5Hex(khqrString);

  const qrDataUrl = await QRCode.toDataURL(khqrString, {
    width: 400,
    margin: 2,
    color: { dark: "#0F172A", light: "#FFFFFF" },
  });

  return { qrDataUrl, khqrString, md5Hash };
}
