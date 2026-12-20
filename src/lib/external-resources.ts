/**
 * External resources linked from the Library and Retreat pages.
 * Link only; the content belongs to its authors.
 */

export interface ExternalLink {
  label: string;
  url: string;
}

export interface ExternalResource {
  id: string;
  title: string;
  description: string;
  /** Main link (web page where there is one, otherwise the PDF / doc). */
  url: string;
  /** Extra links such as a printable PDF. */
  extra?: ExternalLink[];
}

export const FORUM_PLAYBOOK_URL = "https://forumplaybook.com";
export const FORUM_PLAYBOOK_CREDIT = "Forum Playbook by Colton Mulligan";

export const FORUM_PLAYBOOK_RETREAT_THIRDS: ExternalResource = {
  id: "retreat-thirds",
  title: "The Retreat Thirds Rule",
  description: "A one-pager on balancing a retreat between exercises, activities, and free time.",
  url: `${FORUM_PLAYBOOK_URL}/one-pagers/retreat-thirds-rule-v1.3.html`,
  extra: [{ label: "PDF", url: `${FORUM_PLAYBOOK_URL}/one-pagers/retreat-thirds-rule-v1.3.pdf` }],
};

export const FORUM_PRACTICE_RESOURCES: ExternalResource[] = [
  {
    id: "open-coaching",
    title: "Open Coaching",
    description: "One-pager on running an open coaching conversation in the room.",
    url: `${FORUM_PLAYBOOK_URL}/one-pagers/open-coaching-v4.1.html`,
    extra: [{ label: "PDF", url: `${FORUM_PLAYBOOK_URL}/one-pagers/open-coaching-v4.1.pdf` }],
  },
  {
    id: "four-hour-blueprint",
    title: "The 4-Hour Forum Meeting Blueprint",
    description: "One-pager laying out a full four-hour meeting, hour by hour.",
    url: `${FORUM_PLAYBOOK_URL}/one-pagers/4-hour-forum-meeting-blueprint-v1.3.html`,
    extra: [
      { label: "PDF", url: `${FORUM_PLAYBOOK_URL}/one-pagers/4-hour-forum-meeting-blueprint-v1.3.pdf` },
    ],
  },
  {
    id: "eq-vs-iq",
    title: "EQ vs IQ Topics",
    description: "One-pager on telling emotional topics from business ones and sizing the conversation.",
    url: `${FORUM_PLAYBOOK_URL}/one-pagers/eq-vs-iq-topics-v1.3.html`,
    extra: [{ label: "PDF", url: `${FORUM_PLAYBOOK_URL}/one-pagers/eq-vs-iq-topics-v1.3.pdf` }],
  },
  FORUM_PLAYBOOK_RETREAT_THIRDS,
  {
    id: "clearing-round",
    title: "Clearing Round & Repair Process",
    description: "Google Doc on the short clearing round and how to repair a conflict.",
    url: "https://docs.google.com/document/d/18GbUZDJoT__ETZ2b2hSVgOZXOrKp4Z9aM-jke5NLiUc/edit",
  },
  {
    id: "five-percent-sheet",
    title: "5% Reflection Worksheet (Playbook version)",
    description: "Printable PDF version of the 5% worksheet. Ours lives on the 5% page.",
    url: `${FORUM_PLAYBOOK_URL}/worksheets/5-percent-reflection-sheet.pdf`,
  },
  {
    id: "ikigai",
    title: "Ikigai Worksheet",
    description: "Printable 11x17 retreat worksheet.",
    url: `${FORUM_PLAYBOOK_URL}/worksheets/ikigai-worksheet-11x17.pdf`,
  },
  {
    id: "timer",
    title: "Forum Timer",
    description: "Their web timer (also an iOS app). Ours is on the Timer page and runs from our agenda.",
    url: `${FORUM_PLAYBOOK_URL}/timer`,
  },
  {
    id: "videos",
    title: "How-to videos",
    description: "Playlist of forum tools and walkthroughs.",
    url: "https://www.youtube.com/playlist?list=PLtzLM6Y0VXALboL2zJFZq9i3QlWwFO3zG",
  },
  {
    id: "podcasts",
    title: "Deep Dive talks",
    description: "Colton Mulligan on running, coaching, and taking part in a Deep Dive (EO Nashville).",
    url: "https://www.youtube.com/watch?v=Uv6KdABlhWw",
    extra: [
      { label: "Coaching", url: "https://www.youtube.com/watch?v=Oqa-YI_aIdM" },
      { label: "Participating", url: "https://www.youtube.com/watch?v=u_YEH573U2o" },
    ],
  },
];

export const FEELINGS_NEEDS_INVENTORY = {
  title: "Feelings and Needs Inventory",
  /** CNVC asks people to share this page rather than the file. */
  url: "https://www.cnvc.org/store/feelings-and-needs-inventory",
  pdfUrl: "https://www.cnvc.org/images/pdf/Feelings-Needs-CNVC.pdf",
  credit: "Center for Nonviolent Communication (CNVC), www.cnvc.org",
};
