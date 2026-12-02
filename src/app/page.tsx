import { QuoteShowcase } from "@/components/QuoteShowcase";
import { quotes } from "@/lib/quotes";

export default function Home() {
  return <QuoteShowcase slides={quotes} />;
}
