import { Breadcrumbs } from "../components/Breadcrumbs";
import { CharacterGrid } from "../components/CharacterGrid";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import type { Theme } from "../types/gallery";

type ThemePageProps = {
  theme: Theme | null;
};

export function ThemePage({ theme }: ThemePageProps) {
  if (!theme) {
    return (
      <main className="page-shell">
        <EmptyState
          title="找不到这个主题"
          description="请返回首页选择其他主题，或者确认链接是否正确。"
        />
      </main>
    );
  }

  return (
    <main className="page-shell">
      <Breadcrumbs items={[{ label: "首页", to: "/" }, { label: theme.title }]} />
      <section className="theme-hero">
        {theme.coverImage ? <img src={theme.coverImage} alt={theme.title} /> : null}
        <div className="theme-hero__overlay">
          <p className="theme-hero__eyebrow">主题</p>
          <h1>{theme.title}</h1>
        </div>
      </section>
      <section className="content-section">
        <SectionHeader
          title="角色分类"
          description="先选择角色，再进入该角色的作品图集。"
        />
        <CharacterGrid themeSlug={theme.slug} characters={theme.characters} />
      </section>
    </main>
  );
}
