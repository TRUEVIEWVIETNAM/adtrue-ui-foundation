import Link from "next/link";
import { KitchenSink } from "../kitchen-sink";
import { examples } from "./examples.gen";

/** Still a Server Component: it only imports client components from @adtrue/react. */
export default function Page() {
  return <KitchenSink title="Component có tương tác (Client Components)" nav={<Link href="/">Xem component tĩnh</Link>} examples={examples} />;
}
