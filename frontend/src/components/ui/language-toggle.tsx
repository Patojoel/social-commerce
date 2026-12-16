import { LanguagesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";

// Each language is written in its own language, so it stays recognizable.
const LANGUAGE_OPTIONS = [
  { value: "Fr", label: "Français", lang: "fr" },
  { value: "En", label: "English", lang: "en" },
] as const;

export function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage, formatMessage } = useI8nConverter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className={className}
            aria-label={formatMessage({ id: "language.change" })}
          />
        }
      >
        <LanguagesIcon aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
          {LANGUAGE_OPTIONS.map(({ value, label, lang }) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              lang={lang}
              closeOnClick
            >
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
