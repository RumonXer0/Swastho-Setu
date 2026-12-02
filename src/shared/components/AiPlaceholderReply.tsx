import React, { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { getAiReply } from "../ai/placeholder";
import { useT } from "../i18n/useT";
import { Badge } from "./Badge";

interface AiPlaceholderReplyProps {
  query: string;
}

export const AiPlaceholderReply: React.FC<AiPlaceholderReplyProps> = ({ query }) => {
  const { lang, t } = useT();
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    setTyping(true);
    const timer = window.setTimeout(() => setTyping(false), 950);
    return () => window.clearTimeout(timer);
  }, [query]);

  const replyText = getAiReply(query, lang);

  return (
    <div className="space-y-1.5">
      <div className="flex items-start gap-2.5 max-w-xl">
        <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
          <Bot className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 space-y-2 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t("app.name")} AI</span>
            <Badge tone="info">{t("ai.comingSoonBadge")}</Badge>
          </div>
          {typing ? (
            <div className="flex items-center gap-1 py-1.5" aria-label="AI typing">
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:120ms]" />
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:240ms]" />
            </div>
          ) : (
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{replyText}</p>
          )}
        </div>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-10">{t("ai.disclaimer")}</p>
    </div>
  );
};
