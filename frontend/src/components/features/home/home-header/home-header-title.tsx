import { useTranslation } from "react-i18next";
import { Typography } from "#/ui/typography";

export function HomeHeaderTitle() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center gap-3">
      <img
        src="/cisai-home-mascot.png"
        alt=""
        aria-hidden="true"
        width={1254}
        height={1254}
        className="h-auto w-28 sm:w-32 md:w-36"
      />
      <Typography.H1>{t("HOME$LETS_START_BUILDING")}</Typography.H1>
    </div>
  );
}
