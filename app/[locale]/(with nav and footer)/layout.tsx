import { SmoothScrollProvider } from "@shared/components/providers/SmoothScrollProvider";
import { NavAndFooterWrapper } from "@shared/components/NavAndFooterWrapper";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { CmsDataProvider } from "@features/cms/components/CmsDataProvider";

const WithNavLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) => {
  const { locale = "en" } = (await params) || {};
  const [contactData, homeData] = await Promise.all([
    getCmsPageData("contact", locale),
    getCmsPageData("home", locale),
  ]);

  return (
    <CmsDataProvider initialData={{ contact: contactData, home: homeData }}>
      <SmoothScrollProvider>
        <NavAndFooterWrapper>
          <main className="min-h-screen w-full bottom-0 sticky">
            {children}
          </main>
        </NavAndFooterWrapper>
      </SmoothScrollProvider>
    </CmsDataProvider>
  );
};

export default WithNavLayout;
