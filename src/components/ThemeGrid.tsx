import type { Theme } from "../types/gallery";
import { ImageCard } from "./ImageCard";

type ThemeGridProps = {
  themes: Theme[];
};

export function ThemeGrid({ themes }: ThemeGridProps) {
  return (
    <div className="card-grid">
      {themes.map((theme) => (
        <ImageCard
          key={theme.slug}
          title={theme.title}
          imageSrc={theme.coverImage}
          to={`/${theme.slug}`}
          caption={`${theme.characters.length} 位角色`}
        />
      ))}
    </div>
  );
}
