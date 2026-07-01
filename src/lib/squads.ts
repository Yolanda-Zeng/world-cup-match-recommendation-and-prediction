export type SquadPosition = "门将" | "后卫" | "中场" | "前锋";

export type SquadPlayer = {
  name: string;
  position: SquadPosition;
  note?: string;
};

export type SquadProfile = {
  coverage: "full" | "key-players";
  updatedAt: string;
  sourceTitle: string;
  sourceUrl: string;
  players: SquadPlayer[];
};

// 只收录能够由 FIFA 官方页面核验的名单。部分球队页面只列出核心球员，
// 因此 coverage 会明确标为 key-players，界面不会把它伪装成完整 26 人名单。
export const squadByTeamId: Partial<Record<string, SquadProfile>> = {
  bra: {
    coverage: "full",
    updatedAt: "2026-06-28",
    sourceTitle: "Brazil squad announcement · FIFA",
    sourceUrl: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/brazil-squad-announcement-carlo-ancelotti",
    players: [
      ...["Alisson", "Ederson", "Weverton"].map((name) => ({ name, position: "门将" as const })),
      ...["Alex Sandro", "Bremer", "Danilo", "Douglas Santos", "Gabriel Magalhães", "Ibañez", "Léo Pereira", "Marquinhos", "Wesley"].map((name) => ({ name, position: "后卫" as const })),
      ...["Bruno Guimarães", "Casemiro", "Danilo Santos", "Fabinho", "Lucas Paquetá"].map((name) => ({ name, position: "中场" as const })),
      ...["Endrick", "Gabriel Martinelli", "Igor Thiago", "Luiz Henrique", "Matheus Cunha", "Neymar Junior", "Raphinha", "Rayan", "Vinicius Junior"].map((name) => ({ name, position: "前锋" as const })),
    ],
  },
  fra: {
    coverage: "full",
    updatedAt: "2026-06-28",
    sourceTitle: "France World Cup squad named · FIFA",
    sourceUrl: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/france-world-cup-squad-named",
    players: [
      ...["Mike Maignan", "Robin Risser", "Brice Samba"].map((name) => ({ name, position: "门将" as const })),
      ...["Lucas Digne", "Malo Gusto", "Lucas Hernandez", "Theo Hernandez", "Ibrahima Konaté", "Jules Koundé", "Maxence Lacroix", "William Saliba", "Dayot Upamecano"].map((name) => ({ name, position: "后卫" as const })),
      ...["N'Golo Kanté", "Manu Koné", "Adrien Rabiot", "Aurélien Tchouaméni", "Warren Zaïre-Emery"].map((name) => ({ name, position: "中场" as const })),
      ...["Maghnes Akliouche", "Bradley Barcola", "Rayan Cherki", "Ousmane Dembélé", "Désiré Doué", "Jean-Philippe Mateta", "Kylian Mbappé", "Michael Olise", "Marcus Thuram"].map((name) => ({ name, position: "前锋" as const })),
    ],
  },
  can: {
    coverage: "key-players",
    updatedAt: "2026-06-28",
    sourceTitle: "Canada team profile and history · FIFA",
    sourceUrl: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/canada-team-profile-history",
    players: [
      { name: "Alphonso Davies", position: "后卫", note: "队长 / 左路推进核心" },
      { name: "Alfie Jones", position: "后卫" },
      { name: "Luc de Fougerolles", position: "后卫" },
      { name: "Niko Sigur", position: "中场" },
      { name: "Jonathan David", position: "前锋", note: "锋线核心" },
      { name: "Cyle Larin", position: "前锋" },
      { name: "Promise David", position: "前锋" },
    ],
  },
  rsa: {
    coverage: "key-players",
    updatedAt: "2026-06-28",
    sourceTitle: "South Africa squad announced · FIFA",
    sourceUrl: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/south-africa-hugo-broos-squad-announced",
    players: [
      { name: "Ronwen Williams", position: "门将", note: "队长" },
      { name: "Teboho Mokoena", position: "中场", note: "中场核心" },
      { name: "Lyle Foster", position: "前锋" },
      { name: "Oswin Appollis", position: "前锋" },
    ],
  },
};

export function getSquad(teamId: string) {
  return squadByTeamId[teamId];
}
