import type { Character } from "../types/gallery";
import { ImageCard } from "./ImageCard";

type CharacterGridProps = {
  themeSlug: string;
  characters: Character[];
};

export function CharacterGrid({ themeSlug, characters }: CharacterGridProps) {
  return (
    <div className="card-grid">
      {characters.map((character) => (
        <ImageCard
          key={character.slug}
          title={character.title}
          imageSrc={character.coverImage}
          to={`/${themeSlug}/${character.slug}`}
          caption={`${character.images.length} 张作品`}
        />
      ))}
    </div>
  );
}
