import type { ObjectName } from './objects';

export interface App {
  name: string;
  path: string;
  object: ObjectName;
  /** Colour behind the app's page header. */
  ground: string;
  /** Header text colour, if not the usual ink. */
  ink?: string;
  /** The one line under the name. Also used in search results and link previews. */
  line: string;
  /** Its page on the App Store. */
  appStore?: string;
  /** The button to the app's own website, if it has one. */
  link?: { label: string; href: string };
  /** Plain text where the button would be, for an app with nothing to link to yet. */
  note?: string;
}

const define = <T extends Record<string, App>>(all: T): Record<keyof T, App> => all;

export const apps = define({
  ascent: {
    name: 'Ascent',
    path: '/ascent',
    object: 'summit',
    ground: '#BFDCEA',
    line: 'Get better at product management, one decision at a time.',
    appStore: 'https://apps.apple.com/app/id6841582235',
    link: { label: 'Go to ascentlearning.app', href: 'https://ascentlearning.app' },
  },
  pocketChange: {
    name: 'Pocket Change',
    path: '/pocket-change',
    object: 'coin',
    ground: '#1F5A4C',
    ink: '#fff',
    line: 'Give straight to people experiencing homelessness. They don’t need a phone to receive it.',
    link: { label: 'Go to pocketchange.org.uk', href: 'https://pocketchange.org.uk' },
  },
  mahjTally: {
    name: 'MahjTally',
    path: '/mahjtally',
    object: 'tile',
    ground: '#BFE0CF',
    line: 'Keeps score at your American mahjong table, so nobody has to.',
    appStore: 'https://apps.apple.com/app/id6848879952',
  },
  sixPlusOne: {
    name: 'Six Plus One',
    path: '/six-plus-one',
    object: 'counter',
    ground: '#F2DDB0',
    line: 'Seven board games for two people and one phone.',
    appStore: 'https://apps.apple.com/app/id6850293090',
  },
  bikeGearLab: {
    name: 'BikeGear Lab',
    path: '/bikegear-lab',
    object: 'chainring',
    ground: '#F3B9C4',
    line: 'Two bikes, every gear, side by side.',
    appStore: 'https://apps.apple.com/app/id6853809528',
    note: 'Always free.',
  },
  badoing: {
    name: 'Badoing',
    path: '/badoing',
    object: 'bands',
    ground: '#C9C4EC',
    line: 'Pins, a rubber band and a computer that wants to beat you.',
    note: 'Coming soon',
  },
});

/** Menu order. */
export const appList: App[] = Object.values(apps);
