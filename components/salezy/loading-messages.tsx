"use client";

import { useEffect, useState } from "react";
import type { AnalysisStatus } from "@/types";

/**
 * Status-appropriate rotating Hebrew copy + a rough ETA, shown while an analysis
 * is in flight. Keeps the page feeling alive during the (multi-minute) wait instead
 * of a single static line. Purely cosmetic — does not affect real status, which
 * still comes from the realtime subscription in the parent.
 */
const MESSAGES_BY_STATUS: Record<AnalysisStatus, string[]> = {
  uploaded: ["מכין את הקובץ...", "בודק את ההקלטה..."],
  converting: ["ממיר את הקובץ לפורמט שמע...", "מכין את השמע לתמלול..."],
  transcribing: ["מתמלל...", "מזהה דוברים בשיחה...", "כמעט סיימנו לתמלל..."],
  analyzing: [
    "מנתח אישיות...",
    "מחשב ציון ביצועים...",
    "מאתר רגעי מפתח בשיחה...",
    "מכין המלצות...",
    "מסכם את השיחה...",
  ],
  completed: ["מוכן!"],
  failed: [],
  no_speech_detected: [],
  // Terminal, like failed/no_speech_detected above — Progress (the only
  // caller of LoadingMessages) never renders once a status reaches TERMINAL,
  // so this is unreachable at runtime; present only to satisfy the
  // exhaustive Record type.
  cancelled: [],
};

const ETA_BY_STATUS: Record<AnalysisStatus, string> = {
  uploaded: "ההמרה תתחיל בעוד כמה שניות",
  converting: "~3-5 דק' לשיחה של 20 דק'",
  transcribing: "~3-5 דק' לשיחה של 20 דק'",
  analyzing: "כמעט סיימנו — עוד דקה-שתיים",
  completed: "",
  failed: "",
  no_speech_detected: "",
  cancelled: "",
};

export function LoadingMessages({ status }: { status: AnalysisStatus }) {
  const messages = MESSAGES_BY_STATUS[status];
  // Keyed remount on `status` resets the rotation to message 0 whenever the
  // status changes, without a separate effect just to reset state.
  return (
    <Rotator key={status} messages={messages} status={status} />
  );
}

function Rotator({
  messages,
  status,
}: {
  messages: string[];
  status: AnalysisStatus;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % messages.length);
    }, 2500);
    return () => clearInterval(id);
  }, [messages]);

  if (messages.length === 0) return null;

  return (
    <div className="mt-6 text-center">
      <p className="text-sm leading-relaxed text-zinc-400">{messages[index]}</p>
      {ETA_BY_STATUS[status] && (
        <p className="mt-1 text-caption text-zinc-500">{ETA_BY_STATUS[status]}</p>
      )}
    </div>
  );
}
