import { domAnimation, LazyMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type FC, useEffect, useRef, useState } from "react";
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
            <a
              href={active.src}
              target="_blank"
              rel="noopener"
              title="Open original image in a new tab"
            >
              <img
                className="gallery-frame"
                data-back={slide.back || undefined}
                onLoad={(event) => event.currentTarget.setAttribute("data-ready", "")}
                onAnimationEnd={(event) => event.currentTarget.removeAttribute("data-ready")}
                src={active.src}
                decoding="async"
                alt={active.alt}
              />
            </a>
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
