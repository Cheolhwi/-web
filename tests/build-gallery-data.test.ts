import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { buildGalleryData } from "../scripts/build-gallery-data.mjs";

const tempDirs: string[] = [];

async function writeJson(path: string, value: unknown) {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function createArtworkFixture() {
  const root = await mkdtemp(join(tmpdir(), "gallery-fixture-"));
  tempDirs.push(root);

  const themeDir = join(root, "cardcaptor-sakura");
  const characterDir = join(themeDir, "sakura");
  const anotherCharacterDir = join(themeDir, "tomoyo");

  await mkdir(characterDir, { recursive: true });
  await mkdir(anotherCharacterDir, { recursive: true });

  await writeJson(join(themeDir, "_theme.json"), {
    title: "魔卡少女樱",
    order: 2,
    coverImage: "cover-sakura.svg",
    heroImages: ["cover-sakura.svg", "sakura-bloom.svg"]
  });

  await writeJson(join(characterDir, "_character.json"), {
    title: "小樱",
    order: 1,
    coverImage: "sakura-bloom.svg"
  });

  await writeFile(join(characterDir, "cover-sakura.svg"), "<svg />", "utf8");
  await writeFile(join(characterDir, "sakura-bloom.svg"), "<svg />", "utf8");
  await writeFile(join(anotherCharacterDir, "tomoyo-stage.svg"), "<svg />", "utf8");

  return root;
}

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map(async (dir) => {
      await import("node:fs/promises").then(({ rm }) =>
        rm(dir, { recursive: true, force: true })
      );
    })
  );
});

describe("buildGalleryData", () => {
  it("builds nested theme and character data with defaults from the artwork folders", async () => {
    const artworksRoot = await createArtworkFixture();

    const result = await buildGalleryData({ artworksRoot });

    expect(result.themes).toHaveLength(1);
    expect(result.themes[0]).toMatchObject({
      slug: "cardcaptor-sakura",
      title: "魔卡少女樱",
      order: 2,
      coverImage: "/artworks/cardcaptor-sakura/sakura/cover-sakura.svg"
    });
    expect(result.themes[0].heroImages).toEqual([
      "/artworks/cardcaptor-sakura/sakura/cover-sakura.svg",
      "/artworks/cardcaptor-sakura/sakura/sakura-bloom.svg"
    ]);

    expect(result.themes[0].characters).toHaveLength(2);
    expect(result.themes[0].characters[0]).toMatchObject({
      slug: "sakura",
      title: "小樱",
      coverImage: "/artworks/cardcaptor-sakura/sakura/sakura-bloom.svg"
    });
    expect(result.themes[0].characters[0].images[0]).toMatchObject({
      slug: "cover-sakura",
      title: "Cover Sakura",
      src: "/artworks/cardcaptor-sakura/sakura/cover-sakura.svg",
      thumbnailSrc: "/artworks/cardcaptor-sakura/sakura/cover-sakura.svg"
    });

    expect(result.themes[0].characters[1]).toMatchObject({
      slug: "tomoyo",
      title: "Tomoyo",
      coverImage: "/artworks/cardcaptor-sakura/tomoyo/tomoyo-stage.svg"
    });
  });

  it("auto-fills titles, cover images, and hero images when metadata files are missing", async () => {
    const root = await mkdtemp(join(tmpdir(), "gallery-fixture-"));
    tempDirs.push(root);

    const themeDir = join(root, "honkai-star-rail");
    const kafkaDir = join(themeDir, "kafka");
    const silverWolfDir = join(themeDir, "silver-wolf");

    await mkdir(kafkaDir, { recursive: true });
    await mkdir(silverWolfDir, { recursive: true });

    await writeFile(join(kafkaDir, "night-scene.png"), "png", "utf8");
    await writeFile(join(kafkaDir, "city-lights.png"), "png", "utf8");
    await writeFile(join(silverWolfDir, "arcade.png"), "png", "utf8");

    const result = await buildGalleryData({ artworksRoot: root });

    expect(result.themes[0]).toMatchObject({
      slug: "honkai-star-rail",
      title: "Honkai Star Rail",
      order: 999,
      coverImage: "/artworks/honkai-star-rail/kafka/city-lights.png"
    });
    expect(result.themes[0].heroImages).toEqual([
      "/artworks/honkai-star-rail/kafka/city-lights.png",
      "/artworks/honkai-star-rail/silver-wolf/arcade.png"
    ]);
    expect(result.themes[0].characters).toMatchObject([
      {
        slug: "kafka",
        title: "Kafka",
        coverImage: "/artworks/honkai-star-rail/kafka/city-lights.png"
      },
      {
        slug: "silver-wolf",
        title: "Silver Wolf",
        coverImage: "/artworks/honkai-star-rail/silver-wolf/arcade.png"
      }
    ]);
  });

  it("supports centralized character labels inside a theme-level _characters.json file", async () => {
    const root = await mkdtemp(join(tmpdir(), "gallery-fixture-"));
    tempDirs.push(root);

    const themeDir = join(root, "cardcaptor-sakura");
    const sakuraDir = join(themeDir, "sakura");
    const tomoyoDir = join(themeDir, "tomoyo");

    await mkdir(sakuraDir, { recursive: true });
    await mkdir(tomoyoDir, { recursive: true });

    await writeJson(join(themeDir, "_characters.json"), {
      sakura: "小樱",
      tomoyo: {
        title: "知世",
        order: 1,
        coverImage: "tomoyo-stage.png"
      }
    });

    await writeFile(join(sakuraDir, "battle-costume.png"), "png", "utf8");
    await writeFile(join(tomoyoDir, "tomoyo-stage.png"), "png", "utf8");

    const result = await buildGalleryData({ artworksRoot: root });

    expect(result.themes[0].characters).toMatchObject([
      {
        slug: "tomoyo",
        title: "知世",
        order: 1,
        coverImage: "/artworks/cardcaptor-sakura/tomoyo/tomoyo-stage.png"
      },
      {
        slug: "sakura",
        title: "小樱",
        order: 999,
        coverImage: "/artworks/cardcaptor-sakura/sakura/battle-costume.png"
      }
    ]);
  });
});
