import "@/App.css";
import "@/creative.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Story from "@/pages/Story";
import { useParams } from "react-router-dom";

const StoryRoute = () => <Story key={useParams().id} />;
import { Nav } from "@/components/Nav";
import { ThemeCord } from "@/components/ThemeCord";
import { Cursor } from "@/components/Cursor";
import { BlueprintGrid } from "@/components/BlueprintGrid";
import { PageTransitions } from "@/components/PageTransitions";
import { useSmoothScroll } from "@/lib/smoothScroll";

function App() {
  useSmoothScroll();
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      <BlueprintGrid />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <ThemeCord />
      <Cursor />
      <PageTransitions />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/museum-of-failures/:id" element={<StoryRoute />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
