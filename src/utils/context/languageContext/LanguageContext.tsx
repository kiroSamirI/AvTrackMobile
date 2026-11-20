import { create } from "zustand";
import { I18nManager } from "react-native";
import { localStrings } from "shared/localization";
import { storage } from "utils/Storage/Storage";
import Logger from "utils/Logger";
import RNRestart from "react-native-restart";

interface LanguageState {
  language: string;
  isRTL: boolean;
  isReady: boolean;
  changeLanguage: (lang: string) => Promise<void>;
  loadLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: "ar",
  isRTL: true,
  isReady: false,

  loadLanguage: async () => {
    try {
      const storedLanguage = await storage.getString("language");
      const lang = storedLanguage || "ar";
      localStrings.setLanguage(lang);
      const shouldBeRTL = lang === "ar";
      I18nManager.allowRTL(shouldBeRTL);
      I18nManager.forceRTL(shouldBeRTL);
      set({ language: lang, isRTL: shouldBeRTL, isReady: true });
    } catch (error) {
      Logger.error(
        "languageContext",
        "Error loading language preference",
        error,
      );
      localStrings.setLanguage("ar");
      set({ language: "ar", isRTL: true, isReady: true });
    }
  },

  changeLanguage: async (lang: string) => {
    const currentLang = get().language;
    if (lang === currentLang) return;

    const shouldBeRTL = lang === "ar";

    localStrings.setLanguage(lang);
    I18nManager.allowRTL(shouldBeRTL);
    I18nManager.forceRTL(shouldBeRTL);

    try {
      await storage.set("language", lang);
    } catch (error) {
      Logger.error(
        "languageContext",
        "Error saving language preference",
        error,
      );
    }

    // Restart app to apply layout and language changes
    RNRestart.restart();
  },
}));
