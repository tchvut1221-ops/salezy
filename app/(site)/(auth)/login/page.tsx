"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input } from "@/components/salezy/ui";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    // The checkbox below is `required`, so the browser already blocks
    // getting here at all with it unchecked — reaching handleSendCode is
    // itself proof of consent for the record app/api/auth/verify-otp
    // writes on successful login.
    setStatus("sending");
    setMessage("");

    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();

    if (!res.ok) {
      setStatus("error");
      setMessage(data.error ?? "שליחת הקוד נכשלה. בדוק את כתובת המייל ונסה שוב.");
    } else {
      setStatus("idle");
      setStep("otp");
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");

    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code: otp }),
    });
    const data = await res.json();

    if (!res.ok) {
      setStatus("error");
      setMessage(data.error ?? "הקוד שגוי או שפג תוקפו. נסה שוב.");
    } else {
      router.push("/dashboard");
    }
  }

  function handleChangeEmail() {
    setStep("email");
    setOtp("");
    setStatus("idle");
    setMessage("");
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex flex-1 items-center justify-center px-4 py-16 outline-none"
    >
      <Card className="w-full max-w-sm p-8">
        <h1 className="text-h2 font-semibold text-foreground">התחברות</h1>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">
          {step === "email"
            ? "יישלח לכם קוד חד-פעמי למייל. אין צורך בסיסמה."
            : `שלחנו קוד אימות ל-${email}.`}
        </p>

        {step === "email" ? (
          <form onSubmit={handleSendCode} className="mt-6 space-y-4">
            <label htmlFor="email" className="sr-only">
              כתובת מייל
            </label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="font-mono"
            />
            <label htmlFor="consent" className="flex items-start gap-2 text-caption text-zinc-400">
              <input
                id="consent"
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-interactive bg-elevated text-primary focus:ring-2 focus:ring-ring"
              />
              <span>
                קראתי ואני מסכים/ה ל
                <Link href="/terms" target="_blank" className="text-primary underline underline-offset-2">
                  תנאי השימוש
                </Link>{" "}
                ול
                <Link href="/privacy" target="_blank" className="text-primary underline underline-offset-2">
                  מדיניות הפרטיות
                </Link>
                , לרבות אחריותי לכך שהקלטות שאני מעלה נעשו כדין.
              </span>
            </label>
            <Button type="submit" disabled={status === "sending"} aria-disabled={status === "sending"} className="w-full">
              {status === "sending" ? "שולח..." : "שלח לי קוד"}
            </Button>
            <p className="sr-only" role="status" aria-live="polite">
              {status === "sending" ? "שולח קוד אימות..." : ""}
            </p>
            {status === "error" && (
              <p role="alert" className="text-sm leading-relaxed text-score-low">{message}</p>
            )}
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="mt-6 space-y-4">
            <label htmlFor="otp" className="sr-only">
              קוד אימות
            </label>
            <Input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              dir="ltr"
              maxLength={8}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="קוד מהמייל"
              className="text-center font-mono text-lg tracking-widest"
            />
            <Button
              type="submit"
              disabled={status === "sending" || otp.length === 0}
              aria-disabled={status === "sending" || otp.length === 0}
              className="w-full"
            >
              {status === "sending" ? "מאמת..." : "אישור"}
            </Button>
            <p className="sr-only" role="status" aria-live="polite">
              {status === "sending" ? "מאמת קוד..." : ""}
            </p>
            {status === "error" && (
              <p role="alert" className="text-sm leading-relaxed text-score-low">{message}</p>
            )}
            <Button variant="ghost" onClick={handleChangeEmail} className="w-full">
              שינוי כתובת מייל
            </Button>
          </form>
        )}
      </Card>
    </main>
  );
}
