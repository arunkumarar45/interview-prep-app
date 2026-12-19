export interface InterviewerVoice {
  locale: "en-IN" | "en-US";
  rate: number;
  autoListen: boolean;
}

export const defaultVoice: InterviewerVoice = { locale: "en-IN", rate: 0.85, autoListen: false };

export function interviewerPrompt(text: string, settings: InterviewerVoice) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return null;
  const voices = synth.getVoices();
  const find = (locale: string) => {
    const matching = voices.filter(v => v.lang.replace("_", "-").toLowerCase() === locale.toLowerCase());
    return matching.find(v => /natural|neural|enhanced/i.test(v.name))
      ?? matching.find(v => /google/i.test(v.name)) ?? matching[0];
  };
  const voice = find(settings.locale) ?? find(settings.locale === "en-IN" ? "en-US" : "en-IN");
  const spoken = text.replace(/\b(API|HTTP|HTML|CSS|CPU|JWT|URL|UI|UX|DBMS|TCP|DNS)(s?)\b/g,
    (_, acronym: string, plural: string) => acronym.split("").join(" ") + plural);
  const utter = new SpeechSynthesisUtterance(spoken);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang ?? settings.locale;
  utter.rate = settings.rate;
  return utter;
}
