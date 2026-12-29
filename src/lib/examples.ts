import { CUT, FULL, type Clip, type Shot } from "@/lib/clip";
import type { Capability } from "@/lib/home-copy";

/**
 * What the studio does, shown in published films: an example or two for each
 * of the three capabilities (lib/home-copy).
 */

/** The sides of the home page's turning card: upright, as the films are. */
export const LOOKS: Record<Capability["key"], Shot> = {
  strategy: { src: "/work/card-strategy.jpg", alt: "Two people talk something over at a table while a camera operator films them", keep: "62% 50%" },
  production: { src: "/work/card-production.jpg", alt: "On set: a camera operator films a person in a dark coat with a suitcase" },
  distribution: { src: "/work/card-distribution.jpg", alt: "A person in sunglasses reads a phone in the seat of a private jet" },
};

/** The same three on the services page, each the way down to its chapter. */
export const DOORS_TO: Record<Capability["key"], Shot> = {
  strategy: { src: "/work/jets-interview.jpg", ratio: FULL, alt: "Two people talk in facing armchairs, a model jet on the table between them" },
  production: { src: "/work/youmi-set.jpg", ratio: CUT, alt: "A camera operator films a person beside a lit staircase", keep: "50% 100%" },
  distribution: { src: "/work/set-wall.jpg", ratio: CUT, alt: "A person talks to camera, and is seen again on the screen of the phone filming them", keep: "62% 60%" },
};

/* ------------------------------------------------------------ production */

/** A crew at work: the picture production opens on. */
export const CREW: Shot = {
  src: "/work/set-park.jpg",
  ratio: FULL,
  alt: "A film crew in a park: a camera operator, a boom microphone and a monitor, and the person they are filming",
  keep: "62% 40%",
};

/** And the same thing in two other places. */
export const ELSEWHERE: Shot[] = [
  { src: "/work/set-jets.jpg", ratio: CUT, alt: "On set: a camera operator films a person in a dark coat in a showroom" },
  { src: "/work/set-kitchen.jpg", ratio: CUT, alt: "On set: a crew member in a hairnet films people at work in a food kitchen" },
];

/** On the services page: days on set, and the studio's own film of each where there is one to watch. */
export const SETS: Shot[] = [
  {
    src: "/work/set-yacht.jpg",
    ratio: CUT,
    alt: "On set: a crew member films a person in a blue blazer on the stairs of a yacht",
    film: { id: "yEN_FW-UsoA", title: "How we make content for the world's best interior designer!" },
  },
  { src: "/work/set-lobby.jpg", ratio: FULL, alt: "On set: a camera operator films a person across the lobby of a building" },
  {
    src: "/work/set-cars.jpg",
    ratio: CUT,
    alt: "A row of sports cars at the foot of a wooded hill",
    film: { id: "Acqb4hPOQig", title: "filming with our client in Switzerland" },
  },
  { src: "/work/set-jets.jpg", ratio: CUT, alt: "On set: a camera operator films a person in a dark coat in a showroom" },
  { src: "/work/set-kitchen.jpg", ratio: CUT, alt: "On set: a crew member in a hairnet films people at work in a food kitchen" },
];

/* -------------------------------------------------------------- strategy */

/** Things people ask, and the film that answers each: one from each of four clients. */
export const ASKED: { label: string; home: Clip[]; services: Clip[] } = {
  label: "Questions we turned into films",
  home: [
    {
      id: "gDw0saCDa7w",
      url: "https://www.youtube.com/watch?v=gDw0saCDa7w",
      platform: "YouTube",
      title: "What does it REALLY cost to own a $15M private jet?",
      client: "The Jet Business",
      posted: "2026-08-19",
      still: "https://i.ytimg.com/vi/gDw0saCDa7w/oardefault.jpg",
    },
    {
      id: "lQzSiy-grWo",
      url: "https://www.youtube.com/watch?v=lQzSiy-grWo",
      platform: "YouTube",
      title: "What happens if you sneeze during laser eye surgery?",
      client: "EuroEyes",
      posted: "2026-08-21",
      still: "https://i.ytimg.com/vi/lQzSiy-grWo/oardefault.jpg",
    },
    {
      id: "IFp82Ev3JDw",
      url: "https://www.youtube.com/watch?v=IFp82Ev3JDw",
      platform: "YouTube",
      title: "What Happens When You Drive a Koenigsegg Jesko in London?",
      client: "Ameerh Naran",
      posted: "2026-08-30",
      still: "https://i.ytimg.com/vi/IFp82Ev3JDw/maxresdefault.jpg",
      shape: "wide",
    },
    {
      url: "https://www.instagram.com/p/DcCAcRfo-9V/",
      platform: "Instagram",
      title: "Will AI be able to replace bakers?!",
      client: "Entree",
      posted: "2026-08-14",
      still: "https://tkmvuxjnfzbdpditvdbo.supabase.co/storage/v1/object/public/post-thumbnails/1512ba00-fd62-4f61-9173-b14880a35c76.jpg",
    },
  ],
  services: [
    {
      id: "vvfyWPtViUY",
      url: "https://www.youtube.com/watch?v=vvfyWPtViUY",
      platform: "YouTube",
      title: "Would you fly in a private jet with NO windows?",
      client: "The Jet Business",
      posted: "2026-08-22",
      still: "https://i.ytimg.com/vi/vvfyWPtViUY/oardefault.jpg",
    },
    {
      id: "_Bnds7UrVWM",
      url: "https://www.youtube.com/watch?v=_Bnds7UrVWM",
      platform: "YouTube",
      title: "Which laser eye treatment is right for you?",
      client: "EuroEyes",
      posted: "2026-08-28",
      still: "https://i.ytimg.com/vi/_Bnds7UrVWM/oardefault.jpg",
    },
    {
      url: "https://www.instagram.com/p/DbI4BNviXEj/",
      platform: "Instagram",
      title: "A White Gold submariner for £1?",
      client: "Trilogy Jewellers",
      posted: "2026-07-23",
      still: "https://tkmvuxjnfzbdpditvdbo.supabase.co/storage/v1/object/public/post-thumbnails/0ea57658-cd65-4c60-be73-14c01cf8e1f7.jpg",
    },
    {
      url: "https://www.instagram.com/p/DbG5edkxkum/",
      platform: "Instagram",
      title: "Have you ever tried Georgian wine?",
      client: "Entree",
      posted: "2026-07-23",
      still: "https://tkmvuxjnfzbdpditvdbo.supabase.co/storage/v1/object/public/post-thumbnails/d2826780-f656-4b97-9fe2-e72b8f947d32.jpg",
    },
  ],
};

/* ---------------------------------------------------------- distribution */

/** One film, and everywhere it went out that day. */
export const ONE_FILM = {
  client: "EuroEyes",
  label: "One film, three platforms, the same day",
  clip: {
    id: "z0Ez8jiNbj0",
    url: "https://www.youtube.com/watch?v=z0Ez8jiNbj0",
    platform: "YouTube",
    title: "Ready to put your reading glasses down?",
    posted: "2026-08-10",
    still: "https://i.ytimg.com/vi/z0Ez8jiNbj0/oardefault.jpg",
  } satisfies Clip,
  places: [
    { platform: "YouTube", url: "https://www.youtube.com/watch?v=z0Ez8jiNbj0" },
    { platform: "TikTok", url: "https://www.tiktok.com/@laser.eye.clinic/video/7672432503868738838" },
    { platform: "Instagram", url: "https://www.instagram.com/p/Db3Ym1uDBhd/" },
  ],
};
