/**
 * Client-side iCalendar (.ics) and Google Calendar URL generator.
 */

/**
 * Formats a Date in UTC as iCalendar basic format: YYYYMMDDTHHMMSSZ
 * @param {Date} date
 * @returns {string}
 */
export function formatIcsUtc(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

/**
 * Escapes special characters per RFC 5545 text value rules.
 * @param {string} value
 * @returns {string}
 */
function escapeIcsText(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Builds an RFC 5545 compliant .ics string for the wedding event.
 * @param {object} options
 * @param {string} options.title
 * @param {string} options.startIso
 * @param {string} [options.endIso]
 * @param {string} [options.location]
 * @param {string} [options.description]
 * @returns {string}
 */
export function buildIcsContent({ title, startIso, endIso, location = "", description = "" }) {
  const startDate = new Date(startIso);
  if (Number.isNaN(startDate.getTime())) {
    throw new Error(`Invalid startIso for ICS generation: "${startIso}"`);
  }

  let endDate = endIso ? new Date(endIso) : null;
  if (!endDate || Number.isNaN(endDate.getTime())) {
    endDate = new Date(startDate.getTime() + 6 * 60 * 60 * 1000);
  }

  const nowUtc = formatIcsUtc(new Date());
  const dtStart = formatIcsUtc(startDate);
  const dtEnd = formatIcsUtc(endDate);
  const uid = `wedding-${dtStart}@champagne-lace`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Champagne Lace//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(title)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

/**
 * Triggers a client-side .ics file download using a Blob URL.
 * @param {object} options
 * @param {string} [options.filename="wedding.ics"]
 */
export function downloadIcsFile({ filename = "wedding.ics", ...eventOptions }) {
  const content = buildIcsContent(eventOptions);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Defer revocation slightly so iOS/Android browsers finish reading the Blob
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

/**
 * Builds a Google Calendar event creation URL.
 * @param {object} options
 * @param {string} options.title
 * @param {string} options.startIso
 * @param {string} [options.endIso]
 * @param {string} [options.location]
 * @param {string} [options.description]
 * @returns {string}
 */
export function buildGoogleCalendarUrl({ title, startIso, endIso, location = "", description = "" }) {
  const startDate = new Date(startIso);
  let endDate = endIso ? new Date(endIso) : null;
  if (!endDate || Number.isNaN(endDate.getTime())) {
    endDate = new Date(startDate.getTime() + 6 * 60 * 60 * 1000);
  }

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${formatIcsUtc(startDate)}/${formatIcsUtc(endDate)}`,
    location,
    details: description,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
