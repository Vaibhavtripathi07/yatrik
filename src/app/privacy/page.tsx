export default function PrivacyPage() {
  return (
    <div className="pt-28 pb-20 bg-background min-h-screen px-4">
      <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-extrabold text-ink">Privacy Policy</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          YATRIK respects your privacy. We collect only the details necessary to manage your account, process bookings, personalize itineraries, and coordinate with verified travel partners.
        </p>
        <h2 className="text-lg font-bold text-ink">Information We Store</h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          Account profile details (name, email, phone, city), hashed passwords using salted scrypt cryptography, booking records, saved wishlists, and submitted reviews. Payment card details are never stored on YATRIK servers.
        </p>
        <h2 className="text-lg font-bold text-ink">Cookies & Authentication</h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          We use HTTP-only secure session cookies strictly to keep you signed in and protect account actions. For questions, contact privacy@yatrik.in.
        </p>
      </div>
    </div>
  );
}
