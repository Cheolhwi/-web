import { HashRouter } from "react-router-dom";

import galleryData from "../data/gallery.generated.json";
import { AppRoutes } from "./AppRoutes";

export function App() {
  return (
    <HashRouter>
      <AppRoutes galleryData={galleryData} />
    </HashRouter>
  );
}
