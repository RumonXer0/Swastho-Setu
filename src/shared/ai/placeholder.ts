import { Lang } from "../types";

/**
 * Single AI placeholder entry point for Round 1 static mockup.
 * No AI SDK, no API calls, no keyword matching.
 * In the build phase after Round 1, only this function is replaced.
 */
export function getAiReply(_message: string, lang: Lang): string {
  if (lang === "bn") {
    return "এই প্রশ্নের উত্তর একটি এআই দেবে, কিন্তু এআই এপিআই এখনো যুক্ত করা হয়নি!";
  }
  return "This question will be answered by an AI, but the API is not integrated yet!";
}
