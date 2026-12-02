"use client";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useDepartmentData } from "@features/departments/data/cms-json/useDepartmentsData";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";
import { cn } from "@shared/lib/utils";
import { DepartmentData } from "@shared/types";
import { AnimatePresence, motion } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    MinusIcon,
    PlusIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { ImageWithFallback } from "@shared/components/ImageWithFallback";
import { Badge } from "@/components/ui/badge";

export default function SliderWithTriggers() {
    const departmentData = useDepartmentData();
    const cmsData = useHomePageData();
    const specialties = cmsData?.specialties;
    const t = useTranslations('SliderWithTriggers');
    const featuredDepartments = departmentData.filter(dept => dept.isFeatured);
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextSlide = () => {
        if (!featuredDepartments.length) return;
        setCurrentIndex((prevIndex) => (prevIndex + 1) % featuredDepartments.length);
    };

    const prevSlide = () => {
        if (!featuredDepartments.length) return;
        setCurrentIndex((prevIndex) =>
            prevIndex === 0 ? featuredDepartments.length - 1 : prevIndex - 1
        );
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (!isHovered && featuredDepartments.length > 0) {
            interval = setInterval(() => {
                setCurrentIndex((prevIndex) => (prevIndex + 1) % featuredDepartments.length);
            }, 5000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isHovered, featuredDepartments.length]);

    // Keep currentIndex within valid bounds if featuredDepartments changes
    useEffect(() => {
        if (featuredDepartments.length > 0 && currentIndex >= featuredDepartments.length) {
            setCurrentIndex(0);
        }
    }, [featuredDepartments.length, currentIndex]);

    if (featuredDepartments.length === 0) {
        return null;
    }

    return (
        <div className="w-full flex flex-col gap-3 sm:gap-5 relative items-center justify-center px-2 sm:px-4">
            {/* Trigger Buttons */}
            <div className="flex items-center justify-normal w-full">
                <div className="flex overflow-x-auto gap-2 items-center justify-start w-full max-w-5xl px-2 sm:px-4 hide-scrollbar">
                    {featuredDepartments.map((slide, index) => (
                        <Button
                            key={slide.id}
                            className={cn(
                                "px-3 py-1 rounded-md border min-w-max cursor-pointer text-xs sm:text-sm",
                                currentIndex === index
                                    ? "bg-primary text-white border-primary"
                                    : "bg-transparent text-synergy-blue border-synergy-blue/80 hover:bg-primary/50 hover:text-white"
                            )}
                            onClick={() => setCurrentIndex(index)}
                        >
                            {slide.name}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Slider */}
            <div className="relative max-w-4xl w-full bg-white border border-neutral-200 hover:border-neutral-300 shadow-md hover:shadow-lg transition-all duration-300 rounded-xl">
                <div className="w-full flex justify-center items-center overflow-hidden rounded-xl">
                    <AnimatePresence mode="wait">
                        {featuredDepartments.map((department, index) =>
                            index === currentIndex ? (
                                <motion.div
                                    key={department.id}
                                    className="w-full p-0 mx-auto flex justify-center items-center"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5 }}
                                    onMouseEnter={() => setIsHovered(true)}
                                    onMouseLeave={() => setIsHovered(false)}
                                >
                                    <SliderCard props={department} t={t} />
                                </motion.div>
                            ) : null
                        )}
                    </AnimatePresence>
                </div>

                {/* Mobile Navigation Arrows */}
                <div className="md:hidden flex justify-between w-full absolute top-1/2 -translate-y-1/2 px-2">
                    <Button
                        size="icon"
                        aria-label="Previous specialty slide"
                        className="p-2 bg-white/90 text-primary rounded-full shadow-lg hover:bg-white z-20 size-8"
                        onClick={prevSlide}
                    >
                        <ChevronLeft className="size-4" />
                    </Button>
                    <Button
                        size="icon"
                        aria-label="Next specialty slide"
                        className="p-2 bg-white/90 text-primary rounded-full shadow-lg hover:bg-white z-20 size-8"
                        onClick={nextSlide}
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-col sm:flex-row justify-between w-full items-center gap-4 mt-4 sm:mt-6 px-2 sm:px-0">
                <Link href={specialties?.viewAllHref || "/services/all"} className="w-full sm:w-auto">
                    <Button
                        variant="default"
                        size="xl"
                        className="w-full sm:w-auto px-4 py-2 sm:px-6 sm:py-3 rounded-xl bg-indigo-800 text-white hover:bg-indigo-900"
                    >
                        {specialties?.viewAllLabel || t('viewAllSpecialities')}
                    </Button>
                </Link>

                <div className="hidden sm:flex space-x-2 sm:space-x-4">
                    <Button
                        size="icon"
                        aria-label="Previous specialty slide"
                        className="p-2 sm:p-3 bg-indigo-800 text-white rounded-full shadow-lg hover:bg-indigo-700 size-10 sm:size-12"
                        onClick={prevSlide}
                    >
                        <ChevronLeft className="size-4 sm:size-6" />
                    </Button>
                    <Button
                        size="icon"
                        aria-label="Next specialty slide"
                        className="p-2 sm:p-3 bg-indigo-800 text-white rounded-full shadow-lg hover:bg-indigo-700 size-10 sm:size-12"
                        onClick={nextSlide}
                    >
                        <ChevronRight className="size-4 sm:size-6" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

const SliderCard = ({ props, t }: { props: DepartmentData; t: (key: string) => string }) => {
    const [showAll, setShowAll] = useState(false);
    const [cardHovered, setCardHovered] = useState(false);

    return (
        <Card
            className={cn(
                "w-full flex flex-col md:flex-row p-3 sm:p-4 bg-transparent border-transparent shadow-none",
                props.index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            )}
            onMouseEnter={() => setCardHovered(true)}
            onMouseLeave={() => setCardHovered(false)}
        >
            {/* Image Section */}
            <div className="w-full md:w-2/5 flex justify-center items-start aspect-square p-2 sm:p-4">
                <div className="w-full h-full max-w-xs overflow-hidden rounded-lg shadow-sm relative">
                    {props.heroImage && (
                        <ImageWithFallback
                            fallbackSrc="/fallback-image.webp"
                            src={props.heroImage}
                            className={cn(
                                "object-cover object-center w-full h-full transition-all duration-300",
                                cardHovered && "md:scale-105"
                            )}
                            fill
                            sizes="(max-width: 768px) 90vw, 320px"
                            alt={`${props.name} department at Synergy Hospital Gorakhpur Purvanchal`}
                            priority={props.index === 0}
                            loading={props.index === 0 ? undefined : "lazy"}
                        />
                    )}
                </div>
            </div>

            {/* Content Section */}
            <div className="flex flex-col w-full md:w-3/5 justify-between px-0 sm:px-2 md:px-4 pt-3 sm:pt-4 md:pt-0">
                <CardHeader className="w-full px-0">
                    <CardTitle className="font-semibold text-left text-lg sm:text-xl md:text-2xl mb-1">
                        {props.name}
                    </CardTitle>
                    <CardDescription className="text-neutral-600 text-xs sm:text-sm leading-normal mb-2 line-clamp-3">
                        {props.heroTitle + " " + props.heroSubtitle} ...
                        <Link href={`/services/${props.slug}`} className="ml-1 sm:ml-2 underline hover:text-primary text-xs sm:text-sm">
                            {t('learnAbout')} {props.name}
                        </Link>
                    </CardDescription>
                </CardHeader>

                <CardContent className="w-full p-0!">
                    <p className="font-medium text-xs sm:text-sm mb-2">{t('topSpecialities')}</p>
                    <div className="flex flex-wrap gap-1 sm:gap-2 py-1">
                        {props.treatments?.items
                            ?.slice(0, showAll ? props.treatments.items.length : 3)
                            .map((item, index) => (
                                <Badge
                                    key={index}
                                    variant="outline"
                                    className="text-2.5 sm:text-xs text-primary border-primary/50"
                                >
                                    {item.title}
                                </Badge>
                            ))}

                        {props.treatments?.items && props.treatments.items.length > 3 && (
                            <Badge
                                variant="outline"
                                className="text-2.5 sm:text-xs cursor-pointer text-primary border-primary/50"
                                onClick={() => setShowAll(!showAll)}
                            >
                                {showAll ? (
                                    <MinusIcon className="size-2 sm:size-3 mr-1" />
                                ) : (
                                    <PlusIcon className="size-2 sm:size-3 mr-1" />
                                )}
                                {showAll ? t('less') : `${props.treatments.items.length - 3} ${t('more')}`}
                            </Badge>
                        )}
                    </div>
                </CardContent>

                <CardFooter className="flex flex-col sm:flex-row gap-2 px-0 bg-transparent">
                    <Link href={`/doctors/all?department=${encodeURIComponent(props.name)}`} className="w-full">
                        <Button
                            variant={"outline"}
                            className="w-full rounded-lg border-gray-300 py-1 px-3 text-xs sm:text-sm"
                        >
                            {t('findDoctor')}
                        </Button>
                    </Link>
                    <Link href={`/services/${props.slug}` || "#"} className="w-full">
                        <Button
                            variant={"default"}
                            className="w-full rounded-lg bg-synergy-blue hover:bg-synergy-blue/90 text-white py-1 px-3 text-xs sm:text-sm"
                        >
                            {t("exploreMore")}
                        </Button>
                    </Link>
                </CardFooter>
            </div>
        </Card>
    );
};
