"use client";

import { useEffect, useRef } from "react";

interface YoutubeBgmPlayerProps {
  isMuted: boolean;
  videoId?: string;
  startSeconds?: number;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          height: string | number;
          width: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function YoutubeBgmPlayer({
  isMuted,
  videoId = "42vwGaFe4T8",
  startSeconds = 607,
}: YoutubeBgmPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const isMutedRef = useRef<boolean>(isMuted);
  isMutedRef.current = isMuted;

  useEffect(() => {
    let isMounted = true;

    const initPlayer = () => {
      if (!isMounted || !containerRef.current || !window.YT?.Player || playerRef.current) {
        return;
      }
      playerRef.current = new window.YT.Player(containerRef.current, {
        height: "1",
        width: "1",
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: videoId,
          start: startSeconds,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(35);
            if (!isMutedRef.current) {
              event.target.unMute();
              event.target.playVideo();
            } else {
              event.target.mute();
            }
          },
          onStateChange: (event) => {
            // 0 = ENDED -> seamlessly replay from startSeconds
            if (event.data === 0 && !isMutedRef.current) {
              event.target.playVideo();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };
    }

    return () => {
      isMounted = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [videoId, startSeconds]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isMuted) {
        player.mute();
        player.pauseVideo();
      } else {
        player.unMute();
        player.setVolume(35);
        player.playVideo();
      }
    } catch {
      // ignore if player still initializing
    }
  }, [isMuted]);

  return (
    <div
      className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <div ref={containerRef} />
    </div>
  );
}
