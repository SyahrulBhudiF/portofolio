import { domAnimation, LazyMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type FC, useEffect, useLayoutEffect, useRef, useState } from "react";
import Magnetic from "@/components/ui/Magnetic";

export interface GalleryImage {
  src: string;
  srcSet?: string;
  alt: string;
  caption?: string;
}

interface Props {
  images: GalleryImage[];
  aspect?: string;
}

interface GalleryItemProps {
  image: GalleryImage;
  index: number;
  images: GalleryImage[];
  aspect?: string;
}

const ZoomImage: FC<{ image: GalleryImage; back: boolean }> = ({ image, back }) => {
  const viewport = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState<{ src: string; x: number; y: number } | null>(null);
  const point = zoom?.src === image.src ? zoom : null;
  if (zoom && !point) setZoom(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(
    null,
  );

  useLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame || !point) return;
    frame.scrollTo(point.x * frame.clientWidth, point.y * frame.clientHeight);
  }, [point]);

  return (
    <button
      ref={viewport}
      type="button"
      className="photo-zoom"
      aria-label={`${point ? "Zoom out" : "Zoom in"}: ${image.alt}`}
      aria-pressed={!!point}
      onClick={(event) => {
        if (event.detail && drag.current?.moved) return;
        const rect = event.currentTarget.getBoundingClientRect();
        setZoom(
          point
            ? null
            : {
                src: image.src,
                x: event.detail ? (event.clientX - rect.left) / rect.width : 0.5,
                y: event.detail ? (event.clientY - rect.top) / rect.height : 0.5,
              },
        );
      }}
      onPointerDown={(event) => {
        drag.current = null;
        if (!point || event.pointerType !== "mouse" || event.button !== 0) return;
        const frame = event.currentTarget;
        frame.setPointerCapture(event.pointerId);
        drag.current = {
          x: event.clientX,
          y: event.clientY,
          left: frame.scrollLeft,
          top: frame.scrollTop,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) < 4) return;
        start.moved = true;
        event.currentTarget.scrollTo(start.left - dx, start.top - dy);
      }}
    >
      <img
        key={image.src}
        className="gallery-frame"
        draggable={false}
        data-back={back || undefined}
        onLoad={(event) => event.currentTarget.setAttribute("data-ready", "")}
        onAnimationEnd={(event) => event.currentTarget.removeAttribute("data-ready")}
        src={image.src}
        decoding="async"
        alt={image.alt}
      />
    </button>
  );
};

// The selection belongs to the item that opened the dialog. That keeps the
// static gallery grid outside the state update when opening or paging images.
const GalleryItem: FC<GalleryItemProps> = ({ image, index, images, aspect }) => {
  const [slide, setSlide] = useState<{ at: number; back: boolean } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = slide !== null;
  const active = slide && images[slide.at];

  function step(delta: number) {
    setSlide(
      (current) =>
        current && { at: (current.at + delta + images.length) % images.length, back: delta < 0 },
    );
  }

  // showModal() puts the dialog in the top layer, which brings a real focus
  // trap, Escape handling, and an inert background — none of which a div with
  // role="dialog" would have given us.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Scroll locking is still ours; the top layer does not stop the page behind.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={() => setSlide({ at: index, back: false })}
        className="gallery-shot block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <Magnetic className="block">
          <span className="block border border-[#39274c] bg-[#ede3dc] p-1 shadow-[3px_3px_#39274c]">
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes={image.srcSet && "(max-width: 800px) 44vw, min(25vw, 420px)"}
              decoding="async"
              alt={image.alt}
              loading="lazy"
              style={aspect ? { aspectRatio: aspect } : undefined}
              className={aspect ? "block w-full object-contain" : "block w-full"}
            />
          </span>
        </Magnetic>
        {image.caption && (
          <span className="mt-2 block font-mono text-xs text-[#554562]">{image.caption}</span>
        )}
      </button>

      <dialog
        ref={dialogRef}
        className="photo-window"
        closedby="any"
        aria-label="Project gallery"
        onClose={() => setSlide(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        {active && (
          <figure>
            <button
              type="button"
              className="photo-close"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close gallery"
              title="Close (Esc)"
            >
              <X size={20} aria-hidden />
            </button>
            <ZoomImage image={active} back={slide.back} />
            <figcaption>
              <span aria-live="polite" aria-atomic="true">
                {active.caption ?? active.alt}
                <span className="sr-only">
                  {" "}
                  ({slide.at + 1} of {images.length})
                </span>
              </span>
              {images.length > 1 && (
                <div className="photo-controls">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous image">
                    <ArrowLeft size={19} aria-hidden />
                  </button>
                  <span aria-hidden="true">
                    {String(slide.at + 1).padStart(2, "0")} /{" "}
                    {String(images.length).padStart(2, "0")}
                  </span>
                  <button type="button" onClick={() => step(1)} aria-label="Next image">
                    <ArrowRight size={19} aria-hidden />
                  </button>
                </div>
              )}
            </figcaption>
          </figure>
        )}
      </dialog>
    </li>
  );
};

const ProjectGallery: FC<Props> = ({ images, aspect }) => {
  if (images.length === 0) return null;

  return (
    <LazyMotion features={domAnimation} strict>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(145px,30%)),1fr))] gap-4">
        {images.map((image, index) => (
          <GalleryItem
            key={image.src}
            image={image}
            index={index}
            images={images}
            aspect={aspect}
          />
        ))}
      </ul>
    </LazyMotion>
  );
};

export default ProjectGallery;
