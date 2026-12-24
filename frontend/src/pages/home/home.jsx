// frontend/src/pages/home/home.jsx
import { useEffect, useRef, useState } from "react";
import WhatsAppButton from "../../components/whatsapp/whatsapp";
import intro1 from "../../assets/home/intro1.png";
import "./home.css";

import VideoCard from "./videoCard";
import { useLatestSermons, useLiveStream } from "../../hooks/useVideos";
import { useOutletContext } from "react-router-dom";
import apiClient from "../../config/axios";
import useFeatureHeader from "../../hooks/useFeatureHeader";
import "./home.css";

const FEATURE_HEADER = {
  backgroundImage: "/images/heroes/home-hero.jpg",
  title: "Home",
  subtitle: "Welcome to our church!"
};

/* ---------- Image paths (put these files in /public/images) ---------- */
const IMG = {
  intro1: "/images/home/intro-1.png",
  intro2: "/images/about/bible.jpg",
  pastor: "/images/heroes/about-us-hero.jpg",
  phone: "/images/ocl-app/app-phone.png",
  appStore: "/images/ocl-app/app-store.png",
  playStore: "/images/ocl-app/google-play.png"
};

/* ---------- Static data ---------- */
const INFO = [
  { icon: "🕘", title: "Sunday Service", text: "9:00 AM - 11:00 AM" },
  { icon: "📍", title: "Location", text: "Singasandra, Bangalore" },
  { icon: "👥", title: "Join Our Community", text: "All Are Welcome" }
];

const QUICK_CARDS = [
  { icon: "📖", title: "Daily Devotion", text: "Read Today", tone: "pink" },
  { icon: "✨", title: "Motivation", text: "Get Inspired", tone: "blue" },
  { icon: "📜", title: "Scripture", text: "Explore Word", tone: "green" }
];

const BELIEFS = [
  {
    title: "Our Mission",
    tone: "purple",
    text: "To glorify God by making disciples of Jesus Christ who are equipped to live out their faith and serve others with love and compassion."
  },
  {
    title: "Our Vision",
    tone: "teal",
    text: "To be a church where everyone can find hope, healing, and home. A place where lives are transformed by God's grace and people are empowered to make a difference."
  },
  {
    title: "Our Belief",
    tone: "olive",
    text: "We believe in the Bible as God's inspired Word, salvation through Jesus Christ alone, and the power of the Holy Spirit to transform lives and communities."
  }
];

const EXPECT = [
  {
    icon: "🫂",
    text: "Come as you are! We have a relaxed, welcoming environment where you can feel comfortable being yourself."
  },
  {
    icon: "🙌",
    text: "Our worship is contemporary and heartfelt, designed to help you connect with God in a meaningful way."
  },
  {
    icon: "✝️",
    text: "Messages that apply biblical truth to everyday living, helping you grow in your faith and relationship with God."
  }
];

// Add a youtubeId to show a video, leave it empty for a placeholder card
// const SERMONS = [{ youtubeId: "" }, { youtubeId: "" }, { youtubeId: "" }];

const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

const formatEventDate = (dateStr) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return `${WEEKDAY_NAMES[d.getDay()]}, ${MONTH_NAMES[month - 1]} ${day}`;
};

/* ---------- Hooks ---------- */

// Adds the "is-visible" class when an element scrolls into view
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-visible");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

// Wrapper that animates any card when it enters the viewport
function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

// Time left until the next Sunday service at 9:00 AM
function getNextService() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(9, 0, 0, 0);
  const daysToSunday = (7 - now.getDay()) % 7;
  next.setDate(now.getDate() + daysToSunday);
  if (next <= now) next.setDate(next.getDate() + 7);
  return next;
}

function useCountdown() {
  const calc = () => {
    const diff = Math.max(0, getNextService() - new Date());
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff / 3600000) % 24),
      mins: Math.floor((diff / 60000) % 60),
      secs: Math.floor((diff / 1000) % 60)
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

const pad = (n) => String(n).padStart(2, "0");

