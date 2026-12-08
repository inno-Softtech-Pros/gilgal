import { useState } from "react";
import { Mail, MapPin, Phone, Send, User } from "lucide-react";
import "./contact.css";

const IMG = "/images/contact";

// Google Maps embed for Gilgal AG International Worship Center (English Church).
// This is the src from Google Maps > Share > Embed a map.
const MAP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d124459.95075085176!2d77.5135753625!3d12.883690600000024!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae146268a7fd79%3A0x8284a910076d05b0!2sGilgal%20AG%20International%20Worship%20Center%20(English%20Church)!5e0!3m2!1sen!2sin!4v1795494178048!5m2!1sen!2sin";

// Where the form is sent (a POST with JSON). While it is empty, nothing is sent: the
// form only shows the "thank you" message and logs the data in the browser console.
const SUBMIT_URL = "";

const FORM_TABS = ["General Message", "Prayer Request", "Message Pastor"];

// Fill in leader + phone for each area. While empty, "Coming soon" is shown on the back.
const AREA_GROUPS = [
  { name: "Electronic City", img: "area-electronic-city.jpg", leader: "", phone: "" },
  { name: "HSR Layout", img: "area-hsr-layout.jpg", leader: "", phone: "" },
  { name: "BTM Layout", img: "area-btm-layout.jpg", leader: "", phone: "" },
  { name: "Sarjapur Road", img: "area-sarjapur-road.jpg", leader: "", phone: "" },
  { name: "Whitefield & Hennur", img: "area-whitefield-hennur.jpg", leader: "", phone: "" },
];

function Field({ label, name, type = "text", required, className = "", multiline }) {
  const Control = multiline ? "textarea" : "input";
  return (
    <label className={`contact-field ${className}`}>
      <span>
        {label}
        {required && " *"}
      </span>
      <Control name={name} type={multiline ? undefined : type} required={required} />
    </label>
  );
}

