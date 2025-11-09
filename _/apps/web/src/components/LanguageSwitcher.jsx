import React from "react";
import { useLanguage } from "@/utils/useLanguage";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: "vi", name: "Tiếng Việt", flag: "🇻🇳" },
    { code: "en", name: "English", flag: "🇺🇸" },
  ];

  return (
    <div className="relative group">
      <button className="flex items-center gap-2 px-3 py-2 text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] transition-colors rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626]">
        <Globe size={18} />
        <span className="text-sm font-medium">
          {languages.find((lang) => lang.code === language)?.flag}
        </span>
      </button>

      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1E1E1E] border border-[#E4E8EE] dark:border-[#333333] rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <div className="py-2">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setLanguage(lang.code)}
              className={`w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors ${
                language === lang.code
                  ? "text-[#0C8657] dark:text-[#22C55E] bg-[#F6F8FA] dark:bg-[#262626]"
                  : "text-[#1F2739] dark:text-[#FFFFFF]"
              }`}
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="text-sm font-medium">{lang.name}</span>
              {language === lang.code && (
                <span className="ml-auto w-2 h-2 bg-[#0C8657] dark:bg-[#22C55E] rounded-full"></span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
