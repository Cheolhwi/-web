import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import { AppRoutes } from "./AppRoutes";

const galleryData = {
  themes: [
    {
      slug: "cardcaptor-sakura",
      title: "魔卡少女樱",
      order: 1,
      coverImage: "/artworks/cardcaptor-sakura/sakura/sakura-spring.svg",
      heroImages: ["/artworks/cardcaptor-sakura/sakura/sakura-spring.svg"],
      characters: [
        {
          slug: "sakura",
          title: "小樱",
          order: 1,
          themeSlug: "cardcaptor-sakura",
          coverImage: "/artworks/cardcaptor-sakura/sakura/sakura-spring.svg",
          images: [
            {
              slug: "sakura-spring",
              title: "Sakura Spring",
              src: "/artworks/cardcaptor-sakura/sakura/sakura-spring.svg",
              thumbnailSrc: "/artworks/cardcaptor-sakura/sakura/sakura-spring.svg",
              width: null,
              height: null
            },
            {
              slug: "sakura-bloom",
              title: "Sakura Bloom",
              src: "/artworks/cardcaptor-sakura/sakura/sakura-bloom.svg",
              thumbnailSrc: "/artworks/cardcaptor-sakura/sakura/sakura-bloom.svg",
              width: null,
              height: null
            }
          ]
        }
      ]
    }
  ]
};

describe("AppRoutes", () => {
  it("renders the home page hero and theme entry cards", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes galleryData={galleryData} />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Sakura Spring" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /魔卡少女樱/i })).toHaveAttribute(
      "href",
      "/cardcaptor-sakura"
    );
  });

  it("renders the matching theme page and its character cards from the route slug", () => {
    render(
      <MemoryRouter initialEntries={["/cardcaptor-sakura"]}>
        <AppRoutes galleryData={galleryData} />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "魔卡少女樱" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /小樱/i })).toHaveAttribute(
      "href",
      "/cardcaptor-sakura/sakura"
    );
  });

  it("opens the lightbox from the image query parameter and navigates between images", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/cardcaptor-sakura/sakura?image=sakura-spring"]}>
        <AppRoutes galleryData={galleryData} />
      </MemoryRouter>
    );

    const lightbox = screen.getByRole("dialog", { name: "Artwork preview" });
    expect(lightbox).toBeInTheDocument();
    expect(within(lightbox).getByRole("heading", { name: "Sakura Spring" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next artwork" }));

    expect(within(lightbox).getByRole("heading", { name: "Sakura Bloom" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close preview" }));

    expect(
      screen.queryByRole("dialog", { name: "Artwork preview" })
    ).not.toBeInTheDocument();
  });
});
