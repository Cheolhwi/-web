import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const IMAGE_EXTENSIONS = new Set([
  ".avif",
  ".gif",
  ".jpeg",
  ".jpg",
  ".png",
  ".svg",
  ".webp"
]);

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = join(ROOT_DIR, "..");
const DEFAULT_ARTWORKS_ROOT = join(PROJECT_DIR, "public", "artworks");
const DEFAULT_OUTPUT_PATH = join(PROJECT_DIR, "src", "data", "gallery.generated.json");

function slugToTitle(value) {
  return value
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

async function readJsonIfExists(path) {
  try {
    const content = await readFile(path, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return {};
    }

    throw error;
  }
}

async function listDirectories(path) {
  try {
    const entries = await readdir(path, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((left, right) => left.localeCompare(right));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function listImageFiles(path) {
  const entries = await readdir(path, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));
}

function toPublicAssetPath(artworksRoot, absolutePath) {
  const relativePath = relative(artworksRoot, absolutePath);
  return `/artworks/${relativePath.split(/[/\\]/g).join("/")}`;
}

function pickFirst(items) {
  return items.length > 0 ? items[0] : null;
}

function normalizeCharacterCatalogEntry(entry) {
  if (typeof entry === "string") {
    return { title: entry };
  }

  if (entry && typeof entry === "object") {
    return entry;
  }

  return {};
}

function resolveImageReference(themeSlug, characters, reference) {
  if (!reference) {
    return null;
  }

  if (reference.includes("/")) {
    return `/artworks/${themeSlug}/${reference}`;
  }

  for (const character of characters) {
    const image = character.images.find((item) => item.src.endsWith(`/${reference}`));
    if (image) {
      return image.src;
    }
  }

  return null;
}

async function buildCharacter(themeSlug, artworksRoot, themeDir, characterSlug, catalogEntry = {}) {
  const characterDir = join(themeDir, characterSlug);
  const fileMetadata = await readJsonIfExists(join(characterDir, "_character.json"));
  const metadata = { ...catalogEntry, ...fileMetadata };
  const imageFiles = await listImageFiles(characterDir);

  const images = imageFiles.map((fileName) => {
    const slug = fileName.slice(0, Math.max(0, fileName.length - extname(fileName).length));
    const src = toPublicAssetPath(artworksRoot, join(characterDir, fileName));

    return {
      assetName: fileName,
      slug,
      title: slugToTitle(slug),
      src,
      thumbnailSrc: src,
      width: null,
      height: null
    };
  });

  const coverImage =
    (metadata.coverImage &&
      images.find((image) => image.assetName === metadata.coverImage)?.src) ??
    pickFirst(images)?.src ??
    null;

  return {
    slug: characterSlug,
    title:
      typeof metadata.title === "string" && metadata.title.trim()
        ? metadata.title.trim()
        : slugToTitle(characterSlug),
    order: Number.isFinite(metadata.order) ? metadata.order : 999,
    themeSlug,
    coverImage,
    images: images.map(({ assetName: _assetName, ...image }) => image)
  };
}

function compareByOrderThenTitle(left, right) {
  const orderDifference = left.order - right.order;
  if (orderDifference !== 0) {
    return orderDifference;
  }

  return left.title.localeCompare(right.title, "zh-Hans");
}

export async function buildGalleryData({
  artworksRoot = DEFAULT_ARTWORKS_ROOT
} = {}) {
  const themeSlugs = await listDirectories(artworksRoot);

  const themes = [];
  for (const themeSlug of themeSlugs) {
    const themeDir = join(artworksRoot, themeSlug);
    const themeMetadata = await readJsonIfExists(join(themeDir, "_theme.json"));
    const characterCatalog = await readJsonIfExists(join(themeDir, "_characters.json"));
    const characterSlugs = await listDirectories(themeDir);

    const characters = await Promise.all(
      characterSlugs.map((characterSlug) =>
        buildCharacter(
          themeSlug,
          artworksRoot,
          themeDir,
          characterSlug,
          normalizeCharacterCatalogEntry(characterCatalog[characterSlug])
        )
      )
    );

    characters.sort(compareByOrderThenTitle);

    const resolvedCoverImage =
      resolveImageReference(themeSlug, characters, themeMetadata.coverImage) ??
      characters.find((character) => character.coverImage)?.coverImage ??
      null;

    const heroImages =
      Array.isArray(themeMetadata.heroImages) && themeMetadata.heroImages.length > 0
        ? themeMetadata.heroImages
            .map((reference) => resolveImageReference(themeSlug, characters, reference))
            .filter(Boolean)
        : characters
            .map((character) => character.coverImage)
            .filter(Boolean)
            .slice(0, 3);

    themes.push({
      slug: themeSlug,
      title:
        typeof themeMetadata.title === "string" && themeMetadata.title.trim()
          ? themeMetadata.title.trim()
          : slugToTitle(themeSlug),
      order: Number.isFinite(themeMetadata.order) ? themeMetadata.order : 999,
      coverImage: resolvedCoverImage,
      heroImages,
      characters
    });
  }

  themes.sort(compareByOrderThenTitle);

  return { themes };
}

export async function writeGalleryDataFile({
  artworksRoot = DEFAULT_ARTWORKS_ROOT,
  outputPath = DEFAULT_OUTPUT_PATH
} = {}) {
  const galleryData = await buildGalleryData({ artworksRoot });

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(galleryData, null, 2)}\n`, "utf8");

  return galleryData;
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  await stat(PROJECT_DIR);
  await writeGalleryDataFile();
}
