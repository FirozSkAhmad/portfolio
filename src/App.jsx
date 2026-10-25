import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
import Nav from "./components/Nav";
import { usePointer, useSmoothScroll } from "./lib/motion";

export default function App() {
  useSmoothScroll();
  usePointer();

  return (
    <>
      <a className="skip-link" href="#work">
        Skip to content
      </a>
      <Preloader />
      <Cursor />
      <Nav />
      <main />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
