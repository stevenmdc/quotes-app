import data from "@/data/quotes.json";
import type { Profile, QuoteSlide } from "./types";

const profiles: Profile[] = data.profiles;

export const quotes: QuoteSlide[] = profiles.flatMap((profile) =>
  profile.quotes.map(({ id, image, fr, en }) => ({
    id: `${profile.id}-${id}`,
    name: profile.name,
    image: image ?? profile.image,
    translations: { fr, en },
  })),
);
