"use client"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { cn } from "@shared/lib/utils"
import { LeaderCardProps } from '@shared/types'
import { useRouter } from '@/i18n/navigation'
import React from 'react'
// import { DownloadImageButton } from '../the-synergy-story/DownloadImageButton'
import { Button } from '@/components/ui/button'
import { ImageWithFallback } from "@shared/components/ImageWithFallback"
import { useTranslations } from 'next-intl'

export const LeaderCard: React.FC<LeaderCardProps> = ({
    image,
    name,
    role,
    description,
    onReadMore,
    // onDownload,
}) => {
    const router = useRouter()
    const t = useTranslations('global')

    return (
<Card className="h-full w-full flex flex-col justify-between bg-linear-to-t from-slate-100 to-transparent rounded-xl shadow-md overflow-hidden max-w-[640px] border-border/10 hover:border-border transition-colors duration-200 ease-in-out">
    <CardContent className="flex justify-center py-1 px-3">
        <div className="relative w-full h-88">
{
    name === "Dr. Saurabh Mishra" ?
    <ImageWithFallback
    fallbackSrc="/fallback-image.webp"
    src={image}
    alt={name}
    fill
    sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 320px"
    loading="lazy"
    className={cn("object-cover rounded-md  object-top")}
    priority={false}
    /> : <ImageWithFallback
    fallbackSrc="/fallback-image.webp"
    src={image}
    alt={name}
    fill
    sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 320px"
    loading="lazy"
    className={cn("object-cover rounded-md  object-center")}
    priority={false}
    />
}
        </div>
    </CardContent>

    <CardHeader className="px-4 pt-2 pb-1 space-y-1 w-full">
        <CardTitle className="text-base sm:text-lg font-semibold w-full overflow-hidden">
            {name}
        </CardTitle>
        <CardDescription className="text-sm text-gray-500 overflow-hidden">
            {role}
        </CardDescription>
        <CardDescription className="text-sm text-gray-700 w-full line-clamp-5 min-h-24">
            {description}
        </CardDescription>
    </CardHeader>

    <CardFooter className="flex justify-between items-center gap-2 px-4 py-2.5  bg-transparent min-h-12">
        <Button
            variant="default"
            className="text-xs sm:text-sm px-3 py-1.5"
            onClick={() => onReadMore && router.push(onReadMore)}
        >
            {t('readMore')}
        </Button>
        {/* <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.6 }}
        >
            <DownloadImageButton filePath={onDownload!} />
        </motion.div> */}
    </CardFooter>
</Card>

    )
}
