export default function TermsPage() {
  return (
    <div className="pt-28 pb-20 bg-background min-h-screen px-4">
      <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-extrabold text-ink">Terms & Conditions</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          By using YATRIK, you agree to abide by local travel guidelines, safety protocols set by adventure operators, and valid licensing requirements for self-drive vehicle rentals.
        </p>
        <h2 className="text-lg font-bold text-ink">Bookings & Verification</h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          Bookings are confirmed only after successful backend validation and payment verification. Prices shown are inclusive of base service rates; 5% GST is calculated transparently prior to checkout.
        </p>
        <h2 className="text-lg font-bold text-ink">Cancellations</h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          Travellers may cancel eligible bookings directly from the My Bookings page. Weather-affected adventure activities may be rescheduled or refunded according to operator policy.
        </p>
      </div>
    </div>
  );
}