function HomeBannerContent() {
  return (
    <section className="ocl-app">
      <Reveal className="ocl-app__text">
        <h2>
          Experience faith at your fingertips: Introducing <em>OurChurchLink App!</em>
        </h2>
        <p>
          Stay spiritually anchored wherever life takes you. Experience uninterrupted connection to Gilgal AG: stream live services with
          real-time prayer chat, receive dawn devotion, also access pastor sermon notes offline anytime.
        </p>
        <div className="ocl-app__download">
          <span>DOWNLOAD NOW</span>
          <a href="#" aria-label="Download on the App Store">
            <img src={IMG.appStore} alt="App Store" />
          </a>
          <a href="#" aria-label="Get it on Google Play">
            <img src={IMG.playStore} alt="Google Play" />
          </a>
        </div>
      </Reveal>
      <Reveal className="ocl-app__phone" delay={150}>
        <div className="ocl-app__circle">
          <img src={IMG.phone} alt="OurChurchLink app preview" />
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  useFeatureHeader(FEATURE_HEADER);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const time = useCountdown();
  const live = useLiveStream();
const { sermons, status } = useLatestSermons(4);

// A live stream comes first, then the newest sermons, three cards in total
const videos = [...(live ? [live] : []), ...sermons.filter((s) => s.id !== live?.id)].slice(0, 3);
  const { setBanner } = useOutletContext();
  useEffect(() => {
    setBanner(<HomeBannerContent />);
    return () => setBanner(null);
  }, [setBanner]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const today = new Date();
        const startDate = today.toISOString().split("T")[0];
        const future = new Date(today);
        future.setDate(future.getDate() + 90);
        const endDate = future.toISOString().split("T")[0];

        const res = await apiClient.get("/calendar", {
          params: { startDate, endDate, status: "scheduled" }
        });
        if (!res.data.success) throw new Error();

        const sorted = res.data.events
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 3)
          .map((e) => ({
            date: formatEventDate(e.date),
            title: e.title,
            text: e.description,
            img: ""
          }));

        setEvents(sorted);
      } catch {
        setEvents([]);
      } finally {
        setEventsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="home">
      {/* ===== Info strip ===== */}
      <Reveal as="section" id="info" className="info-strip">
        {INFO.map((i) => (
          <div className="info-strip__item" key={i.title}>
            <span className="info-strip__icon">{i.icon}</span>
            <div>
              <strong>{i.title}</strong>
              <small>{i.text}</small>
            </div>
          </div>
        ))}
      </Reveal>

      {/* ===== Intro ===== */}
      <section className="intro">
        <Reveal as="img" className="intro__img intro__img--left reveal--left" src={IMG.intro1} alt="Members in conversation" />
        <Reveal as="img" className="intro__img intro__img--right reveal--right" src={IMG.intro2} alt="Open Bible" />

        <Reveal className="intro__text">
          <h2>Let's Grow in Faith Together</h2>
          <p>
            Gilgal AG is a Spirit-filled community in the heart of Bangalore, where you can experience the power of God's love. Join us on a
            transformative journey of faith, fellowship, and spiritual growth as we embrace the Holy Spirit's guidance and the timeless
            truth of God's Word.
          </p>
        </Reveal>

        <div className="intro__cards">
          {QUICK_CARDS.map((c, i) => (
            <Reveal as="a" href="#" key={c.title} delay={i * 120} className={`quick-card tone-${c.tone}`}>
              <span className="quick-card__icon">{c.icon}</span>
              <strong>{c.title}</strong>
              <small>{c.text}</small>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== Pastor message ===== */}
      <section className="pastor">
        <Reveal className="pastor__photo reveal--left">
          <img src={IMG.pastor} alt="Pr. Denny Sam" />
        </Reveal>
        <Reveal className="pastor__text reveal--right" delay={150}>
          <h2>
            Message from
            <br />
            Our Pastor
          </h2>
          <p>
            Welcome to Gilgal AG! I'm so glad you're here visiting our website. Whether you're searching for a church home, or simply
            curious, I believe it's not by accident that you've landed here. We opened our home in Bangalore as a place of worship in 1996.
            Since then, the Holy Spirit has faithfully led us in establishing Gilgal AG Church.
          </p>
          <p>
            What began with just five believers baptized in November 1996 has grown steadily over the years. Today, we gather every Sunday
            for worship at Singasandra, led and empowered by the Holy Spirit. Our heart is to see lives transformed by the Gospel of Jesus
            Christ and to build a community where everyone feels welcomed and loved as they grow in their faith. We believe God is moving
            powerfully today, and we would love for you to join us on this journey.
          </p>
          <p className="pastor__name">Pr. Denny Sam</p>
        </Reveal>
      </section>

      {/* ===== What we stand for ===== */}
      <section className="section">
        <Reveal as="h2" className="section__title">
          What we Stand for
        </Reveal>
        <div className="grid grid--3">
          {BELIEFS.map((b, i) => (
            <Reveal key={b.title} delay={i * 120} className={`belief-card tone-${b.tone}`}>
              <p>{b.text}</p>
              <h3>{b.title}</h3>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== What to expect ===== */}
      <section className="expect">
        <Reveal as="h2" className="section__title">
          What to Expect
        </Reveal>
        <div className="grid grid--3">
          {EXPECT.map((e, i) => (
            <Reveal key={i} delay={i * 120} className="expect__item">
              <span className="expect__icon">{e.icon}</span>
              <p>{e.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== Sermons ===== */}
<section className="section">
  <Reveal as="h2" className="section__title">Watch our latest Sermons</Reveal>

  {status === "error" && !live && (
    <p className="home-sermons__message">Sermons are unavailable right now. Please check back soon.</p>
  )}

  <div className="grid grid--3">
    {status === "loading" && videos.length === 0
      ? [0, 1, 2].map((i) => <div key={i} className="vc-skeleton" />)
      : videos.map((v, i) => (
          <Reveal key={v.id} delay={i * 120}>
            <VideoCard video={v} />
          </Reveal>
        ))}
  </div>
</section>

      {/* ===== Sermons =====
      <section className="section">
        <Reveal as="h2" className="section__title">
          Watch our latest Sermons
        </Reveal>
        <div className="grid grid--3">
          {SERMONS.map((s, i) => (
            <Reveal key={i} delay={i * 120} className="sermon-card">
              {s.youtubeId && (
                <iframe src={`https://www.youtube.com/embed/${s.youtubeId}`} title={`Sermon ${i + 1}`} allowFullScreen loading="lazy" />
              )}
            </Reveal>
          ))}
        </div>
      </section> */}

      {/* ===== Countdown ===== */}
      <section className="section countdown">
        <Reveal as="h2" className="section__title">
          Don't miss the next Service
        </Reveal>
        <Reveal className="countdown__row reveal--zoom" role="timer" aria-live="off">
          {[
            ["DAYS", time.days],
            ["HRS", time.hours],
            ["MINS", time.mins],
            ["SECS", time.secs]
          ].map(([label, value], i) => (
            <div className="countdown__unit" key={label}>
              {i > 0 && <span className="countdown__colon">:</span>}
              <div>
                <strong>{pad(value)}</strong>
                <small>{label}</small>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* ===== Upcoming events ===== */}
      <section className="events">
        <Reveal className="events__intro reveal--left">
          <h2>Upcoming Events</h2>
          <p>Mark your calenders</p>
          <a href="/events" className="btn btn--gold btn--small">
            VIEW ALL EVENTS →
          </a>
        </Reveal>
        <div className="events__list">
          <div className="events__list">
            {eventsLoading ? (
              <p style={{ fontSize: "0.85rem" }}>Loading events...</p>
            ) : events.length === 0 ? (
              <p style={{ fontSize: "0.85rem" }}>No upcoming events.</p>
            ) : (
              events.map((e, i) => (
                <Reveal key={e.title} delay={i * 120} className="event-card">
                  <div className="event-card__img">{e.img ? <img src={e.img} alt={e.title} /> : <div className="event-card__empty" />}</div>
                  <small className="event-card__date">{e.date}</small>
                  <h3>{e.title}</h3>
                  <p>{e.text}</p>
                  <a href="/events" className="event-card__link">
                    VIEW DETAILS ↗
                  </a>
                </Reveal>
              ))
            )}
          </div>
        </div>
      </section>
<WhatsAppButton />
      
    </div>
  );
}
