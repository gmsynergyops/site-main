import BookAppointmentForm from '@features/appointments/components/BookAppointmentForm'
import React, { Suspense } from 'react'
import { Metadata } from 'next'
import appointmentSeo from '@features/appointments/data/seo/book-appointment.json'
import { buildLocalizedSeoMetadata, mergeSeoWithDb } from '@features/seo/lib/get-seo'
import { SeoJsonLd } from '@features/seo/components/SeoJsonLd'

export async function generateMetadata(props: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale = "en" } = await props.params;
  const currentLocale = (locale === "hi" ? "hi" : "en") as keyof typeof appointmentSeo;
  const data = appointmentSeo[currentLocale] || appointmentSeo.en;
  const baseMeta = buildLocalizedSeoMetadata("/book-appointment", locale, data);

  return mergeSeoWithDb("/book-appointment", locale, baseMeta);
}

const BookAppointmentPage = async (props: {
  params: Promise<{ locale?: string }>;
}) => {
  const { locale = "en" } = await props.params;
  return (
    <div className=' flex items-center justify-center w-full'>
      <SeoJsonLd path="/book-appointment" locale={locale} />
      <Suspense fallback={<div className="py-20 text-center">Loading Appointment Form...</div>}>
        <BookAppointmentForm/>
      </Suspense>
    </div>
  )
}

export default BookAppointmentPage
