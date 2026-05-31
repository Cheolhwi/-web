import type { ArtworkImage } from "../types/gallery";
import { ImageCard } from "./ImageCard";

type ArtworkGridProps = {
  images: ArtworkImage[];
  onSelect: (imageSlug: string) => void;
};

export function ArtworkGrid({ images, onSelect }: ArtworkGridProps) {
  return (
    <div className="artwork-grid">
      {images.map((image) => (
        <ImageCard
          key={image.slug}
          title={image.title}
          imageSrc={image.thumbnailSrc}
          onClick={() => onSelect(image.slug)}
        />
      ))}
    </div>
  );
}
