import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import Systems from "./components/Systems";
import Stage from "./scene/Stage";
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
      <main>
        <Hero />
        <Projects />
        <Systems />
      </main>
      <Stage />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
