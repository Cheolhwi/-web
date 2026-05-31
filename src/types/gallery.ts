export type ArtworkImage = {
  slug: string;
  title: string;
  src: string;
  thumbnailSrc: string;
  width: number | null;
  height: number | null;
};

export type Character = {
  slug: string;
  title: string;
  order: number;
  themeSlug: string;
  coverImage: string | null;
  images: ArtworkImage[];
};

export type Theme = {
  slug: string;
  title: string;
  order: number;
  coverImage: string | null;
  heroImages: string[];
  characters: Character[];
};

export type GalleryData = {
  themes: Theme[];
};
