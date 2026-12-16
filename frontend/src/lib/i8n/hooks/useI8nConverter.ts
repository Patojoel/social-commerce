import { useIntl } from "react-intl";

import { useLanguage } from "./useLanguage";
import type { LocalMessage } from "../lang/fr";
import type { LanguageType } from "../type/LanguageType";

export interface I8nConverterProps {
    defaultMessage?: string;
    description?: string;
    id: LocalMessage;
}

interface FormatMessageProps extends I8nConverterProps {
    values?: Record<string, string | number>;
}

export function useI8nConverter() {
    const intl = useIntl();

    const { language, setLanguage, locale } = useLanguage();

    const formatMessage = ({
        id,
        defaultMessage,
        description,
        values,
    }: FormatMessageProps): string => {
        return intl.formatMessage(
            {
                id ,
                defaultMessage,
                description,
            },
            values,
        );
    };

    const suffix: LanguageType = language;

    return {
        formatMessage,
        formatRelativeTime: intl.formatRelativeTime,
        suffix,
        locale,
        language,
        setLanguage,
    };
}

export type I8nConverterBehavior =
    ReturnType<typeof useI8nConverter>;