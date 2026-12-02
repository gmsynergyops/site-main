"use client";

import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";
import { useMediaCenterData } from "@features/media-center/data/cms-json/useMediaCenterData";
import { Link } from '@/i18n/navigation';
import Marquee from 'react-fast-marquee';
import { MdArrowOutward } from "react-icons/md";
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from "@shared/components/ImageWithFallback";
import { FaPlay } from "react-icons/fa6";

export const GalleryMarquee = () => {
    const cmsData = useHomePageData();
    const data = cmsData.galleryMarquee;
    const { mediaGallery } = useMediaCenterData();

    const galleryItems = (mediaGallery?.items && mediaGallery.items.length > 0)
        ? mediaGallery.items.map((item) => ({
            id: item.id,
            image: item.type === "video" ? (item.thumbnail || item.src || '') : (item.src || item.thumbnail || ''),
            title: item.title,
            type: item.type,
          }))
        : [];

    return (
        <div className="py-10 overflow-hidden w-full">
            <div className="p-3 flex flex-col items-center justify-start">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-left text-heading mb-4">
                    {data.title}
                </h2>
                <p className="text-lg md:text-lg text-gray-700 mb-8 max-w-4xl text-center">
                    {data.subtitle}
                </p>
            </div>

            <Marquee
                direction="left"
                speed={50}
                className="w-full py-8"
                gradient={false}
                pauseOnHover={true}
            >
                {galleryItems.map((item) => (
                    <div
                        key={item.id}
                        className="group relative overflow-hidden rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 mx-4"
                        style={{ width: '280px' }}
                    >
                        <div className="aspect-[4/5] relative">
                            <ImageWithFallback
                                fallbackSrc='/fallback-image.webp'
                                src={item.image}
                                alt={item.title ? `${item.title} - Synergy Hospital Gorakhpur` : "Synergy Hospital Gorakhpur Super Speciality Care"}
                                fill
                                sizes="280px"
                                loading="lazy"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {item.type === 'video' && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                    <div className="w-14 h-14 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full text-blue-600 transition-transform duration-300 group-hover:scale-110 shadow-lg">
                                        <FaPlay className="text-xl ml-1" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </Marquee>

            <div className="w-full sr-only flex items-center justify-center mt-6">
                <Link href={"/media-center#media-gallery"}>
                    <Button
                        className='capitalize flex items-center gap-2 px-8 py-6 rounded-full'
                        variant={"default"}
                    >
                        <span className="text-lg font-medium">View More</span>
                        <MdArrowOutward size={22} />
                    </Button>
                </Link>
            </div>
        </div>
    );
};
