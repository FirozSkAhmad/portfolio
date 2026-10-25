import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import Systems from "./components/Systems";
import About from "./components/About";
import InfoBand from "./components/InfoBand";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Stage from "./scene/Stage";
import { SPLIT_CANVASES } from "./scene/Scene3D";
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
        <About />
        <InfoBand />
        <Contact />
      </main>
      <Footer />
      {!SPLIT_CANVASES && <Stage />}
      <div className="grain" aria-hidden="true" />
    </>
  );
}
