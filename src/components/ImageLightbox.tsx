import { useEffect } from "react";

import type { ArtworkImage } from "../types/gallery";

type ImageLightboxProps = {
  image: ArtworkImage;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function ImageLightbox({
  image,
  onClose,
  onPrevious,
  onNext
}: ImageLightboxProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
      if (event.key === "ArrowLeft") {
        onPrevious();
      }
      if (event.key === "ArrowRight") {
        onNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onNext, onPrevious]);

  return (
    <div className="lightbox-backdrop" onClick={onClose}>
      <section
        className="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Artwork preview"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="lightbox__close"
          aria-label="Close preview"
          onClick={onClose}
        >
          ×
        </button>
        <button
          type="button"
          className="lightbox__nav lightbox__nav--left"
          aria-label="Previous artwork"
          onClick={onPrevious}
        >
          ‹
        </button>
        <div className="lightbox__content">
          <img src={image.src} alt={image.title} />
          <div className="lightbox__meta">
            <h2>{image.title}</h2>
          </div>
        </div>
        <button
          type="button"
          className="lightbox__nav lightbox__nav--right"
          aria-label="Next artwork"
          onClick={onNext}
        >
          ›
        </button>
      </section>
    </div>
  );
}
