import { Lang } from "../types";

export const PRESET_CONDITION_TAGS: { key: string; en: string; bn: string }[] = [
  { key: "Diabetes", en: "Diabetes", bn: "ডায়াবেটিস" },
  { key: "Hypertension", en: "Hypertension", bn: "উচ্চ রক্তচাপ" },
  { key: "Asthma", en: "Asthma", bn: "হাঁপানি" },
  { key: "Pregnancy", en: "Pregnancy", bn: "গর্ভাবস্থা" },
  { key: "Allergy", en: "Allergy", bn: "অ্যালার্জি" },
  { key: "Thyroid", en: "Thyroid", bn: "থাইরয়েড" },
  { key: "Cardiac", en: "Cardiac", bn: "হৃদরোগ" },
  { key: "Pediatric", en: "Pediatric", bn: "শিশু রোগ" },
];

export function formatConditionTag(tag: string, lang: Lang): string {
  const match = PRESET_CONDITION_TAGS.find((t) => t.key.toLowerCase() === tag.toLowerCase());
  if (!match) return tag;
  return lang === "bn" ? match.bn : match.en;
}

export function conditionTagMatchesQuery(tag: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const match = PRESET_CONDITION_TAGS.find((t) => t.key.toLowerCase() === tag.toLowerCase());
  if (match) {
    return (
      match.key.toLowerCase().includes(q) ||
      match.en.toLowerCase().includes(q) ||
      match.bn.toLowerCase().includes(q)
    );
  }
  return tag.toLowerCase().includes(q);
}
