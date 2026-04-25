"use client";

import { useCheckoutSuccess } from "@moneydevkit/nextjs";

export default function CheckoutSuccessPage() {
  const { isCheckoutPaidLoading, isCheckoutPaid } = useCheckoutSuccess();

  if (isCheckoutPaidLoading || isCheckoutPaid === null) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <p className="text-sm text-zinc-600">Verifying Lightning payment...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <section className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Payment status
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-zinc-950">
          {isCheckoutPaid ? "Payment confirmed" : "Payment not confirmed"}
        </h1>
        <p className="mt-4 text-sm leading-6 text-zinc-600">
          {isCheckoutPaid
            ? "The Lightning payment was verified by MoneyDevKit."
            : "MoneyDevKit could not confirm this checkout payment yet."}
        </p>
      </section>
    </main>
  );
}
