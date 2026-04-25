import {
  createMoneyDevKitNode,
  markInvoicePaidPreview,
  MoneyDevKitNode,
  paymentHasBeenReceived,
  type MoneyDevKitNodeOptions,
} from "@moneydevkit/core";

export type LightningInvoice = {
  invoice: string;
  paymentHash: string;
  expiresAt: string;
  scid: string;
};

export type CreateInvoiceInput = {
  amountSats: number;
  description: string;
  expirySeconds?: number;
};

export type PayInvoiceInput = {
  invoice: string;
  amountMsat?: number;
  wallet?: "merchant" | "agent";
};

export type PaidInvoice = {
  paymentId: string;
  paymentHash?: string;
  preimage: string;
  preview?: boolean;
};

export type PaymentVerification = {
  paymentHash: string;
  paid: boolean;
};

export type PaymentEnvironmentStatus = {
  merchantReady: boolean;
  agentReady: boolean;
  missing: string[];
};

function assertPositiveInteger(value: number, name: string) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
}

function hasUsableSecret(value: string | undefined) {
  return Boolean(value && value.trim() && !value.startsWith("your_"));
}

export function isMdkPreviewMode() {
  return (
    process.env.MDK_PREVIEW === "true" ||
    process.env.MDK_PREVIEW === "1" ||
    process.env.NEXT_PUBLIC_MDK_PREVIEW === "true" ||
    process.env.NEXT_PUBLIC_MDK_PREVIEW === "1"
  );
}

export function getPaymentEnvironmentStatus(): PaymentEnvironmentStatus {
  const merchantReady =
    hasUsableSecret(process.env.MDK_ACCESS_TOKEN) &&
    hasUsableSecret(process.env.MDK_MNEMONIC);
  const agentReady =
    hasUsableSecret(process.env.MDK_AGENT_ACCESS_TOKEN) &&
    hasUsableSecret(process.env.MDK_AGENT_MNEMONIC);
  const missing: string[] = [];

  if (!merchantReady) {
    missing.push("MDK_ACCESS_TOKEN", "MDK_MNEMONIC");
  }

  if (!agentReady) {
    missing.push("MDK_AGENT_ACCESS_TOKEN", "MDK_AGENT_MNEMONIC");
  }

  return {
    merchantReady,
    agentReady,
    missing: Array.from(new Set(missing)),
  };
}

function createAgentNode() {
  const accessToken = process.env.MDK_AGENT_ACCESS_TOKEN;
  const mnemonic = process.env.MDK_AGENT_MNEMONIC;
  const network = process.env.MDK_AGENT_NETWORK ?? process.env.MDK_NETWORK;

  if (!accessToken || !mnemonic) {
    throw new Error(
      "MoneyDevKit buyer wallet requires MDK_AGENT_ACCESS_TOKEN and MDK_AGENT_MNEMONIC.",
    );
  }

  const nodeOptions: MoneyDevKitNodeOptions["nodeOptions"] = {};

  if (network) {
    nodeOptions.network = network;
  }

  return new MoneyDevKitNode({
    accessToken,
    mnemonic,
    nodeOptions: Object.keys(nodeOptions).length > 0 ? nodeOptions : undefined,
  });
}

function createNode(wallet: "merchant" | "agent" = "merchant") {
  if (wallet === "agent") {
    return createAgentNode();
  }

  return createMoneyDevKitNode();
}

function withNode<T>(
  operation: (node: MoneyDevKitNode) => T,
  wallet: "merchant" | "agent" = "merchant",
): T {
  const node = createNode(wallet);

  try {
    return operation(node);
  } finally {
    node.destroy();
  }
}

export function createInvoice({
  amountSats,
  description,
  expirySeconds = 15 * 60,
}: CreateInvoiceInput): LightningInvoice {
  assertPositiveInteger(amountSats, "amountSats");
  assertPositiveInteger(expirySeconds, "expirySeconds");

  if (!description.trim()) {
    throw new Error("description is required.");
  }

  return withNode((node) => {
    node.startReceiving();

    try {
      const invoice = node.createInvoiceNow(
        amountSats * 1000,
        description,
        expirySeconds,
      );

      return {
        invoice: invoice.bolt11,
        paymentHash: invoice.paymentHash,
        expiresAt: new Date(invoice.expiresAt * 1000).toISOString(),
        scid: invoice.scid,
      };
    } finally {
      node.stopReceiving();
    }
  });
}

export function payInvoice({
  invoice,
  amountMsat,
  wallet = "agent",
}: PayInvoiceInput): PaidInvoice {
  if (!invoice.trim()) {
    throw new Error("invoice is required.");
  }

  if (amountMsat !== undefined) {
    assertPositiveInteger(amountMsat, "amountMsat");
  }

  const payment = withNode((node) => node.pay(invoice, amountMsat), wallet);

  if (!payment.preimage) {
    throw new Error("Payment completed without a preimage.");
  }

  return {
    paymentId: payment.paymentId,
    paymentHash: payment.paymentHash,
    preimage: payment.preimage,
  };
}

export async function payInvoicePreview({
  paymentHash,
  amountSats,
}: {
  paymentHash: string;
  amountSats: number;
}): Promise<PaidInvoice> {
  if (!isMdkPreviewMode()) {
    throw new Error("MDK preview mode is not enabled.");
  }

  if (!paymentHash.trim()) {
    throw new Error("paymentHash is required.");
  }

  assertPositiveInteger(amountSats, "amountSats");

  await markInvoicePaidPreview(paymentHash, amountSats);

  return {
    paymentId: `preview-${paymentHash}`,
    paymentHash,
    preimage: "preview-preimage",
    preview: true,
  };
}

export async function verifyPayment(
  paymentHash: string,
): Promise<PaymentVerification> {
  if (!paymentHash.trim()) {
    throw new Error("paymentHash is required.");
  }

  return {
    paymentHash,
    paid: await paymentHasBeenReceived(paymentHash),
  };
}

export function createL402Authorization(credential: string, preimage: string) {
  if (!credential.trim()) {
    throw new Error("credential is required.");
  }

  if (!preimage.trim()) {
    throw new Error("preimage is required.");
  }

  return `L402 ${credential}:${preimage}`;
}
