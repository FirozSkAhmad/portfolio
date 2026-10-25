import { usePointer, useSmoothScroll } from "./lib/motion";

export default function App() {
  useSmoothScroll();
  usePointer();

  return <main />;
}
