export interface RazorpayOrderPayload {
  registrationCode: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: () => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export async function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;

  return new Promise((resolve) => {
    const existing = document.getElementById("razorpay-checkout-js");
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openRazorpayCheckout(
  order: RazorpayOrderPayload,
  description: string,
  onNavigateStatus: (url: string) => void,
  onDismissOrError?: (message?: string) => void
) {
  const loaded = await loadRazorpayCheckoutScript();
  if (!loaded || !window.Razorpay) {
    onDismissOrError?.("Unable to load Razorpay Checkout. Check your internet connection and retry.");
    return;
  }

  const statusUrl = `/payment/status?reg=${encodeURIComponent(
    order.registrationCode
  )}&order=${encodeURIComponent(order.orderId)}`;

  const rzp = new window.Razorpay({
    key: order.keyId,
    amount: order.amountPaise,
    currency: order.currency,
    name: "Korlance",
    description,
    order_id: order.orderId,
    prefill: order.prefill,
    notes: {
      registrationCode: order.registrationCode,
    },
    theme: {
      color: "#4F46E5",
    },
    config: {
      display: {
        blocks: {
          upi: {
            name: "Pay via UPI / QR",
            instruments: [{ method: "upi" }],
          },
          other: {
            name: "Cards & Netbanking",
            instruments: [{ method: "card" }, { method: "netbanking" }],
          },
        },
        sequence: ["block.upi", "block.other"],
        preferences: {
          show_default_blocks: true,
        },
      },
    },
    handler: () => {
      onNavigateStatus(statusUrl);
    },
    modal: {
      ondismiss: () => {
        onDismissOrError?.("Payment window closed before completion. You can retry anytime.");
      },
    },
  });

  rzp.on("payment.failed", () => {
    onNavigateStatus(statusUrl);
  });

  rzp.open();
}
