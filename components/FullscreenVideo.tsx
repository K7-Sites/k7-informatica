"use client";

import { useRef, useState } from "react";
import type { SyntheticEvent } from "react";
import { flushSync } from "react-dom";

type FullscreenVideoProps = {
  src: string;
  label: string;
  poster: string;
};

/**
 * Facade de vídeo: até o clique, renderiza apenas a capa (imagem leve com lazy loading)
 * e um botão de play. O <video> só é montado — e o arquivo só é baixado — quando o
 * usuário decide assistir. Isso evita baixar MBs de vídeo no carregamento da página.
 */
export function FullscreenVideo({ src, label, poster }: FullscreenVideoProps) {
  const [active, setActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const openFullscreen = (event: SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget;
    if (document.fullscreenElement) return;

    if (typeof video.requestFullscreen === "function") {
      void video.requestFullscreen().catch(() => {
        // Some browsers require a direct user gesture to enter fullscreen.
      });
      return;
    }

    const iosVideo = video as HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    };
    iosVideo.webkitEnterFullscreen?.();
  };

  const activate = () => {
    // Monta o vídeo de forma síncrona para chamar play() ainda dentro do gesto do usuário
    // (necessário para autoplay com áudio e fullscreen, principalmente no iOS).
    flushSync(() => setActive(true));
    void videoRef.current?.play().catch(() => {
      // Se o navegador bloquear o play, os controles nativos continuam disponíveis.
    });
  };

  if (!active) {
    return (
      <button type="button" className="video-facade" onClick={activate} aria-label={`Assistir vídeo: ${label}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- capa já otimizada (WebP) e sem necessidade do otimizador */}
        <img src={poster} alt="" width={640} height={360} loading="lazy" decoding="async" />
        <span className="video-facade-play" aria-hidden="true"><i className="fa-solid fa-play" /></span>
      </button>
    );
  }

  return (
    <video ref={videoRef} poster={poster} controls preload="auto" playsInline aria-label={label} onPlay={openFullscreen}>
      <source src={src} type="video/mp4" />
      Seu navegador não suporta vídeo.
    </video>
  );
}
