import { Link } from '@/i18n/navigation';
import { ImageWithFallback } from '@shared/components/ImageWithFallback'
import { useTranslations } from 'next-intl';
import { CONTACT_INFO } from '@features/contact/data/contactData';

export const WhatsappReachOutButton = () => {
    const t = useTranslations('global');
    return (
        <Link
            href={CONTACT_INFO.whatsapp.url}
            target='_blank'
            className="rounded-full fixed right-2 z-50 shadow-lg size-12 animate-heartbeat
                      md:bottom-1 md:left-2
                      bottom-20" // Bottom position on mobile placed above floating bar
        >
            {/* WhatsApp Floating Button */}
            <ImageWithFallback
                fallbackSrc='/fallback-image.webp'
                src="/WhatsApp.svg"
                alt={t('whatsappButton')}
                width={80}
                height={80}
                className="size-full"
            />
        </Link>
    )
}
