// frontend/src/components/whatsapp/whatsapp.jsx
import { WhatsAppIcon } from "../customIcons";
import "./whatsapp.css";

// Country code + number, digits only: no "+", no spaces, no dashes.
// +91 91604 72878  ->  "919160472878"
const WHATSAPP_NUMBER = "919845078348";

// Message that is pre-filled in the chat (the visitor can edit it before sending)
const DEFAULT_MESSAGE = "Hello Gilgal AG, I'd like to know more about the church.";

// Phones open the WhatsApp app, computers open WhatsApp Web in the browser
const isMobileDevice = () => typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);

const buildLink = (number, message) => {
  const text = encodeURIComponent(message);
  return isMobileDevice() ? `https://wa.me/${number}?text=${text}` : `https://web.whatsapp.com/send?phone=${number}&text=${text}`;
};

export default function WhatsAppButton({ number = WHATSAPP_NUMBER, message = DEFAULT_MESSAGE }) {
  const href = buildLink(number, message);

  return (
    <a className="wa-button" href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with Gilgal AG on WhatsApp">
      <WhatsAppIcon size={26} />
      <span className="wa-label">Chat with us</span>
    </a>
  );
}
