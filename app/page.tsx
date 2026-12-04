import BootLog from "@/components/BootLog";
import SkipLink from "@/components/SkipLink";
import StatusBar from "@/components/StatusBar";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import Hero from "@/components/sections/Hero";
import Log from "@/components/sections/Log";
import Nav from "@/components/sections/Nav";
import Projects from "@/components/sections/Projects";
import Stack from "@/components/sections/Stack";
import { GitHubProvider } from "@/lib/github-client";

export default function Home() {
  return (
    <GitHubProvider>
      <SkipLink />
      <BootLog />
      <div className="page-grid" aria-hidden="true" />
      <Nav />
      <main id="main">
        <Hero />
        <Projects />
        <About />
        <Stack />
        <Log />
        <Contact />
      </main>
      <Footer />
      <StatusBar />
    </GitHubProvider>
  );
}
