export type Language = "fr" | "en";

type Translation = {
  text: string;
  emphasis: string | string[];
};

export type Quote = {
  id: string;
  image?: string;
} & Record<Language, Translation>;

export type Profile = {
  id: string;
  name: string;
  image: string;
  quotes: Quote[];
};

export type QuoteSlide = {
  id: string;
  name: string;
  image: string;
  translations: Record<Language, Translation>;
};
