import type { ImageSource } from 'expo-image';

import { images } from '@/assets/images';
import { colors } from '@/constants/theme';

export interface Tech {
  /** Product name, shown on hover (and to screen readers) in every language. */
  name: string;
  logo: ImageSource | number;
}

export type TechGroupId = 'frontend' | 'maps' | 'mobile' | 'backend' | 'database' | 'tools';

export interface TechGroup {
  id: TechGroupId;
  /** Colour of the dot in front of the group's label. */
  accent: string;
  items: readonly Tech[];
}

/**
 * Technologies I work with, by where they are used. The order is the order
 * on the shelf: on desktop the first three groups fill one row, the rest the next.
 */
export const TECH_GROUPS: readonly TechGroup[] = [
  {
    id: 'frontend',
    accent: colors.orange,
    items: [
      { name: 'Angular', logo: images.tech.angular },
      { name: 'TypeScript', logo: images.tech.typescript },
      { name: 'JavaScript', logo: images.tech.javascript },
      { name: 'React', logo: images.tech.react },
      { name: 'Next.js', logo: images.tech.nextjs },
      { name: 'HTML5', logo: images.tech.html },
      { name: 'CSS3', logo: images.tech.css },
      { name: 'Bootstrap', logo: images.tech.bootstrap },
      { name: 'jQuery', logo: images.tech.jquery },
    ],
  },
  {
    id: 'maps',
    accent: '#B9A7F0',
    items: [
      { name: 'OpenLayers', logo: images.tech.openlayers },
      { name: 'GeoJSON', logo: images.tech.geojson },
      { name: 'Three.js', logo: images.tech.threejs },
    ],
  },
  {
    id: 'mobile',
    accent: colors.lime,
    items: [
      { name: 'React Native', logo: images.tech.reactnative },
      { name: 'Expo', logo: images.tech.expo },
    ],
  },
  {
    id: 'backend',
    accent: colors.cardBlue,
    items: [
      { name: 'C#', logo: images.tech.csharp },
      { name: '.NET', logo: images.tech.dotnet },
      { name: 'Node.js', logo: images.tech.nodejs },
      { name: 'Python', logo: images.tech.python },
      { name: 'GraphQL', logo: images.tech.graphql },
      { name: 'WebSockets', logo: images.tech.websockets },
    ],
  },
  {
    id: 'database',
    accent: colors.yellow,
    items: [
      { name: 'SQL Server', logo: images.tech.sqlserver },
      { name: 'PostgreSQL', logo: images.tech.postgresql },
      { name: 'MongoDB', logo: images.tech.mongodb },
    ],
  },
  {
    id: 'tools',
    accent: colors.black,
    items: [
      { name: 'Docker', logo: images.tech.docker },
      { name: 'Git', logo: images.tech.git },
      { name: 'Ollama', logo: images.tech.ollama },
    ],
  },
];
