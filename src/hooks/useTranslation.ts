import { useLanguage } from "@/hooks/useCompatibility";

export function useTranslation() {
  const { language, translate } = useLanguage();

  const t = (arabicText: string): string => {
    return translate(arabicText);
  };

  return {
    t,
    language,
    isArabic: language === "ar",
    isEnglish: language === "en",
  };
}
