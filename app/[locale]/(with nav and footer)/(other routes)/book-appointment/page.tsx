import BookAppointmentForm from '@features/appointments/components/BookAppointmentForm'
import React, { Suspense } from 'react'
import { Metadata } from 'next'
import appointmentSeo from '@features/appointments/data/seo/book-appointment.json'

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof appointmentSeo;
  const data = appointmentSeo[currentLocale] || appointmentSeo.en;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://synergy-website-alpha.vercel.app").replace(/\/$/, "");
  const canonicalPath = data.alternates?.canonical || (locale === "hi" ? "/hi/book-appointment" : "/book-appointment");
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  return {
    ...data,
    alternates: {
      ...data.alternates,
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/book-appointment`,
        hi: `${siteUrl}/hi/book-appointment`,
      },
    },
    openGraph: {
      ...data.openGraph,
      url: canonicalUrl,
      images: data.openGraph?.images?.map((img: any) => ({
        ...img,
        url: img.url.startsWith("http") ? img.url : `${siteUrl}${img.url}`,
      })),
    },
  } as unknown as Metadata;
}

const BookAppointmentPage = () => {
  return (
    <div className=' flex items-center justify-center w-full'>
      <Suspense fallback={<div className="py-20 text-center">Loading Appointment Form...</div>}>
        <BookAppointmentForm/>
      </Suspense>
    </div>
  )
}

export default BookAppointmentPage
