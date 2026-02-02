import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./intro.css";

export default function Intro() {
  const navigate = useNavigate();
  const [showHero, setShowHero] = useState(false);

  useEffect(() => {
    // Show hero after loader
    const t1 = setTimeout(() => {
      setShowHero(true);
    }, 2200);

    // Navigate after intro animation
    const t2 = setTimeout(() => {
      navigate("/landing");
    }, 3800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [navigate]);

  return (
    <div className="intro-root">
      {/* LOADER */}
      {!showHero && (
        <div className="loader">
          <div className="elements">
            <div className="element">
              <span className="number">101</span>
              <span className="symbol">MD</span>
              <span className="name">Megamind</span>
            </div>
          </div>
        </div>
      )}

      {/* HERO */}
      <main className={`hero ${showHero ? "show" : ""}`}>
        <h1>MEGAMIND CREATIONS</h1>
        <p>be active • be innovative • be yourself</p>
      </main>
    </div>
  );
}
