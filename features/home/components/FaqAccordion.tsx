"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@shared/lib/utils";
import { useState } from "react";
import { useFaqItems } from "@features/website/data";

interface FaqAccordionProps {
    className?: string;
    items?: Array<{
        question: string;
        answer: string;
    }>;
}

export default function FaqAccordion({ className, items: propItems }: FaqAccordionProps) {
    const [openItem, setOpenItem] = useState<string | null>(null);
    const defaultItems = useFaqItems();
    const items = propItems || defaultItems;

    const handleToggle = (itemValue: string) => {
        setOpenItem((prev) => (prev === itemValue ? null : itemValue));
    };

    return (
        <Accordion type="single" collapsible className={cn("w-full space-y-3", className)}>
            {items.map((item, index) => {
                const value = `item-${index}`;
                const isOpen = openItem === value;

                return (
                    <div key={index}>
                        <AccordionItem value={value} className="border-none">
                            <AccordionTrigger
                                onClick={() => handleToggle(value)}
                                className="flex items-center justify-between w-full p-4 text-left bg-white rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
                            >
                                <span className="font-medium text-gray-900">{item.question}</span>
                            </AccordionTrigger>
                            {isOpen &&
                                <AccordionContent className="px-4 py-3 text-gray-600 bg-gray-50 rounded-b-lg">
                                    {item.answer}
                                </AccordionContent>
                            }
                        </AccordionItem>
                    </div>
                );
            })}
        </Accordion>
    );
}
