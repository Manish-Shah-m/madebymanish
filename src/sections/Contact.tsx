import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { Note, Reveal, ScribbleArrow, ScribbleUnderline, SectionTag } from "@/components/ui";
import { ArrowUR, GithubIcon, InstagramIcon, MailIcon } from "@/components/icons";
import { site } from "@/config";
import { scrollToTop } from "@/lib/nav";

type Values = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "sending" | "success" | "error" | "mailto";

const empty: Values = { name: "", email: "", subject: "", message: "" };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please tell me your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "That email doesn’t look right.";
  if (v.subject.trim().length < 3) e.subject = "Add a short subject.";
  if (v.message.trim().length < 15) e.message = "A few more words, please (15+ characters).";
  return e;
}

const fields: { key: keyof Values; label: string; type?: string; ph: string; auto?: string }[] = [
  { key: "name", label: "Your name", ph: "Ada Lovelace", auto: "name" },
  { key: "email", label: "Email", type: "email", ph: "ada@example.com", auto: "email" },
  { key: "subject", label: "Subject", ph: "A project, a question, a hello…" },
];

function ContactForm() {
  const [v, setV] = useState<Values>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [trap, setTrap] = useState("");
  const errors = validate(v);

  const set = (k: keyof Values, val: string) => setV((s) => ({ ...s, [k]: val }));
  const show = (k: keyof Values) => (touched[k] ? errors[k] : undefined);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(errors).length || trap) return;

    if (site.formEndpoint) {
      setStatus("sending");
      try {
        const res = await fetch(site.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(v),
        });
        if (!res.ok) throw new Error(String(res.status));
        setStatus("success");
        setV(empty);
        setTouched({});
      } catch {
        setStatus("error");
      }
    } else {
      // No backend configured → be honest: hand over to the visitor's mail app.
      const body = `${v.message}\n\n— ${v.name} (${v.email})`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(body)}`;
      setStatus("mailto");
    }
  }

  const base =
    "w-full border-0 border-b bg-transparent px-0 py-3 text-lg outline-none transition-colors placeholder:text-muted/60 focus:border-accent";

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-7" aria-describedby="form-status">
      {fields.map((f) => (
        <div key={f.key}>
          <label htmlFor={`f-${f.key}`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            {f.label}
          </label>
          <input
            id={`f-${f.key}`}
            type={f.type ?? "text"}
            value={v[f.key]}
            autoComplete={f.auto}
            placeholder={f.ph}
            onChange={(e) => set(f.key, e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, [f.key]: true }))}
            aria-invalid={!!show(f.key)}
            aria-describedby={show(f.key) ? `e-${f.key}` : undefined}
            className={`${base} ${show(f.key) ? "border-accent" : "border-ink/30"}`}
          />
          {show(f.key) && (
            <p id={`e-${f.key}`} role="alert" className="mt-1 font-hand text-xl leading-none text-accent">
              {show(f.key)}
            </p>
          )}
        </div>
      ))}
      <div>
        <label htmlFor="f-message" className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Message
        </label>
        <textarea
          id="f-message"
          rows={4}
          value={v.message}
          placeholder="Tell me about your idea…"
          onChange={(e) => set("message", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, message: true }))}
          aria-invalid={!!show("message")}
          aria-describedby={show("message") ? "e-message" : undefined}
          className={`${base} ruled resize-none leading-[32px] ${show("message") ? "border-accent" : "border-ink/30"}`}
          style={{ paddingTop: 0, paddingBottom: 0 }}
        />
        {show("message") && (
          <p id="e-message" role="alert" className="mt-1 font-hand text-xl leading-none text-accent">
            {show("message")}
          </p>
        )}
      </div>

      {/* honeypot */}
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center gap-3 rounded-full bg-ink py-3.5 pl-7 pr-3 font-semibold text-paper transition-colors hover:bg-accent hover:text-onaccent disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : site.formEndpoint ? "Send message" : "Compose email"}
          <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-ink transition-transform group-hover:rotate-45">
            <ArrowUR size={18} />
          </span>
        </button>
        {!site.formEndpoint && (
          <p className="max-w-[16rem] font-mono text-[10px] leading-snug text-muted">Opens your email app with this message ready to send.</p>
        )}
      </div>

      <div id="form-status" aria-live="polite" className="min-h-0">
        <AnimatePresence>
          {status === "success" && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-[4px] border border-accent2 bg-accent2/10 p-4 text-sm">
              <strong className="font-display text-lg italic">Message sent.</strong> Thank you — I’ll reply as soon as I can.
            </motion.p>
          )}
          {status === "mailto" && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-[4px] border border-line bg-surface p-4 text-sm">
              <strong className="font-display text-lg italic">Almost there.</strong> Your email app should have opened with the message
              ready. Nothing is sent until you press Send there — or write to{" "}
              <a className="underline underline-offset-2" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              .
            </motion.p>
          )}
          {status === "error" && (
            <motion.p role="alert" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-[4px] border border-accent bg-accent/10 p-4 text-sm">
              <strong className="font-display text-lg italic">That didn’t go through.</strong> Please try again, or email{" "}
              <a className="underline underline-offset-2" href={`mailto:${site.email}`}>
                {site.email}
              </a>{" "}
              directly.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

const links = [
  { label: "Email", value: site.email, href: `mailto:${site.email}`, icon: MailIcon },
  { label: "Instagram", value: site.instagramHandle, href: site.instagram, icon: InstagramIcon },
  { label: "GitHub", value: site.githubHandle, href: site.github, icon: GithubIcon },
];

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line px-5 pb-10 pt-28 sm:px-8 lg:px-12 lg:pt-36">
      <div className="mx-auto max-w-7xl">
        <SectionTag n="05" label="Contact" />
        <Reveal>
          <h2 id="contact-title" className="mt-5 max-w-5xl font-display text-[clamp(2.8rem,8vw,7.4rem)] leading-[0.93]">
            Have an idea?
            <br />
            Let’s bring it{" "}
            <span className="relative inline-block italic text-accent">
              to life.
              <ScribbleUnderline className="absolute -bottom-2 left-0 h-[0.12em] w-full" delay={0.5} />
            </span>
          </h2>
        </Reveal>

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ul className="border-t border-ink/80">
              {links.map((l) => (
                <li key={l.label} className="border-b border-line">
                  <a
                    href={l.href}
                    target={l.label === "Email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 py-5"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-ink/30 transition-colors group-hover:border-transparent group-hover:bg-ink group-hover:text-paper">
                      <l.icon size={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{l.label}</span>
                      <span className="block truncate font-display text-xl transition-transform group-hover:translate-x-1 sm:text-2xl">{l.value}</span>
                    </span>
                    <ArrowUR size={20} className="text-muted transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="relative mt-10 hidden lg:block">
              <Note rotate={-4}>psst — the form is right there →</Note>
              <ScribbleArrow className="ml-48 h-16 w-28 -rotate-[8deg]" />
            </div>
          </div>

          <Reveal className="lg:col-span-7">
            <div className="relative rounded-[4px] border border-ink/80 bg-surface/50 p-6 sm:p-10">
              <span className="absolute -top-3 right-8 rotate-3 rounded-[3px] bg-sun px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#2a2210]">
                replies welcome
              </span>
              <ContactForm />
            </div>
          </Reveal>
        </div>

        <footer className="mt-28 flex flex-col items-start justify-between gap-6 border-t border-line pb-28 pt-8 sm:flex-row sm:items-center sm:pb-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            <span className="font-display text-base normal-case italic tracking-normal text-ink" style={{ fontWeight: 600 }}>
              Manish Shah
            </span>{" "}
            · © {new Date().getFullYear()} · crafted by hand
          </p>
          <div className="flex items-center gap-3">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.label === "Email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={l.label}
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
              >
                <l.icon size={16} />
              </a>
            ))}
            <button
              type="button"
              onClick={() => scrollToTop()}
              className="ml-2 inline-flex items-center gap-2 rounded-full border border-ink/30 px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors hover:bg-ink hover:text-paper"
            >
              Back to top <ArrowUp size={13} />
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
