import { Link } from "wouter";
import { Compass } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { EmptyState, useSeo } from "@/components/common";

export default function NotFound() {
  const { t } = useI18n();
  useSeo(t("nf_title"), t("nf_sub"));
  return (
    <div className="mx-auto max-w-3xl px-4 pt-20">
      <div className="mb-6 text-center font-display text-8xl italic text-accent">404</div>
      <EmptyState icon={<Compass className="h-6 w-6" />} title={t("nf_title")} sub={t("nf_sub")}>
        <Link href="/" data-testid="link-404-home" className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">{t("to_home")}</Link>
        <Link href="/destinations" className="rounded-full border border-border px-5 py-2.5 text-sm">{t("browse")}</Link>
      </EmptyState>
    </div>
  );
}
