/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@shared/lib/utils";
import { ActionItem } from "@shared/types";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState, useRef, useMemo } from "react";
import { ChevronRight } from "lucide-react";
import React from "react";
import { useRouter } from "@/i18n/navigation";
import { CONTACT_INFO } from "@features/contact/data/contactData";
import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";

type Props = {
    items?: ActionItem[];
    isOnFooter?: boolean;
    isOnHomePage?: boolean;
    stickyOffset?: number;
    className?: string;
};

export const FloatingActionBar = ({
    items,
    isOnFooter = false,
    isOnHomePage,
    stickyOffset = 0,
    className = ""
}: Props) => {
    const router = useRouter();
    const cmsHome = useHomePageData();
    const fb = cmsHome?.floatingBar;

    const [isSticky, setIsSticky] = useState(false);
    const [isTouchingFooter, setIsTouchingFooter] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Dynamic items mapped from MongoDB home-cms (home-doc -> floatingBar)
    const processedItems = useMemo<ActionItem[]>(() => {
        const bookAppoint: ActionItem = {
            icon: "/icons/online-appointment.png",
            label: fb?.bookAppointment?.label || "Book Appointment",
            tooltip: (fb?.bookAppointment as any)?.tooltip || fb?.bookAppointment?.label || "Book Appointment",
            className: "bg-teal-50 hover:bg-teal-100 transition-all duration-300 ease-in-out",
            onClick: () => {
                const href = fb?.bookAppointment?.href || "/book-appointment";
                if (href.startsWith("http")) {
                    window.open(href, "_blank");
                } else {
                    router.push(href);
                }
            }
        };

        const hospitals: ActionItem = {
            icon: "/icons/hospital.png",
            label: fb?.hospitals?.label || "Hospitals",
            tooltip: (fb?.hospitals as any)?.tooltip || fb?.hospitals?.label || "Hospitals",
            className: "bg-indigo-50 hover:bg-indigo-100 transition-all duration-300 ease-in-out",
            onClick: () => {
                const href = fb?.hospitals?.href || CONTACT_INFO.locations?.[0]?.directMapURL || "/centers/network";
                if (href.startsWith("http")) {
                    window.open(href, "_blank");
                } else {
                    router.push(href);
                }
            }
        };

        const callUs: ActionItem = {
            icon: "/icons/phone.png",
            label: fb?.callUs?.label || "Call Us",
            tooltip: (fb?.callUs as any)?.tooltip || fb?.callUs?.label || "Call Us",
            className: "bg-pink-50 hover:bg-pink-100 transition-all duration-300 ease-in-out",
            onClick: () => {
                const phone = fb?.callUs?.phone || CONTACT_INFO.phoneNumbers?.secondary || "+917234006595";
                const cleanPhone = phone.replace(/[^\d+]/g, "");
                window.open(`tel:${cleanPhone}`, "_blank");
            }
        };

        const whatsapp: ActionItem = {
            icon: "/WhatsApp.svg",
            label: fb?.whatsapp?.label || "WhatsApp",
            tooltip: (fb?.whatsapp as any)?.tooltip || fb?.whatsapp?.label || "WhatsApp",
            className: "bg-green-50 hover:bg-green-100 transition-all duration-300 ease-in-out",
            onClick: () => {
                const num = fb?.whatsapp?.number ? fb.whatsapp.number.replace(/\D/g, "") : "7234006595";
                const fullNum = num.length === 10 ? `91${num}` : num;
                window.open(`https://api.whatsapp.com/send?phone=${fullNum}`, "_blank");
            }
        };

        // If items are passed in props, map and enrich them with MongoDB labels & tooltips
        if (items && items.length > 0) {
            return items.map((item, idx) => {
                if (item.icon?.includes("online-appointment") || idx === 0) {
                    return {
                        ...item,
                        label: fb?.bookAppointment?.label || item.label,
                        tooltip: (fb?.bookAppointment as any)?.tooltip || item.tooltip || fb?.bookAppointment?.label || item.label,
                        onClick: bookAppoint.onClick,
                    };
                }
                if (item.icon?.includes("hospital") || idx === 1) {
                    return {
                        ...item,
                        label: fb?.hospitals?.label || item.label,
                        tooltip: (fb?.hospitals as any)?.tooltip || item.tooltip || fb?.hospitals?.label || item.label,
                        onClick: hospitals.onClick,
                    };
                }
                if (item.icon?.includes("phone") || idx === 2) {
                    return {
                        ...item,
                        label: fb?.callUs?.label || item.label,
                        tooltip: (fb?.callUs as any)?.tooltip || item.tooltip || fb?.callUs?.label || item.label,
                        onClick: callUs.onClick,
                    };
                }
                if (item.icon?.includes("WhatsApp") || idx === 3) {
                    return {
                        ...item,
                        label: fb?.whatsapp?.label || item.label,
                        tooltip: (fb?.whatsapp as any)?.tooltip || item.tooltip || fb?.whatsapp?.label || item.label,
                        onClick: whatsapp.onClick,
                    };
                }
                return item;
            });
        }

        return [bookAppoint, hospitals, callUs, whatsapp];
    }, [fb, items, router]);

    // Check mobile viewport
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Handle scroll and intersection observer
    useEffect(() => {
        if (!isOnHomePage) {
            setIsSticky(true);
        }

        if (isOnFooter) return;

        const banner = document.getElementById("banner");
        const footer = document.getElementById("footer");

        const handleScroll = () => {
            if (!banner) return;
            const bannerRect = banner.getBoundingClientRect();
            setIsSticky(bannerRect.bottom <= stickyOffset);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        let observer: IntersectionObserver;

        if (footer) {
            observer = new IntersectionObserver(
                ([entry]) => {
                    setIsTouchingFooter(entry.isIntersecting);
                },
                {
                    root: null,
                    threshold: 0.1,
                    rootMargin: '20px'
                }
            );
            observer.observe(footer);
        }

        return () => {
            window.removeEventListener("scroll", handleScroll);
            if (observer && footer) observer.unobserve(footer);
        };
    }, [isOnHomePage, stickyOffset, isOnFooter]);

    if (isOnFooter) {
        return null;
    }

    // Render action button based on state
    const renderActionButton = (item: ActionItem, index: number) => {
        const tooltipText = item.tooltip || item.label;

        // Banner Mode (Mobile horizontal buttons with arrows/text)
        if (!isSticky && isMobile) {
            return (
                <Tooltip key={index}>
                    <TooltipTrigger asChild>
                        <Button
                            onClick={item.onClick}
                            variant="ghost"
                            className="flex flex-col items-center gap-1 px-2 py-2 hover:bg-transparent"
                        >
                            {item.icon && (
                                typeof item.icon === 'string' ? (
                                    <Image
                                        src={item.icon}
                                        width={24}
                                        height={24}
                                        alt={item.label}
                                        className="size-6 object-contain"
                                    />
                                ) : (
                                    React.createElement(item.icon, { className: "size-6" })
                                )
                            )}
                            <span className="text-xs font-medium text-center line-clamp-1">{item.label}</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">{tooltipText}</TooltipContent>
                </Tooltip>
            );
        }

        // Banner Mode (Desktop pills with text and right chevron)
        if (!isSticky && !isMobile) {
            return (
                <Tooltip key={index}>
                    <TooltipTrigger asChild>
                        <Button
                            onClick={item.onClick}
                            variant="ghost"
                            className={cn(
                                "flex items-center justify-between rounded-full px-5 py-3 border-none min-w-52 transition-all duration-300 hover:shadow-sm",
                                item.className
                            )}
                        >
                            <div className="flex items-center gap-2">
                                {item.icon && (
                                    typeof item.icon === 'string' ? (
                                        <Image
                                            src={item.icon}
                                            width={20}
                                            height={20}
                                            alt={item.label}
                                            className="size-5 object-contain"
                                        />
                                    ) : (
                                        React.createElement(item.icon, { className: "size-5" })
                                    )
                                )}
                                <span className="text-sm font-medium text-gray-800">{item.label}</span>
                            </div>
                            <ChevronRight className="size-4 text-gray-500" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">{tooltipText}</TooltipContent>
                </Tooltip>
            );
        }

        // Sticky Mode (Desktop - Vertical column of circular icons)
        if (isSticky && !isMobile) {
            return (
                <Tooltip key={index}>
                    <TooltipTrigger asChild>
                        <Button
                            onClick={item.onClick}
                            variant="ghost"
                            size="icon"
                            className={cn(
                                "w-12 h-12 rounded-full flex items-center justify-center shadow-sm mb-2 transition-transform hover:scale-105",
                                item.className
                            )}
                        >
                            {item.icon && (
                                typeof item.icon === 'string' ? (
                                    <Image
                                        src={item.icon}
                                        width={24}
                                        height={24}
                                        alt={item.label}
                                        className="size-6 object-contain"
                                    />
                                ) : (
                                    React.createElement(item.icon, { className: "size-6" })
                                )
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">{tooltipText}</TooltipContent>
                </Tooltip>
            );
        }

        // Mobile Sticky Mode (Bottom bar)
        return (
            <Tooltip key={index}>
                <TooltipTrigger asChild>
                    <Button
                        onClick={item.onClick}
                        variant="ghost"
                        className="flex flex-col items-center gap-1 px-1 py-2 hover:bg-transparent"
                    >
                        {item.icon && (
                            typeof item.icon === 'string' ? (
                                <Image
                                    src={item.icon}
                                    width={24}
                                    height={24}
                                    alt={item.label}
                                    className="size-6 object-contain"
                                />
                            ) : (
                                React.createElement(item.icon, { className: "size-6" })
                            )
                        )}
                        <span className="text-xs font-medium text-center line-clamp-1">{item.label}</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="top">{tooltipText}</TooltipContent>
            </Tooltip>
        );
    };

    return (
        <TooltipProvider>
            <AnimatePresence>
                {/* Sticky Mode (when scrolled past banner) */}
                {isSticky && !isTouchingFooter && (
                    <div
                        className={cn(
                            "z-50 fixed transition-all duration-300 ease-in-out",
                            {
                                "bottom-0 left-0 right-0 py-4 bg-indigo-50": isMobile,
                                "top-1/2 -translate-y-1/2 left-0 bg-transparent": !isMobile
                            },
                            className
                        )}
                        ref={containerRef}
                    >
                        <div className={cn(
                            "flex gap-3",
                            {
                                "flex-col": !isMobile,
                                "flex-row justify-evenly": isMobile,
                                "bg-white/10 backdrop-blur-sm p-3 rounded-r-2xl shadow-md": !isMobile && processedItems.length > 1
                            }
                        )}>
                            {processedItems.map(renderActionButton)}
                        </div>
                    </div>
                )}

                {/* Non-sticky Mode (when banner visible on desktop or mobile) */}
                {!isSticky && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}
                        transition={{ duration: 0.3 }}
                        className={cn(
                            "z-40",
                            {
                                "fixed bottom-0 left-0 right-0 py-4 bg-indigo-50": isMobile,
                                "absolute left-1/2 -translate-x-1/2 bottom-22.5": !isMobile
                            },
                            className
                        )}
                        ref={containerRef}
                    >
                        <div className={cn(
                            "flex gap-3 justify-evenly",
                            {
                                "flex-row justify-center": !isMobile,
                                "flex-row items-center w-full": isMobile
                            }
                        )}>
                            {processedItems.map(renderActionButton)}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </TooltipProvider>
    );
};
