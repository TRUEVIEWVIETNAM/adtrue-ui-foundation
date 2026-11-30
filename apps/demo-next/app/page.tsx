import Link from "next/link";
import { KitchenSink } from "./kitchen-sink";
import { examples } from "./static-examples.gen";

/** Server Component page: only static components, so no @adtrue/js reaches the browser. */
export default function Page() {
  return <KitchenSink title="Component tĩnh (Server Components)" nav={<Link href="/interactive">Xem component có tương tác</Link>} examples={examples} />;
}
