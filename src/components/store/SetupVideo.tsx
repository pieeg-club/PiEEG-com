"use client";

/** Setup video on a store page. YouTube loads only after the visitor presses play. */

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { SetupVideoInfo } from "@/lib/setup-videos";

export default function SetupVideo({ video }: { video: SetupVideoInfo }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure id="setup-video" className="scroll-mt-36 mb-10">
      <div className="relative aspect-video overflow-hidden rounded-3xl border border-zinc-200 bg-black">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${video.title} (${video.length})`}
            className="group absolute inset-0 w-full h-full cursor-pointer"
          >
            {video.cover ? (
              <Image src={video.cover} alt="" fill sizes="(min-width: 1320px) 1264px, 100vw" className="object-cover" />
            ) : (
              // The video's own YouTube thumbnail, loaded by the visitor's browser (no YouTube player until play).
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.src.includes("hqdefault")) img.src = `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;
                  else img.style.display = "none";
                }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <span className="absolute right-3 bottom-3 sm:right-auto sm:left-8 sm:bottom-8 inline-flex items-center gap-2 sm:gap-3 rounded-full bg-white px-3.5 py-2 sm:px-7 sm:py-4 text-xs sm:text-lg font-bold text-zinc-900 group-hover:bg-cyan-300 transition-colors">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
              Watch the video, {video.length}
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-sm text-zinc-600">
        {video.note}{" "}
        <a
          href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2 text-zinc-900"
        >
          Open on YouTube
        </a>
      </figcaption>
    </figure>
  );
}
