import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { HeroGallery } from "./HeroGallery";

describe("HeroGallery", () => {
  it("shows the next and previous hero image when navigation buttons are used", async () => {
    const user = userEvent.setup();

    render(
      <HeroGallery
        items={[
          {
            id: "sakura-spring",
            title: "Sakura Spring",
            imageSrc: "/artworks/cardcaptor-sakura/sakura/sakura-spring.svg",
            themeTitle: "魔卡少女樱",
            characterTitle: "小樱"
          },
          {
            id: "rin-magic",
            title: "Rin Magic",
            imageSrc: "/artworks/fate/rin/rin-magic.svg",
            themeTitle: "Fate",
            characterTitle: "远坂凛"
          }
        ]}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Sakura Spring" })
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Sakura Spring" })).toHaveAttribute(
      "src",
      "/artworks/cardcaptor-sakura/sakura/sakura-spring.svg"
    );

    await user.click(screen.getByRole("button", { name: "Next hero image" }));

    expect(
      screen.getByRole("heading", { name: "Rin Magic" })
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rin Magic" })).toHaveAttribute(
      "src",
      "/artworks/fate/rin/rin-magic.svg"
    );

    await user.click(screen.getByRole("button", { name: "Previous hero image" }));

    expect(
      screen.getByRole("heading", { name: "Sakura Spring" })
    ).toBeInTheDocument();
  });
});
