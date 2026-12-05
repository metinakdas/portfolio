import { colors } from '@/constants/theme';

export type ProjectId = 'rotaDefteri' | 'evenside' | 'battleship' | 'tollRadar' | 'flightRadar';

/** Live and reachable, open source to run yourself, still being built, or not public (shown on request). */
export type ProjectStatus = 'live' | 'openSource' | 'wip' | 'private';

export interface Project {
  id: ProjectId;
  /** Big word on the card's poster (a name or symbol, not translated). */
  poster: string;
  /** Small line under the poster word (not translated). */
  caption: string;
  /** Poster background and the colour of the offset card behind. */
  paper: string;
  accent: string;
  status: ProjectStatus;
  /** Technologies, as their proper names. */
  stack: readonly string[];
  /** `demo` is a playable early build of a project that is still being made (shown as "See the demo"). */
  links: { github?: string; live?: string; demo?: string };
  /** The featured project gets the wide card with a highlight list. */
  isFeatured?: boolean;
}

const GITHUB = 'https://github.com/metinakdas';

/** Side projects (GitHub and local work), featured one first. */
export const PROJECTS: readonly Project[] = [
  {
    id: 'rotaDefteri',
    poster: 'ROTA',
    caption: 'AI · .NET · ANGULAR',
    paper: colors.mint,
    accent: colors.cardBlue,
    status: 'private',
    stack: ['ASP.NET Core 10', 'C#', 'Dapper', 'SQL Server', 'SignalR', 'JWT', 'Angular 21', 'Signals', 'Leaflet', 'DevExtreme', 'Ollama'],
    links: {},
    isFeatured: true,
  },
  {
    id: 'evenside',
    poster: '5v5',
    caption: 'EVENSIDE',
    paper: colors.limeSoft,
    accent: colors.orange,
    status: 'live',
    stack: ['TypeScript', 'SCSS', 'PostgreSQL', 'Cloudflare Pages'],
    links: { github: `${GITHUB}/evenside`, live: 'https://evenside.pages.dev' },
  },
  {
    id: 'battleship',
    poster: 'B-7',
    caption: 'AMİRAL BATTI',
    paper: colors.skySoft,
    accent: colors.yellow,
    status: 'wip',
    stack: ['Expo', 'React Native', 'TypeScript', 'Vitest'],
    links: { github: `${GITHUB}/viking-battleship`, demo: 'https://amiral-batti.pages.dev/lobby' },
  },
  {
    id: 'tollRadar',
    poster: '+%',
    caption: 'KGM · RADAR',
    paper: colors.butterSoft,
    accent: colors.mint,
    status: 'live',
    stack: ['Python', 'JavaScript', 'GitHub Actions', 'GitHub Pages', 'Telegram Bot'],
    links: { github: `${GITHUB}/otoyol-ucretleri`, live: 'https://metinakdas.github.io/otoyol-ucretleri/' },
  },
  {
    id: 'flightRadar',
    poster: 'IST',
    caption: 'FLIGHT TICKET',
    paper: colors.peachSoft,
    accent: colors.lime,
    status: 'wip',
    stack: ['Python', 'JavaScript', 'Cloudflare Workers', 'Cloudflare D1', 'GitHub Actions'],
    links: { github: `${GITHUB}/flight-ticket` },
  },
];
