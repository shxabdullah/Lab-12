import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckoutFields } from "./checkout-fields";
import { OrderSummary } from "./cart";
import { money, request, type Cart } from "./store-data";

type Receipt = { id: string; totalCents: number; firstName: string };

export function Checkout({ cart, user, onOrderPlaced }: {
  cart: Cart;
  user: { name: string | null; email: string } | null;
  onOrderPlaced: (items: Cart["items"]) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [validated, setValidated] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const modal = useRef<HTMLDivElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const [firstName = "", ...lastNames] = user?.name?.trim().split(/\s+/) ?? [];

  useEffect(() => {
    const element = modal.current;
    function preventClosing(event: Event) {
      if (pending.current) event.preventDefault();
    }
    function clearReceipt() {
      setReceipt(null);
      setValidated(false);
      setError("");
    }
    element?.addEventListener("hide.bs.modal", preventClosing);
    element?.addEventListener("hidden.bs.modal", clearReceipt);
    return () => {
      element?.removeEventListener("hide.bs.modal", preventClosing);
      element?.removeEventListener("hidden.bs.modal", clearReceipt);
    };
  }, []);

  useEffect(() => {
    if (receipt) continueButton.current?.focus();
  }, [receipt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || cart.items.length === 0) return;
    const form = event.currentTarget;
    setValidated(true);
    if (!form.checkValidity()) {
      form.querySelector<HTMLElement>(":invalid")?.focus();
      return;
    }

    const data = new FormData(form);
    const givenName = String(data.get("firstName") ?? "").trim();
    const familyName = String(data.get("lastName") ?? "").trim();
    const items = cart.items;
    pending.current = true;
    setSubmitting(true);
    setError("");
    try {
      const result = await request<{ order: { id: string; totalCents: number } }>("/api/backend/orders", {
        method: "POST",
        data: {
          customerName: `${givenName} ${familyName}`.trim(),
          email: data.get("checkoutEmail"),
          address: data.get("address"),
          city: data.get("city"),
          country: data.get("country"),
          postalCode: data.get("postalCode"),
          items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
        },
      });
      onOrderPlaced(items);
      setReceipt({ ...result.order, firstName: givenName.split(/\s+/)[0] || "friend" });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The order could not be placed.");
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div ref={modal} className="modal fade checkout-modal" id="checkoutModal" tabIndex={-1} aria-labelledby="checkoutTitle" aria-hidden="true">
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <div><span className="eyebrow">Final step</span><h2 className="modal-title" id="checkoutTitle">Checkout</h2></div>
            <button type="button" className="btn-close" data-bs-dismiss="modal" disabled={submitting} aria-label="Close checkout" />
          </div>
          <div className="modal-body p-0">
            {receipt ? (
              <div className="order-success is-visible" role="status">
                <span className="success-icon"><i className="bi bi-check-lg" aria-hidden="true" /></span>
                <span className="eyebrow">Order confirmed</span>
                <h2>Good choice, {receipt.firstName}.</h2>
                <p>Your demo order <strong>{receipt.id}</strong> is complete for <strong>{money(receipt.totalCents)}</strong>. No payment was processed.</p>
                <button ref={continueButton} className="btn btn-primary btn-lg" type="button" data-bs-dismiss="modal" onClick={() => document.getElementById("shop")?.scrollIntoView()}>Continue shopping</button>
              </div>
            ) : (
              <form className={validated ? "needs-validation was-validated" : "needs-validation"} noValidate onSubmit={submit} aria-busy={submitting}>
                {error && <div className="alert alert-danger m-3" role="alert">{error}</div>}
                <div className="row g-0">
                  <CheckoutFields checkoutEmail={user?.email ?? ""} firstName={firstName} lastName={lastNames.join(" ")} submitting={submitting || cart.items.length === 0} />
                  <OrderSummary cart={cart} />
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
