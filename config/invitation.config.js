/**
 * Single source of truth for all invitation copy, dates, venue, verse, gallery, and audio metadata.
 * Update this file to customize the invitation for a different couple or event.
 */
export const INVITATION_CONFIG = {
  meta: {
    title: "Hesham & Mariam — Wedding Invitation",
    description: "أنت مدعو لحضور حفل زفاف Hesham & Mariam.",
    lang: "en",
  },
  couple: {
    partnerOne: "Hesham",
    partnerTwo: "Mariam",
    ampersand: "&",
    displayNames: "Hesham & Mariam",
  },
  gate: {
    ariaLabel: "Open invitation",
    hint: "Click to open",
  },
  event: {
    isoDateTime: "2026-12-12T18:00:00+02:00",
    endIsoDateTime: "2026-12-13T00:00:00+02:00",
    eyebrow: "YOU ARE INVITED TO THE WEDDING OF",
    monthDisplay: "December",
    dayDisplay: "12",
    yearDisplay: "2026",
    timeDisplay: "at six thirty in the evening (6:30 PM)",
    // dressCode: "Dresscode: please wear something white or brown",
  },
  dateReveal: {
    title: "The Date",
    hint: "✦ Scratch to reveal the date ✦",
    tiles: [
      { key: "day", label: "Day", value: "12" },
      { key: "month", label: "Month", value: "December" },
      { key: "year", label: "Year", value: "2026" },
    ],
    unlockedMessage: "You’re invited!",
  },
  verse: {
    bismillah: "﷽",
    text: "وَمِنْ ءَايَـٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًا لِّتَسْكُنُوٓا۟ إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِى ذَٰلِكَ لَـَٔايَـٰتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
    reference: "سورة الروم - الآية ٢١",
  },
  countdown: {
    eyebrow: "COUNTING DOWN TO",
    title: "Our Wedding Day",
    dateLabel: "DECEMBER 12, 2026",
    subtitle: "until we say “I do”",
    ctaLabel: "Save the Date",
    icsFilename: "wedding.ics",
  },
  venue: {
    eyebrow: "JOIN US AT",
    title: "Wedding Venue",
    name: "Lumira Hall",
    address: "Masaken Al Mohandesin, Nasr City, Cairo, Egypt",
    mapEmbedQuery: "30.08104,31.34933",
    directionsQuery: "30.08104,31.34933",
    ctaLabel: "GET DIRECTIONS",
  },
  gallery: {
    eyebrow: "A LITTLE ALBUM OF",
    title: "Our Memories",
    items: [
      { slot: "album-1", alt: "Our memories, photo 1", objectPosition: "50% 45%" },
      { slot: "album-2", alt: "Our memories, photo 2", objectPosition: "50% 40%" },
      { slot: "album-3", alt: "Our memories, photo 3", objectPosition: "54% 30%" },
      { slot: "album-4", alt: "Our memories, photo 4", objectPosition: "45% 35%" },
    ],
  },
  footer: {
    closingLine: "Hope to see you there!",
  },
  audio: {
    slot: "song",
    labelPlay: "Play background music",
    labelPause: "Pause background music",
  },
  pacing: {
    enabled: true,
    firstVisitOnly: true,
    showCue: true,
    reducedMotionDwellMs: 1500,
    dwellMs: {
      hero: 3500,
      verse: 3000,
      countdown: 3000,
      venue: 3000,
      gallery: 3000,
    },
  },
};
