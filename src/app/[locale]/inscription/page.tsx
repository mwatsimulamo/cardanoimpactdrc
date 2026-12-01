import type { Metadata } from "next";
import { Suspense } from "react";
import { bodyText } from "@/components/classes";
import { PageFrame } from "@/components/PageHeader";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getDictionary } from "@/content/get-dictionary";
import { isLocale, type Locale } from "@/lib/locales";
import { pageMetadata } from "@/lib/metadata";
import { registrationCardImageMeta } from "@/lib/editorial-store";
import { registrationCardDefaults } from "@/lib/registration-card-images";
import { readRegistrationAvailability } from "@/lib/registration-gate";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/inscription">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const dictionary = getDictionary(locale);
  return pageMetadata(dictionary.registration.title, dictionary.meta.siteName, locale, "inscription");
}

export default async function RegistrationPage({
  params,
}: PageProps<"/[locale]/inscription">) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return null;
  }

  const dictionary = getDictionary(locale);

  return (
    <PageFrame>
      <Suspense fallback={<p className={bodyText}>{dictionary.workspace.loading}</p>}>
        <RegistrationScreen locale={locale} />
      </Suspense>
    </PageFrame>
  );
}

async function RegistrationScreen({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const [availability, workshopImage] = await Promise.all([
    readRegistrationAvailability(),
    registrationCardImageMeta("workshop"),
  ]);
  const workshopImageSrc =
    workshopImage !== "missing" &&
    workshopImage !== "error" &&
    workshopImage.hasImage &&
    workshopImage.updatedAt
      ? `/media/registration/workshop?v=${encodeURIComponent(workshopImage.updatedAt)}`
      : registrationCardDefaults.workshop;

  return (
    <RegistrationForm
      locale={locale}
      dictionary={dictionary}
      availability={availability}
      workshopImageSrc={workshopImageSrc}
    />
  );
}
