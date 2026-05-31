import { useMemo, useState } from "react";

export type HeroGalleryItem = {
  id: string;
  title: string;
  imageSrc: string;
  themeTitle: string;
  characterTitle?: string;
};

type HeroGalleryProps = {
  items: HeroGalleryItem[];
};

function wrapIndex(index: number, length: number) {
  return (index + length) % length;
}

export function HeroGallery({ items }: HeroGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeItem = useMemo(() => items[activeIndex] ?? null, [activeIndex, items]);

  if (!activeItem) {
    return (
      <section className="hero-gallery hero-gallery--empty" aria-label="Hero gallery">
        <div className="hero-gallery__empty">
          <p>作品加载后会显示在这里。</p>
        </div>
      </section>
    );
  }

  return (
    <section className="hero-gallery" aria-label="Hero gallery">
      <div className="hero-gallery__media">
        <img
          className="hero-gallery__image"
          src={activeItem.imageSrc}
          alt={activeItem.title}
        />
        <div className="hero-gallery__overlay">
          <p className="hero-gallery__eyebrow">{activeItem.themeTitle}</p>
          <h2>{activeItem.title}</h2>
          {activeItem.characterTitle ? (
            <p className="hero-gallery__subtitle">{activeItem.characterTitle}</p>
          ) : null}
        </div>
        {items.length > 1 ? (
          <>
            <button
              type="button"
              className="hero-gallery__nav hero-gallery__nav--left"
              aria-label="Previous hero image"
              onClick={() =>
                setActiveIndex((currentIndex) => wrapIndex(currentIndex - 1, items.length))
              }
            >
              ‹
            </button>
            <button
              type="button"
              className="hero-gallery__nav hero-gallery__nav--right"
              aria-label="Next hero image"
              onClick={() =>
                setActiveIndex((currentIndex) => wrapIndex(currentIndex + 1, items.length))
              }
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      {items.length > 1 ? (
        <div className="hero-gallery__dots" aria-label="Hero image pagination">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`hero-gallery__dot${
                index === activeIndex ? " hero-gallery__dot--active" : ""
              }`}
              aria-label={`Go to hero image ${index + 1}`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
