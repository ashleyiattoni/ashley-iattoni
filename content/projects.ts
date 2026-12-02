export type Media = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type Project = {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  disciplines: string[];
  /** Homepage layout: half = two-column grid, wide = full-width editorial card. */
  layout: "half" | "wide";
  cover: Media;
  /** Silent looping hover preview. Built by scripts/media/build-home.sh. */
  preview: { src: string };
};

export const projects: Project[] = [
  {
    slug: "chessblitz",
    index: "01",
    title: "ChessBlitz",
    subtitle: "Making chess feel like play.",
    disciplines: ["Product design", "Design leadership", "Design systems"],
    layout: "half",
    cover: {
      src: "/images/chessblitz/cover-ipad-puzzle-solved.jpg",
      width: 1920,
      height: 1080,
      alt: "ChessBlitz logo beside an iPad showing a solved chess puzzle.",
    },
    preview: { src: "/videos/chessblitz/preview-home-to-lesson.mp4" },
  },
  {
    slug: "bears-wellness",
    index: "02",
    title: "Bears Wellness Assistant",
    subtitle: "Making support more accessible.",
    disciplines: ["UX research", "Conversational UX", "Prototyping"],
    layout: "half",
    cover: {
      src: "/images/bears-wellness/cover-calcentral-chat.jpg",
      width: 1920,
      height: 1080,
      alt: "A CalCentral-style student dashboard with the Bears Wellness Assistant chat open.",
    },
    preview: { src: "/videos/bears-wellness/preview-chat.mp4" },
  },
  {
    slug: "syncstone",
    index: "03",
    title: "SyncStone",
    subtitle: "Mindfulness beyond the screen.",
    disciplines: ["Physical product", "Interaction design", "Mobile"],
    layout: "half",
    cover: {
      src: "/images/syncstone/cover-companion-app.jpg",
      width: 1920,
      height: 1080,
      alt: "Three SyncStone companion app screens: the home menu, a breathing exercise with a rising wave, and the count exercise.",
    },
    preview: { src: "/videos/syncstone/preview-companion-app.mp4" },
  },
  {
    slug: "bambeau",
    index: "04",
    title: "Bambeau",
    subtitle: "Tradition reimagined.",
    disciplines: ["Industrial design", "Brand identity", "Visual research"],
    layout: "half",
    cover: {
      src: "/images/bambeau/cover-logo.jpg",
      width: 1280,
      height: 720,
      alt: "The Bambeau logo: a tall Art Nouveau wordmark in dark green with two leaves sprouting from the B, on cream.",
    },
    preview: { src: "/videos/bambeau/preview-sketch-to-poster.mp4" },
  },
  {
    slug: "open-project",
    index: "05",
    title: "Open Project Branding (2026)",
    subtitle: "The look and feel of a Berkeley student tech club.",
    disciplines: ["Brand identity", "Creative direction", "Design leadership"],
    layout: "wide",
    cover: {
      src: "/images/open-project/cover-flyer-fall-2026.jpg",
      width: 1680,
      height: 720,
      alt: "Open Project Fall 2026 recruitment flyer: pixel-art star, astronaut, rocket and flag-waving mascots around the Open Project wordmark on a starry navy sky.",
    },
    preview: { src: "/videos/open-project/preview-brand-system.mp4" },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
