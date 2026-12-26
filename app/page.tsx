import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import Nav from "@/components/Nav";
import OpenSource from "@/components/OpenSource";
import PetalFall from "@/components/PetalFall";
import Portrait from "@/components/Portrait";
import Projects from "@/components/Projects";
import Roots from "@/components/Roots";
import Work from "@/components/Work";
import { person } from "@/lib/content";
import { getForks } from "@/lib/github";

export default async function Page() {
  const forks = await getForks();
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <section id="about" className="about">
          <Roots />
          <div className="about-in">
            <Portrait />
            <div className="about-copy">
              <h2>About me</h2>
              <p className="lede">I like owning a product all the way down: the screen someone taps, the API behind it, and the table it lands in.</p>
              <p>I&apos;m an aerospace engineer from IIT Kanpur and IIT Bombay who moved into software. Today I build and ship web and mobile apps at Athena Education, contribute to open source, and study low-level and system design in Java.</p>
              <p>I have solved more than 1,500 algorithm problems, about 700 on <a href={person.leetcode} target="_blank" rel="noreferrer">LeetCode</a> and 800 on <a href={person.gfg} target="_blank" rel="noreferrer">GeeksforGeeks</a>.</p>
            </div>
          </div>
        </section>
        <Journey />
        <Work />
        <Projects />
        <OpenSource forks={forks} />
        <section id="contact" className="contact" data-tone="dusk">
          <PetalFall />
          <div>
            <h2>Hiring a software engineer?</h2>
            <p>I&apos;m open to software engineering roles at product companies. Email is the fastest way to reach me.</p>
            <a className="mail" href={`mailto:${person.email}`}>{person.email}</a>
            <p className="social">
              <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a href={person.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={person.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
