"use client";

import { useHomePageData } from "@features/home/data/cms-json/useHomePageData";

interface HomepageVideoProps {
    video?: {
        desktop: string;
        mobile: string;
        poster: string;
    };
}

export default function HomepageVideo({ video }: HomepageVideoProps) {
    const cmsData = useHomePageData();
    const videoData = video || cmsData.hero.videos;

    return (
        <video
            preload="none"
            autoPlay
            loop
            muted
            playsInline
            poster={videoData.poster}
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden="true"
            tabIndex={-1}
        >
            <source
                src={videoData.mobile}
                media="(max-width: 767px)"
                type="video/mp4"
            />
            <source
                src={videoData.desktop}
                type="video/mp4"
            />
        </video>
    );
}
