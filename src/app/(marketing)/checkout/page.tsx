import type { Metadata } from "next";
import { BakongCheckout } from "@/components/checkout/bakong-checkout";

export const metadata: Metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return <BakongCheckout />;
}
