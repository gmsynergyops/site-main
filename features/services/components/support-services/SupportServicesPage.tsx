"use client"
import { motion, Variants } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { ImageWithFallback } from "@shared/components/ImageWithFallback";
import { useSupportServices } from "@features/website/data";
import { useTranslations } from "next-intl";

const SupportServicesPage = () => {
    const supportServices = useSupportServices();
    const t = useTranslations("supportServicesPage");

    // Animation variants (keep opacity: 1 so SSR and crawlers render content immediately)
    const containerVariants = {
        hidden: { opacity: 1 },
        visible: { opacity: 1 },
    };

    const cardVariants: Variants = {
        hidden: { y: 0, opacity: 1 },
        visible: { y: 0, opacity: 1 },
        hover: {
            y: -10,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
        }
    };

    const imageVariants = {
        hover: {
            scale: 1.05,
            transition: {
                duration: 0.3
            }
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 to-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            {/* Header Section */}
            <div className="text-center mb-16">
                <h1 className="text-4xl font-extrabold text-primary font-display sm:text-5xl sm:tracking-tight lg:text-6xl">
                    {t('title')}
                </h1>
                <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-600 sm:mt-4">
                    {t('subtitle')}
                </p>
                <div className="mt-8 h-1 bg-linear-to-r from-blue-400 to-teal-400 w-24 mx-auto" />
            </div>

            {/* About Synergy Section */}
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden mb-16 p-8 relative">
                <div className="absolute inset-0 bg-linear-to-br from-blue-100 to-teal-100 opacity-20 rounded-xl" />
                <div className="relative z-10">
                    <h2 className="text-2xl font-bold text-primary font-display mb-4">{t('aboutTitle')}</h2>
                    <p className="text-gray-600 text-lg mb-4">
                        {t('aboutParagraph1')}
                    </p>
                    <p className="text-gray-600 text-lg">
                        {t('aboutParagraph2')}
                    </p>
                </div>
            </div>

            {/* Support Services Grid */}
            <motion.div
                initial={false}
                animate="visible"
                variants={containerVariants}
                className="max-w-7xl mx-auto grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            >
                {supportServices.map((service) => (
                    <motion.div
                        key={service.id}
                        variants={cardVariants}
                        whileHover="hover"
                        className="group relative overflow-hidden rounded-xl shadow-lg bg-white"
                    >
                        <div className="relative h-48 overflow-hidden">
                            <motion.div
                                variants={imageVariants}
                                className="relative size-full"
                            >
                                <ImageWithFallback
                                    fallbackSrc="/fallback-image.webp"
                                    src={service.image}
                                    fill
                                    alt={service.title}
                                    className="size-full object-contain"
                                />
                            </motion.div>
                        </div>

                        <div className="p-6">
                            <p className="text-gray-600 mb-6 text-lg">{service.description}</p>
                            <Link
                                href={service.link}
                                className="inline-flex items-center px-5 py-2.5 rounded-lg font-medium text-white bg-linear-to-r from-indigo-500 to-fuchsia-500 group-hover:from-indigo-400 group-hover:to-fuchsia-400 transition-all duration-300 shadow-md group-hover:shadow-lg"
                            >
                                {t('viewAll')}
                                <svg className="ml-2 -mr-1 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </Link>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

        </div>
    );
};

export default SupportServicesPage;