function ContactForm() {
  const [tab, setTab] = useState(FORM_TABS[0]);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const isPrayer = tab === "Prayer Request";

  const changeTab = (name) => {
    setTab(name);
    setStatus("idle");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = { type: tab, ...Object.fromEntries(new FormData(form)) };
    if (isPrayer) data.confidential = Boolean(data.confidential);
    setStatus("sending");
    try {
      if (SUBMIT_URL) {
        const res = await fetch(SUBMIT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        console.info("Contact form (not sent yet, set SUBMIT_URL):", data);
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="contact-card">
      <div className="contact-tabs" role="tablist" aria-label="Message type">
        {FORM_TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === name}
            className="contact-tab"
            onClick={() => changeTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <form
        className={`contact-form${isPrayer ? " contact-form--prayer" : ""}`}
        onSubmit={onSubmit}
      >
        <Field label="First Name" name="firstName" required />
        <Field label="Last Name" name="lastName" required />
        <Field label="Email Address" name="email" type="email" required />
        <Field label="Phone Number" name="phone" type="tel" className="contact-field--left" />
        <Field
          label={isPrayer ? "Prayer Request" : "Message"}
          name="message"
          required
          multiline
          className="contact-field--full"
        />

        {isPrayer && (
          <label className="contact-check">
            <input type="checkbox" name="confidential" />
            <span>Keep this prayer request confidential</span>
          </label>
        )}

        <div className="contact-form__footer">
          <p className="contact-form__status" role="status">
            {status === "sent" && "Thank you! We have received your message."}
            {status === "error" && "Sorry, something went wrong. Please try again."}
          </p>
          <button type="submit" className="contact-send" disabled={status === "sending"}>
            <Send size={20} strokeWidth={1.75} aria-hidden="true" />
            {status === "sending" ? "Sending..." : "Send Message"}
          </button>
        </div>
      </form>
    </div>
  );
}

function AreaCard({ name, img, leader, phone }) {
  const [flipped, setFlipped] = useState(false);
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <li className={`area-card${flipped ? " is-flipped" : ""}`}>
      <div className="area-card__inner">
        {/* Front */}
        <div className="area-card__face area-card__front" aria-hidden={flipped}>
          <img src={`${IMG}/${img}`} alt="" loading="lazy" />
          <div className="area-card__body">
            <h3>{name}</h3>
            <button
              type="button"
              className="area-card__more"
              onClick={() => setFlipped(true)}
              tabIndex={flipped ? -1 : 0}
              aria-expanded={flipped}
            >
              More
            </button>
          </div>
        </div>

        {/* Back */}
        <div className="area-card__face area-card__back" aria-hidden={!flipped}>
          <h3 className="area-card__back-title">{name}</h3>

          <div className="area-card__detail">
            <span className="area-card__icon">
              <User size={22} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="area-card__label">Area Leader</span>
            <p className="area-card__value">{leader || "Coming soon"}</p>
          </div>

          <div className="area-card__detail">
            <span className="area-card__icon">
              <Phone size={22} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="area-card__label">Contact Number</span>
            {phoneHref ? (
              <a
                className="area-card__value area-card__phone"
                href={phoneHref}
                tabIndex={flipped ? 0 : -1}
              >
                {phone}
              </a>
            ) : (
              <p className="area-card__value">Coming soon</p>
            )}
          </div>

          <button
            type="button"
            className="area-card__more"
            onClick={() => setFlipped(false)}
            tabIndex={flipped ? 0 : -1}
          >
            Back
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Contact() {
  return (
    <div className="contact">
      {/* Hero */}
      <section
        className="contact-hero"
        style={{ backgroundImage: `url(${IMG}/contact-hero.jpg)` }}
      >
        <h1 className="contact-hero__title">GET IN TOUCH</h1>
        <p className="contact-hero__subtitle">We would love to hear from you</p>
      </section>

      {/* Email / Visit / Call */}
      <section className="contact-info">
        <div className="contact-info__item">
          <span className="contact-info__icon"><Mail size={56} strokeWidth={2.25} aria-hidden="true" /></span>
          <h2>EMAIL US</h2>
          <p><a href="mailto:gagiwc@gmail.com">gagiwc@gmail.com</a></p>
        </div>

        <div className="contact-info__item contact-info__item--wide">
          <span className="contact-info__icon"><MapPin size={56} strokeWidth={2.25} aria-hidden="true" /></span>
          <h2>VISIT US</h2>
          <p>
            Building No. 3 and 4, lake, 168/13, Hosur Rd, behind Dakshin Honda
            Showroom, Hal Layout, Singasandra, Bengaluru, Karnataka, 560068
          </p>
        </div>

        <div className="contact-info__item">
          <span className="contact-info__icon"><Phone size={56} strokeWidth={2.25} aria-hidden="true" /></span>
          <h2>CALL US</h2>
          <p>
            <a href="tel:+919880077023">+91 - 9880077023</a> /<br />
            <a href="tel:+919844072577">+91 - 9844072577</a>
          </p>
        </div>
      </section>

      {/* Welcome banner */}
      <section
        className="contact-welcome"
        style={{ backgroundImage: `url(${IMG}/contact-welcome.jpg)` }}
      >
        <h2>You are always welcome at Gilgal AG Church</h2>
        <p>
          We would love to get to know you if you are new here.
          <br />
          We are here for you if you need pastoral assistance or support.
          <br />
          We are a praying church that cares about you.
        </p>
      </section>

      {/* Message form */}
      <section className="contact-form-section">
        <h2 className="contact-heading">If you have any questions, please reach out to us!</h2>
        <ContactForm />
      </section>

      {/* Map: plain grey box if MAP_EMBED_URL is ever left empty */}
      <section className="contact-map" aria-label="Map of Gilgal AG Church">
        {MAP_EMBED_URL && (
          <iframe
            title="Gilgal AG Church on Google Maps"
            src={MAP_EMBED_URL}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
      </section>

      {/* Area groups */}
      <section className="contact-areas">
        <h2 className="contact-heading">Our Area Groups</h2>
        <ul className="contact-areas__list">
          {AREA_GROUPS.map((area) => (
            <AreaCard key={area.name} {...area} />
          ))}
        </ul>

        <div className="contact-areas__note">
          <p>
            Join a Area Group - Area Groups are a place to grow in faith, build
            friendships, and journey together with Jesus. If you are new and would like
            to join a group or learn more about them, we would love to hear from you!
            Simply reach out to us through the numbers provided, and we will help you
            find a group that is closest to your location. Come be part of a community
            where prayer, fellowship, and encouragement flourish!
          </p>
          <p>For more details, contact us:</p>
          <p>
            <a href="tel:+919880077023">+91 9880077023</a>
            <br />
            <a href="tel:+919845078348">+91 9845078348</a>
          </p>
        </div>
      </section>
    </div>
  );
}