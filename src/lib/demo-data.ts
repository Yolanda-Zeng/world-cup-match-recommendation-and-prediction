import type { MatchSeed, SourceRef, Story, Team } from "@/lib/domain";

export const sources: SourceRef[] = [
  {
    id: "fifa-match-preview",
    title: "South Africa v Canada: World Cup Round of 32 preview",
    publisher: "FIFA",
    url: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/south-africa-canada-live-stream-team-news-tickets",
    grade: "A",
    accessedAt: "2026-06-28",
  },
  {
    id: "fifa-canada-profile",
    title: "Canada at the FIFA World Cup: Team profile and history",
    publisher: "FIFA",
    url: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/canada-team-profile-history",
    grade: "A",
    accessedAt: "2026-06-28",
  },
  {
    id: "fifa-south-africa-profile",
    title: "South Africa at the FIFA World Cup: Team profile and history",
    publisher: "FIFA",
    url: "https://www.fifa.com/en/articles/south-africa-team-profile-history",
    grade: "A",
    accessedAt: "2026-06-28",
  },
];

export const teams: Team[] = [
  {
    id: "south-africa",
    name: "南非",
    shortName: "南非",
    code: "RSA",
    flag: "🇿🇦",
    coach: "雨果·布鲁斯",
    primary: "#f4c900",
    secondary: "#057a49",
    elo: 1604,
    form: ["L", "D", "W", "W", "D"],
    profile: {
      attack: 72,
      defense: 74,
      pressing: 68,
      transition: 79,
      setPiece: 71,
      possession: 63,
    },
    summary: "重返世界杯后依靠快速转换和整体防守闯入淘汰赛。",
    sourceIds: ["fifa-south-africa-profile", "fifa-match-preview"],
  },
  {
    id: "canada",
    name: "加拿大",
    shortName: "加拿大",
    code: "CAN",
    flag: "🇨🇦",
    coach: "杰西·马希",
    primary: "#ff3b30",
    secondary: "#f6f0e5",
    elo: 1682,
    form: ["D", "W", "L", "W", "W"],
    profile: {
      attack: 79,
      defense: 72,
      pressing: 82,
      transition: 84,
      setPiece: 69,
      possession: 71,
    },
    summary: "东道主之一，强调速度、前场压迫和纵向推进。",
    sourceIds: ["fifa-canada-profile", "fifa-match-preview"],
  },
];

export const stories: Story[] = [
  {
    id: "first-knockout",
    type: "纪录将破",
    headline: "无论谁赢，都是队史第一次",
    summary:
      "这是南非和加拿大首次参加世界杯淘汰赛，也意味着本场必将诞生一支队史首次进入十六强的球队。",
    sourceIds: ["fifa-match-preview"],
    verifiedAt: "2026-06-28",
    spoilerLevel: "none",
  },
  {
    id: "only-meeting",
    type: "恩怨局",
    headline: "19 年前那次交手，南非赢了",
    summary:
      "两队此前只交手过一次：2007 年友谊赛南非 2:0 取胜。今晚是首次正式比赛相遇。",
    sourceIds: ["fifa-match-preview"],
    verifiedAt: "2026-06-28",
    spoilerLevel: "historical",
  },
  {
    id: "hosts-crossing",
    type: "城市彩蛋",
    headline: "前东道主，遇上现东道主",
    summary:
      "南非上一次参加世界杯正是本土举办的 2010 年；16 年后，他们将在洛杉矶挑战本届东道主之一加拿大。",
    sourceIds: ["fifa-south-africa-profile", "fifa-canada-profile"],
    verifiedAt: "2026-06-28",
    spoilerLevel: "none",
  },
];

export const matches: MatchSeed[] = [
  {
    id: "south-africa-canada-r32",
    homeTeamId: "south-africa",
    awayTeamId: "canada",
    kickoff: "2026-06-29T03:00:00+08:00",
    stage: "三十二强",
    venue: "Los Angeles Stadium",
    city: "洛杉矶",
    status: "scheduled",
    importance: 0.96,
    dataQuality: "partial",
    sourceIds: ["fifa-match-preview"],
    storyIds: ["first-knockout", "only-meeting", "hosts-crossing"],
  },
];
