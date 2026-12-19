'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export default function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message');
      setSent(true);
      toast('Message received! Our travel team will reply within 24 hours.', 'success');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-2">
            We&apos;re Here To Help
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Contact YATRIK
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Questions about a booking, custom group trip, or partnering your property/rental fleet? Reach out anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.3fr] gap-8">
          <div className="rounded-3xl bg-primary text-white p-8 space-y-6">
            <h2 className="text-2xl font-bold text-white">Get in Touch</h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Our India travel desk operates 7 days a week from 8:00 AM to 10:00 PM IST.
            </p>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <p className="text-white/80">hello@yatrik.in</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Phone / WhatsApp</p>
                  <p className="text-white/80">+91 80 4890 2200</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Head Office</p>
                  <p className="text-white/80">100 Feet Road, Indiranagar, Bengaluru 560038</p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 sm:p-8 space-y-4">
            {sent && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Thanks for reaching out! We saved your message and will respond shortly.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Phone (Optional)</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Subject</label>
                <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Custom trip, partnership, support…" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Message</label>
              <textarea rows={5} required minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us how we can help plan your journey…" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-primary hover:bg-primary-dark text-white font-bold text-sm transition-colors disabled:opacity-60"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
