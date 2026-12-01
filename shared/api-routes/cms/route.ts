import { NextRequest, NextResponse } from "next/server";
import { getCmsPageData } from "@features/cms/lib/cms-db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pageSlug = searchParams.get("pageSlug") || "home";
    const locale = searchParams.get("locale") || undefined;

    const data = await getCmsPageData(pageSlug, locale);

    if (!data) {
      return NextResponse.json(
        { error: `Page "${pageSlug}" not found in CMS database.` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        pageSlug,
        locale: locale || "bilingual",
        data,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to fetch CMS page data: " + err.message },
      { status: 500 }
    );
  }
}

