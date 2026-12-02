import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bot, ImagePlus, Send } from "lucide-react";
import { AiPlaceholderReply } from "../../shared/components/AiPlaceholderReply";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { useT } from "../../shared/i18n/useT";

interface ChatTurn {
  id: string;
  userText: string;
  hasPhoto?: boolean;
}

export const AiSpecialistFinderPage: React.FC = () => {
  const { t } = useT();
  const [input, setInput] = useState("");
  const [photoAttached, setPhotoAttached] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const chips = [
    t("ai.chipFever"),
    t("ai.chipChest"),
    t("ai.chipRash"),
    t("ai.chipChildCough"),
    t("ai.chipJoint"),
    t("ai.chipHeadache"),
    t("ai.chipStomach"),
  ];

  const sendMessage = (text: string, withPhoto = false) => {
    const trimmed = text.trim();
    if (!trimmed && !withPhoto) return;
    setTurns((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, userText: trimmed || t("ai.photoAttached"), hasPhoto: withPhoto },
    ]);
    setInput("");
    setPhotoAttached(false);
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link to="/patient/doctors">
            <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              {t("app.back")}
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("ai.specialistTitle")}</h1>
          <Badge tone="info">{t("ai.comingSoonBadge")}</Badge>
        </div>
        <Link to="/patient/doctors">
          <Button variant="teal" size="sm">{t("ai.browseDoctorsBtn")}</Button>
        </Link>
      </div>

      <Card className="space-y-4">
        {/* Welcome Bubble */}
        <div className="flex items-start gap-2.5 max-w-xl">
          <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-teal-700 text-white flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm text-slate-800 dark:text-slate-200">
            {t("ai.specialistWelcome")}
          </div>
        </div>

        {/* Symptom Chips */}
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendMessage(chip)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 hover:border-teal-600 dark:hover:border-teal-500 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat History */}
        {turns.length > 0 && (
          <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            {turns.map((turn) => (
              <div key={turn.id} className="space-y-3">
                <div className="flex justify-end">
                  <div className="bg-teal-700 text-white rounded-xl px-4 py-2.5 text-sm max-w-md">
                    {turn.userText}
                  </div>
                </div>
                <AiPlaceholderReply query={turn.userText} />
              </div>
            ))}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input, photoAttached);
          }}
          className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setPhotoAttached((v) => !v)}
            aria-label={t("ai.attachPhoto")}
            className={`min-h-[42px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              photoAttached
                ? "bg-teal-50 dark:bg-teal-950/60 border-teal-600 text-teal-800 dark:text-teal-300"
                : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            }`}
          >
            <ImagePlus className="w-4 h-4" />
            <span className="hidden sm:inline">{t("ai.attachPhoto")}</span>
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("ai.inputPlaceholder")}
            aria-label={t("ai.inputPlaceholder")}
            className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
          <Button type="submit" variant="teal" icon={<Send className="w-4 h-4" />}>
            {t("ai.send")}
          </Button>
        </form>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{t("ai.disclaimer")}</p>
      </Card>
    </div>
  );
};
