import { HeroGallery } from "../components/HeroGallery";
import { SectionHeader } from "../components/SectionHeader";
import { ThemeGrid } from "../components/ThemeGrid";
import { buildHeroItems } from "../lib/gallery";
import type { GalleryData } from "../types/gallery";

type HomePageProps = {
  galleryData: GalleryData;
};

export function HomePage({ galleryData }: HomePageProps) {
  const heroItems = buildHeroItems(galleryData);

  return (
    <main className="page-shell">
      <HeroGallery items={heroItems} />
      <section className="content-section">
        <SectionHeader
          title="主题分类"
          description="先按作品主题浏览，再进入具体角色查看完整图集。"
        />
        <ThemeGrid themes={galleryData.themes} />
      </section>
    </main>
  );
}
