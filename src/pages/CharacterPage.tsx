import { useMemo } from "react";

import { ArtworkGrid } from "../components/ArtworkGrid";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { EmptyState } from "../components/EmptyState";
import { ImageLightbox } from "../components/ImageLightbox";
import { SectionHeader } from "../components/SectionHeader";
import { findImageIndex } from "../lib/gallery";
import type { Character, Theme } from "../types/gallery";

type CharacterPageProps = {
  theme: Theme | null;
  character: Character | null;
  imageSlug: string | null;
  onSelectImage: (imageSlug: string) => void;
  onCloseImage: () => void;
};

export function CharacterPage({
  theme,
  character,
  imageSlug,
  onSelectImage,
  onCloseImage
}: CharacterPageProps) {
  const activeImageIndex = useMemo(
    () => (character ? findImageIndex(character.images, imageSlug) : -1),
    [character, imageSlug]
  );
  const activeImage = character && activeImageIndex >= 0 ? character.images[activeImageIndex] : null;

  if (!theme || !character) {
    return (
      <main className="page-shell">
        <EmptyState
          title="找不到这个角色"
          description="请返回主题页选择其他角色，或者确认链接是否正确。"
        />
      </main>
    );
  }

  const navigateByStep = (step: number) => {
    if (!character.images.length) {
      return;
    }

    const nextIndex =
      activeImageIndex >= 0
        ? (activeImageIndex + step + character.images.length) % character.images.length
        : 0;

    onSelectImage(character.images[nextIndex].slug);
  };

  return (
    <main className="page-shell">
      <Breadcrumbs
        items={[
          { label: "首页", to: "/" },
          { label: theme.title, to: `/${theme.slug}` },
          { label: character.title }
        ]}
      />
      <section className="character-header">
        <div>
          <p className="character-header__eyebrow">角色</p>
          <h1>{character.title}</h1>
        </div>
        <p>点击任意缩略图即可放大浏览，并支持上一张/下一张切换。</p>
      </section>
      <section className="content-section">
        <SectionHeader
          title="作品图集"
          description={`当前共 ${character.images.length} 张插画。`}
        />
        <ArtworkGrid images={character.images} onSelect={onSelectImage} />
      </section>
      {activeImage ? (
        <ImageLightbox
          image={activeImage}
          onClose={onCloseImage}
          onPrevious={() => navigateByStep(-1)}
          onNext={() => navigateByStep(1)}
        />
      ) : null}
    </main>
  );
}
