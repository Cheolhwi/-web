import { Route, Routes, useParams, useSearchParams } from "react-router-dom";

import { findCharacter, findTheme } from "../lib/gallery";
import { CharacterPage } from "../pages/CharacterPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { ThemePage } from "../pages/ThemePage";
import type { GalleryData } from "../types/gallery";

type AppRoutesProps = {
  galleryData: GalleryData;
};

function ThemeRoute({ galleryData }: AppRoutesProps) {
  const params = useParams();
  const theme = findTheme(galleryData, params.themeSlug);
  return <ThemePage theme={theme} />;
}

function CharacterRoute({ galleryData }: AppRoutesProps) {
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = findTheme(galleryData, params.themeSlug);
  const character = findCharacter(theme, params.characterSlug);

  const updateImage = (imageSlug: string) => {
    setSearchParams({ image: imageSlug });
  };

  const clearImage = () => {
    setSearchParams({});
  };

  return (
    <CharacterPage
      theme={theme}
      character={character}
      imageSlug={searchParams.get("image")}
      onSelectImage={updateImage}
      onCloseImage={clearImage}
    />
  );
}

export function AppRoutes({ galleryData }: AppRoutesProps) {
  return (
    <Routes>
      <Route path="/" element={<HomePage galleryData={galleryData} />} />
      <Route path="/:themeSlug" element={<ThemeRoute galleryData={galleryData} />} />
      <Route
        path="/:themeSlug/:characterSlug"
        element={<CharacterRoute galleryData={galleryData} />}
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
