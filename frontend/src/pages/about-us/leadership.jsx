// frontend/src/pages/about-us/leadership.jsx
import { useEffect } from "react";
// import apiClient from "../../config/axios";
import useFeatureHeader from "../../hooks/useFeatureHeader";
import "./leadership.css";

const FEATURE_HEADER = {
  backgroundImage: "/images/heroes/about-us-hero.jpg",
  title: "Leadership Team",
  subtitle: "<Replace with suitable subtitle>"
};

/* ---------- Image paths (put these files in /public/images) ---------- */
const IMG = "/images/about";
const PHOTOS = "/images/about/leadership";

// Replace each "Name Here" with the real person's name.
// Photo options (all optional, only used when `photo` is set):
//   photo:    file name placed in /images/about/leadership
//   position: which part of the photo to keep centered, e.g. "46% 21%"
//   zoom:     1 = normal, 1.2 = zoom in a little
const TEAM = [
  { name: "Terrin & Jocelyn", role: "Youth Ministry Leader", photo: "terrin-jocelyn.jpg", position: "52% center" },
  { name: "Gladsy Denny", role: "Women's Ministry Leader", photo: "gladsy-denny.jpg", position: "46% 21%", zoom: 1.15 },
  { name: "Name Here", role: "Children's Ministry Leader" },
  { name: "Philips Mathew", role: "Worship Ministry Leader", photo:"philips-mathew.jpg", position: "center left", zoom: 1.2 },
  { name: "Sis Aji G Kurien", role: "Prayer Ministry Coordinator",photo: "aji_kurien.jpg", position: "center top" },
  { name: "Name Here", role: "Media Ministry Leader" },
  { name: "Name Here", role: "Hospitality Ministry Leader" },
  { name: "Name Here", role: "Facilities Ministry Leader" },
  { name: "Ms. Linette John", role: "Counselling Team Leader" },
];

export default function Leadership() {
  useFeatureHeader(FEATURE_HEADER);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="leadership">
      {/* Hero: same classes as the About Us page */}
      <section className="about-hero" style={{ backgroundImage: `url(${IMG}/hero.jpg)` }}>
        <h1 className="about-hero__title">OUR TEAM</h1>
      </section>

      {/* Team grid */}
      <section className="leadership__team">
        <h2 className="leadership__heading">Meet our Leadership Team</h2>

        <div className="leadership__grid">
          {TEAM.map(({ name, role, photo, position, zoom }, i) => (
            <article key={`${role}-${i}`} className="leader-card">
              <div className="leader-card__avatar">
                {photo && (
                  <img
                    src={`${PHOTOS}/${photo}`}
                    alt={name}
                    loading="lazy"
                    style={{
                      objectPosition: position,
                      transform: zoom ? `scale(${zoom})` : undefined,
                    }}
                  />
                )}
              </div>
              <h3 className="leader-card__name">{name}</h3>
              <p className="leader-card__role">{role}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Our Leadership */}
      <section className="leadership__about">
        <div className="leadership__about-inner">
          <h2 className="leadership__heading">Our Leadership</h2>
          <h3 className="leadership__subheading">Shepherding with Purpose</h3>
          <p>
            At Gilgal AG Church, leadership is not about position but about serving people with Christ's heart. Every pastor, elder,
            ministry leader, and volunteer is committed to helping individuals grow spiritually while building a Christ-centered community
            rooted in prayer, discipleship, and love.
          </p>
        </div>
      </section>
    </div>
  );
}
