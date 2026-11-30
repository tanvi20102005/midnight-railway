/**
 * lib/stories.ts
 *
 * URL-aware board stories for The Midnight Railway:
 *  - Known paths (/admin, /login, /about, /contact, /pricing) receive custom
 *    board titles, ghost-train names, and one-line ghost messages.
 *  - All other paths deterministically pick train names, times, and messages
 *    from a hash of the path.
 *  - The 11:47 train and HOME ending remain identical for everyone.
 */

export interface GhostTrainStory {
  time: string;
  destination: string;
  wrongMessage: string;
}

export interface UrlStory {
  boardTitle: string;
  userWrongMessage: string;
  ghostTrains: GhostTrainStory[];
}

const KNOWN_STORIES: Record<string, UrlStory> = {
  "/admin": {
    boardTitle: "Restricted Line · Platform 404",
    userWrongMessage:
      "No staff trains run after midnight. Only the 11:47 still boards.",
    ghostTrains: [
      {
        time: "23:14",
        destination: "CONTROL ROOM",
        wrongMessage:
          "The control room has been dark since the last shift left.",
      },
      {
        time: "00:03",
        destination: "VAULT ARCHIVE",
        wrongMessage:
          "That archive line was sealed years ago. Check another platform.",
      },
      {
        time: "02:49",
        destination: "ENGINEER CAB",
        wrongMessage:
          "No engineers are on duty tonight. Only the 11:47 runs on its own.",
      },
    ],
  },
  "/login": {
    boardTitle: "Ticket Gate Closed · Platform 404",
    userWrongMessage:
      "The turnstiles are locked for the night. Look for the 11:47.",
    ghostTrains: [
      {
        time: "23:14",
        destination: "TICKET OFFICE",
        wrongMessage:
          "The ticket window shuttered an hour ago. No pass is needed for 11:47.",
      },
      {
        time: "00:03",
        destination: "PASSENGER GATE",
        wrongMessage:
          "That gate only opens for departures that still exist.",
      },
      {
        time: "02:49",
        destination: "NIGHT DESK",
        wrongMessage:
          "The night attendant left a lantern instead of a key.",
      },
    ],
  },
  "/about": {
    boardTitle: "Station History · Platform 404",
    userWrongMessage:
      "That timetable was printed decades ago. Try another platform.",
    ghostTrains: [
      {
        time: "23:14",
        destination: "OLD LINE",
        wrongMessage:
          "The old line was paved over before the station clock stopped.",
      },
      {
        time: "00:03",
        destination: "CHRONICLE",
        wrongMessage:
          "Every page in that chronicle ends at Platform 404.",
      },
      {
        time: "02:49",
        destination: "BLUEPRINT HALL",
        wrongMessage:
          "That train never left the drafting table. Look for one boarding.",
      },
    ],
  },
  "/contact": {
    boardTitle: "Stationmaster Out · Platform 404",
    userWrongMessage:
      "The telegraph wire went quiet hours ago. Check the 11:47 instead.",
    ghostTrains: [
      {
        time: "23:14",
        destination: "SIGNAL BOX",
        wrongMessage:
          "The signalman stepped out and never clocked back in.",
      },
      {
        time: "00:03",
        destination: "TELEGRAPH",
        wrongMessage:
          "No replies come through that wire anymore. Try the 11:47.",
      },
      {
        time: "02:49",
        destination: "DISPATCH",
        wrongMessage:
          "Dispatch stopped answering after the last passenger boarded.",
      },
    ],
  },
  "/pricing": {
    boardTitle: "Fare Window Closed · Platform 404",
    userWrongMessage:
      "No fare is needed for the last train. Unlock the 11:47.",
    ghostTrains: [
      {
        time: "23:14",
        destination: "FIRST CLASS",
        wrongMessage:
          "The parlor cars were retired a long time ago.",
      },
      {
        time: "00:03",
        destination: "DAY PASS",
        wrongMessage:
          "Day passes expired at midnight. Only the 11:47 remains.",
      },
      {
        time: "02:49",
        destination: "EXPRESS",
        wrongMessage:
          "The midnight express bypassed this station without slowing.",
      },
    ],
  },
};

const TITLE_POOL = [
  "Uncharted Track · Platform 404",
  "Midnight Siding · Platform 404",
  "Lost Junction · Platform 404",
  "Fogbound Spur · Platform 404",
];

const USER_MSG_POOL = [
  "That route isn't on any map. Maybe the 11:47 is still running.",
  "No train has stopped at that milepost in years. Try the 11:47.",
  "That line ends in fog. Look for a train that's still boarding.",
];

const DEST_POOL = [
  "OLD HOME",
  "LOST AND FOUND",
  "PAGE THAT NEVER WAS",
  "EMPTY PLATFORM",
  "NORTH SIDING",
  "QUIET JUNCTION",
  "LAST ERRAND",
  "FORGOTTEN LOOP",
];

const TIME_POOL = ["22:58", "23:14", "23:41", "00:03", "01:18", "02:49", "03:27"];

const GHOST_MSG_POOL = [
  "That train was cancelled a long time ago. Try another platform.",
  "Nothing leaves from that platform anymore. Check the board again.",
  "That train never existed, even on paper. Look for one that's still boarding.",
  "The tracks on that line rusted over years ago.",
  "Only echoes arrive at that platform now.",
  "The conductor locked those doors before midnight.",
];

function hashPath(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getUrlStory(rawPathname: string): UrlStory {
  const normalized =
    rawPathname.toLowerCase().replace(/\/+$/, "") || "/";

  if (KNOWN_STORIES[normalized]) {
    return KNOWN_STORIES[normalized];
  }

  const h = hashPath(normalized);
  const ghostTrains: GhostTrainStory[] = [0, 1, 2].map((idx) => {
    const destIdx = (h + idx * 3) % DEST_POOL.length;
    const timeIdx = (h + idx * 2) % TIME_POOL.length;
    const msgIdx = (h + idx * 5) % GHOST_MSG_POOL.length;
    return {
      time: TIME_POOL[timeIdx],
      destination: DEST_POOL[destIdx],
      wrongMessage: GHOST_MSG_POOL[msgIdx],
    };
  });

  return {
    boardTitle: TITLE_POOL[h % TITLE_POOL.length],
    userWrongMessage: USER_MSG_POOL[(h >> 3) % USER_MSG_POOL.length],
    ghostTrains,
  };
}
