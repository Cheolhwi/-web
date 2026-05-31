import type { ArtworkImage, Character, GalleryData, Theme } from "../types/gallery";
import type { HeroGalleryItem } from "../components/HeroGallery";

export function findTheme(galleryData: GalleryData, themeSlug?: string): Theme | null {
  if (!themeSlug) {
    return null;
  }

  return galleryData.themes.find((theme) => theme.slug === themeSlug) ?? null;
}

export function findCharacter(theme: Theme | null, characterSlug?: string): Character | null {
  if (!theme || !characterSlug) {
    return null;
  }

  return theme.characters.find((character) => character.slug === characterSlug) ?? null;
}

export function findImageIndex(images: ArtworkImage[], imageSlug?: string | null): number {
  if (!imageSlug) {
    return -1;
  }

  return images.findIndex((image) => image.slug === imageSlug);
}

export function buildHeroItems(galleryData: GalleryData): HeroGalleryItem[] {
  return galleryData.themes.flatMap((theme) => {
    const heroSources = theme.heroImages.length > 0 ? theme.heroImages : [];

    return heroSources.map((imageSrc, index) => {
      const character = theme.characters.find((item) =>
        item.images.some((image) => image.src === imageSrc)
      );
      const image = character?.images.find((item) => item.src === imageSrc);

      return {
        id: `${theme.slug}-${index}`,
        title: image?.title ?? theme.title,
        imageSrc,
        themeTitle: theme.title,
        characterTitle: character?.title
      };
    });
  });
}
