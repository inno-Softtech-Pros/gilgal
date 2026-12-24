// frontend/src/pages/calendar/calendar.jsx
import { useEffect, useMemo, useState } from "react";
import { RRule } from "rrule";
import { CalendarDays, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { publicApiClient, isCancel } from "../../config/axios";
import { PUBLIC_ENDPOINTS } from "../../services/apiEndpoints";
import useFeatureHeader from "../../hooks/useFeatureHeader";
import "./calendar.css";

const FEATURE_HEADER = {
  backgroundImage: "/images/heroes/events-hero.jpg",
  title: "Events",
  subtitle: "Discover what is happening at our church this month."
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const TONES = [
  { name: "purple", color: "hsl(255, 52%, 65%)" },
  { name: "green", color: "hsl(140, 40%, 53%)" },
  { name: "orange", color: "hsl(32, 63%, 58%)" },
  { name: "pink", color: "hsl(355, 71%, 69%)" },
  { name: "blue", color: "hsl(206, 50%, 56%)" },
  { name: "yellow", color: "hsl(45, 62%, 59%)" }
];

// Window used for unbounded recurring series (no occurrenceCount),
// matching the admin panel's own expansion window.
const WINDOW_MONTHS_BACK = 12;
const WINDOW_MONTHS_AHEAD = 12;

const DAY_CODE_TO_RRULE = {
  MO: RRule.MO,
  TU: RRule.TU,
  WE: RRule.WE,
  TH: RRule.TH,
  FR: RRule.FR,
  SA: RRule.SA,
  SU: RRule.SU
};

const toDateStr = (date) => date.toISOString().split("T")[0];

// ─── Recurrence expansion ───────────────────────────────────────────────────
// Expands one raw backend event into one or more dated occurrences.
// Non-recurring events produce a single occurrence at their stored date.
// Recurring events are expanded via RRule using their days/occurrenceCount/
// interval, then CANCELLED occurrences are dropped and MODIFIED occurrences
// (including rescheduledDate) have their overrides merged in — mirroring
// the admin panel's own exception handling exactly.
const expandEvent = (event, windowStart, windowEnd) => {
  if (!event.recurring) {
    return [{ ...event, occurrenceDate: event.date, isCancelled: false }];
  }

  const anchor = new Date(`${event.date}T00:00:00Z`);
  const occurrenceCount = event.occurrenceCount;
  const hasFixedCount = Number.isInteger(occurrenceCount) && occurrenceCount > 0;
  const days = Array.isArray(event.days) && event.days.length > 0 ? event.days : null;
  const byweekday = days ? days.map((d) => DAY_CODE_TO_RRULE[d]).filter(Boolean) : null;
  const totalCount = hasFixedCount ? occurrenceCount * (byweekday ? byweekday.length : 1) : null;
  const interval = event.interval || 1;

  const rule = hasFixedCount
    ? new RRule({
        freq: RRule.WEEKLY,
        dtstart: anchor,
        count: totalCount,
        interval,
        ...(byweekday && { byweekday })
      })
    : new RRule({
        freq: RRule.WEEKLY,
        dtstart: anchor,
        until: windowEnd,
        interval,
        ...(byweekday && { byweekday })
      });

  const occurrenceDates = hasFixedCount ? rule.all() : rule.between(windowStart, windowEnd, true);

  return occurrenceDates.map((occDate) => {
    const dateStr = toDateStr(occDate);
    const isCancelled = event.exceptions?.some((ex) => ex.date === dateStr && ex.type === "CANCELLED") || false;
    const modified = event.exceptions?.find((ex) => ex.date === dateStr && ex.type === "MODIFIED");
    const overrides = modified?.overrides || {};

    return {
      ...event,
      ...overrides,
      occurrenceDate: overrides.rescheduledDate || dateStr,
      isCancelled
    };
  });
};

const expandAllEvents = (events) => {
  const now = new Date();
  const windowStart = new Date(now);
  windowStart.setMonth(now.getMonth() - WINDOW_MONTHS_BACK);
  const windowEnd = new Date(now);
  windowEnd.setMonth(now.getMonth() + WINDOW_MONTHS_AHEAD);

  const expanded = [];
  events.forEach((event) => {
    try {
      expanded.push(...expandEvent(event, windowStart, windowEnd));
    } catch (err) {
      console.error("Error expanding event:", event.title, err);
    }
  });

  return expanded.filter((occurrence) => !occurrence.isCancelled);
};

const transformOccurrence = (occurrence, index) => {
  const [year, month, day] = occurrence.occurrenceDate.split("-").map(Number);
  return {
    ...occurrence,
    day,
    month: month - 1,
    year,
    time: occurrence.timings,
    tone: TONES[index % TONES.length].name,
    color: TONES[index % TONES.length].color
  };
};

const getEventTimestamp = (event) => {
  const startTime = event.time?.match(/(\d+)\s*(AM|PM)/i);
  let hours = startTime ? Number(startTime[1]) : 0;
  const period = startTime?.[2]?.toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return new Date(event.year, event.month, event.day, hours).getTime();
};

export default function Events() {
  useFeatureHeader(FEATURE_HEADER);
  const [view, setView] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(3);
  const [selectedDate, setSelectedDate] = useState(null);
  const [dateFilterActive, setDateFilterActive] = useState(false);
  const [nowTimestamp, setNowTimestamp] = useState(() => Date.now());

  const year = view.getFullYear();
  const month = view.getMonth();

  // Single fetch on mount — the backend returns the full raw event set,
  // unfiltered, so recurrence expansion and month navigation are both
  // handled client-side with no further network calls.
  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await publicApiClient.get(PUBLIC_ENDPOINTS.CALENDAR, { signal: controller.signal });
        const data = res.data;
        const rawEvents = data.events || [];
        const expanded = expandAllEvents(rawEvents).map(transformOccurrence);
        setEvents(expanded);
        setNowTimestamp(Date.now());
      } catch (err) {
        if (!isCancel(err)) setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
    return () => controller.abort();
  }, []);

  const grid = useMemo(() => {
    const first = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    return Array.from({ length: 42 }, (_, index) => {
      if (index < first)
        return { day: daysInPrev - first + index + 1, current: false, month: month - 1, year: month === 0 ? year - 1 : year };
      if (index >= first + daysInMonth)
        return { day: index - first - daysInMonth + 1, current: false, month: month + 1, year: month === 11 ? year + 1 : year };
      return { day: index - first + 1, current: true, month, year };
    });
  }, [year, month]);

  const sortedEvents = useMemo(() => [...events].sort((a, b) => getEventTimestamp(a) - getEventTimestamp(b)), [events]);

  const upcomingEvents = sortedEvents.filter((event) => {
    const matchesQuery = `${event.title} ${event.description}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && getEventTimestamp(event) >= nowTimestamp - 24 * 60 * 60 * 1000;
  });

  const drawerEvents =
    dateFilterActive && selectedDate
      ? sortedEvents.filter(
          (event) => event.day === selectedDate.day && event.month === selectedDate.month && event.year === selectedDate.year
        )
      : sortedEvents.filter((event) => `${event.title} ${event.description}`.toLowerCase().includes(query.trim().toLowerCase()));

  const changeMonth = (amount) => {
    setView(new Date(year, month + amount, 1));
    setSelectedDate(null);
    setDateFilterActive(false);
  };

  const openDate = (cell) => {
    const normalized = new Date(cell.year, cell.month, cell.day);
    setSelectedDate({
      day: normalized.getDate(),
      month: normalized.getMonth(),
      year: normalized.getFullYear()
    });
    setDateFilterActive(true);
  };

  return (
    <section className="events-page feature-page">
      {loading && <p className="events-empty">Loading events...</p>}
      {error && <p className="events-empty">Could not load events.</p>}
      <label className="events-search">
        <Search size={17} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setVisibleCount(3);
          }}
          placeholder="Search events..."
          aria-label="Search events"
        />
      </label>

      <div className="events-upcoming-heading">
        <p>What's next</p>
        <h1>Upcoming Events</h1>
      </div>

      <div className="events-feature-list" aria-label="Upcoming events">
        {upcomingEvents.slice(0, visibleCount).map((event) => (
          <article className="events-feature-card" key={`${event.id}-${event.occurrenceDate}`}>
            <div className="events-feature-image" />
            <div className="events-feature-body">
              <p className="events-meta">
                <CalendarDays size={13} /> {MONTHS[event.month].slice(0, 3).toUpperCase()} {event.day} · {event.time}
              </p>
              <h2>{event.title}</h2>
              <p>{event.description}</p>
              {/* <div className="events-actions">
                <button type="button">Register</button>
                <button type="button" className="volunteer">
                  Volunteer with us
                </button>
              </div> */}
            </div>
          </article>
        ))}
        {upcomingEvents.length === 0 && <p className="events-empty">No upcoming events match your search.</p>}
      </div>

      {visibleCount < upcomingEvents.length && (
        <button type="button" className="events-more-button" onClick={() => setVisibleCount((count) => count + 3)}>
          More...
        </button>
      )}

      <div className="events-calendar-card">
        <h2>Event Calendar</h2>
        <div className="events-month-nav">
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">
            <ChevronLeft size={22} />
          </button>
          <strong>
            {MONTHS[month]} {year}
          </strong>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">
            <ChevronRight size={22} />
          </button>
        </div>
        <div className="events-calendar-grid events-weekdays">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="events-calendar-grid events-days">
          {grid.map((cell, index) => {
            const normalizedCell = new Date(cell.year, cell.month, cell.day);
            const dayEvents = events
              .filter(
                (event) =>
                  event.day === normalizedCell.getDate() &&
                  event.month === normalizedCell.getMonth() &&
                  event.year === normalizedCell.getFullYear()
              )
              .slice(0, 3);

            return (
              <button
                type="button"
                className={`${cell.current ? "" : "other-month"}`}
                key={`${cell.year}-${cell.month}-${index}`}
                onClick={() => openDate(cell)}
                aria-label={`Open events for ${MONTHS[cell.month]} ${cell.day}, ${cell.year}`}
              >
                <span>{cell.day}</span>
                {dayEvents.length > 0 && (
                  <span className="events-day-dots" aria-label={`${dayEvents.length} events`}>
                    {dayEvents.map((ev, i) => (
                      <i key={i} style={{ background: ev.color }} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <>
          <button type="button" className="events-drawer-backdrop" onClick={() => setSelectedDate(null)} aria-label="Close events panel" />
          <aside className="events-drawer" aria-label="Events panel">
            <button type="button" className="events-drawer-close" onClick={() => setSelectedDate(null)} aria-label="Close events panel">
              <X size={22} />
            </button>

            <div className="events-drawer-header">
              <p>{dateFilterActive ? "Selected date" : "All events"}</p>
              <h2>{dateFilterActive ? `${MONTHS[selectedDate.month]} ${selectedDate.day}, ${selectedDate.year}` : "Event Schedule"}</h2>
              {dateFilterActive && (
                <button type="button" className="events-filter-chip" onClick={() => setDateFilterActive(false)}>
                  <span>Show events for Selected Date</span>
                  <X size={14} aria-label="Remove date filter" />
                </button>
              )}
            </div>

            <div className="events-drawer-list">
              {drawerEvents.map((event) => (
                <article className={`events-drawer-item ${event.tone}`} key={`${event.id}-${event.occurrenceDate}`}>
                  <div className="events-date-block">
                    <span>{MONTHS[event.month].slice(0, 3).toUpperCase()}</span>
                    <strong>{event.day}</strong>
                  </div>
                  <div>
                    <h3>{event.title}</h3>
                    <p>{event.description}</p>
                    <small>{event.time}</small>
                  </div>
                </article>
              ))}
              {drawerEvents.length === 0 && <p className="events-empty">No events for this date.</p>}
            </div>
          </aside>
        </>
      )}
    </section>
  );
}
