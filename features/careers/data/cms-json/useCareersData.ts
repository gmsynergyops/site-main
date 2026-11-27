import { useLocale } from "next-intl";
import careersPageJson from "./careers-page.json";
import vacanciesJson from "./vacancies.json";
import { useCmsData } from "@features/cms/components/CmsDataProvider";

export function useCareersData() {
  const fromDbPage = useCmsData<any>("careers-page");
  const fromDbVacancies = useCmsData<any>("careers-vacancies");

  let locale = "en";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    locale = useLocale();
  } catch {
    locale = "en";
  }
  const lang = locale === "hi" ? "hi" : "en";

  return {
    page: fromDbPage || careersPageJson[lang] || careersPageJson.en,
    vacancies: fromDbVacancies || vacanciesJson[lang] || vacanciesJson.en,
  };
}

export function getCareersData(locale = "en") {
  const lang = locale === "hi" ? "hi" : "en";
  return {
    page: careersPageJson[lang] || careersPageJson.en,
    vacancies: vacanciesJson[lang] || vacanciesJson.en,
  };
}
