// frontend/src/pages/give/give.jsx

// TODO: Fetch data for this page from backend instead.
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import useFeatureHeader from "../../hooks/useFeatureHeader";
import "./give.css";

const FEATURE_HEADER = {
  backgroundImage: "/images/heroes/give-hero.jpg",
  title: "Online Giving",
  subtitle: "Your generosity helps us spread the Gospel and serve our community"
};

const QR_IMG = "/images/give/qr-code.png";
const UPI_ID = "gilgalagblr@sbi";

const BANK_DETAILS = [
  ["Account Name", "Gilgal AG Church"],
  ["Account Number", "67045655415"],
  ["IFSC", "SBIN0070428"],
  ["Bank", "State Bank of India"],
  ["Branch", "Cox Town"]
];

export default function Give() {
  useFeatureHeader(FEATURE_HEADER);
  const [status, setStatus] = useState("idle"); // idle | copied | error

  const copyDetails = async () => {
    try {
      await navigator.clipboard.writeText(BANK_DETAILS.map(([label, value]) => `${label}: ${value}`).join("\n"));
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    setTimeout(() => setStatus("idle"), 2500);
  };

  return (
    <div className="give">
      <h2 className="give__heading">How can you support the ministry</h2>

      <div className="give__grid">
        <section className="give-card">
          <h3>Donate via QR code</h3>
          <img className="give-card__qr" src={QR_IMG} alt="UPI QR code for donations" />
          <p className="give-card__upi">UPI ID: {UPI_ID}</p>
          <ul>
            <li>Scan the QR code through any UPI App – Google Pay/ PayTM, PhonePe etc, to donate.</li>
          </ul>
        </section>

        <section className="give-card">
          <h3>Donate via Bank Account</h3>
          <ul>
            {BANK_DETAILS.map(([label, value]) => (
              <li key={label}>
                {label}: {value}
              </li>
            ))}
          </ul>
          <button type="button" className="give-card__copy" onClick={copyDetails}>
            {status === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            {status === "copied" ? "Copied!" : "Copy Bank Account Details"}
          </button>
          <p role="status">{status === "error" && "Couldn't copy. Please select the details and copy them."}</p>
        </section>
      </div>
    </div>
  );
}