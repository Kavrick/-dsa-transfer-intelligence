
import PlayerDirectory from "./PlayerDirectory";
import FindMatches from "./FindMatches";

const divisions = ["FBS", "FCS", "DII", "DIII", "NAIA", "JUCO"];

export default function Home() {
  return (
    <main>
      <nav className="navbar">
        <a href="/" className="brand">
          KAVRICK
          <span>ATHLETE PARTNERS</span>
        </a>
        <div className="navlinks">
          <a href="#matches">FIND MATCHES</a>
          <a href="#directory">PLAYER DIRECTORY</a>
          <a href="/schools">SCHOOLS</a>
          <a href="#about">ABOUT</a>
          <a href="https://tally.so/r/BE7YKY" className="navbutton">
            SUBMIT YOUR PROFILE
          </a>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">KAVRICK ATHLETE PARTNERS</p>
          <h1>
            OPPORTUNITY
            <br />
            MEETS <span>TALENT.</span>
          </h1>
          <p className="hero-description">
            Connecting college football talent with opportunities
            across every level of the game.
          </p>
          <div className="hero-actions">
            <a href="#matches" className="primary-button">
              FIND YOUR MATCHES →
            </a>
            <a href="https://tally.so/r/BE7YKY" className="secondary-button">
              SUBMIT YOUR PROFILE
            </a>
          </div>
        </div>
        <div className="hero-mark">K</div>
        <div className="hero-footer">
          BUILT FOR THE NEXT OPPORTUNITY.
        </div>
      </section>

      <section className="divisions">
        <p>ONE PLATFORM. EVERY LEVEL.</p>
        <div className="division-list">
          {divisions.map((division) => (
            <span key={division}>{division}</span>
          ))}
        </div>
      </section>

      <section className="directory" id="matches">
        <p className="eyebrow">THE KAVRICK MATCHING NETWORK</p>
        <FindMatches />
      </section>

      <section className="directory" id="directory">
        <p className="eyebrow">THE PLAYER NETWORK</p>
        <h2>DISCOVER THE NEXT DIFFERENCE MAKER.</h2>
        <p>
          Explore college football talent across six levels of
          competition. Player profiles, performance statistics
          and highlight film in one place.
        </p>

        <PlayerDirectory />
      </section>

      <section className="about" id="about">
        <p className="eyebrow">KAVRICK ATHLETE PARTNERS</p>
        <h2>MORE THAN A CONNECTION.</h2>
        <p>
          We believe opportunity should extend across every
          level of college football. Our mission is to help
          athletes gain visibility and connect with the
          opportunities ahead.
        </p>
      </section>

      <footer>
        <div className="brand">
          KAVRICK
          <span>ATHLETE PARTNERS</span>
        </div>
        <p>© 2026 KAVRICK ATHLETE PARTNERS. ALL RIGHTS RESERVED.</p>
      </footer>
    </main>
  );
}
