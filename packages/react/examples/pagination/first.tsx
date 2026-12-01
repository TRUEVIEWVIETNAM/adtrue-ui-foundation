import { Pagination } from "@adtrue/react";

export default function Example() {
  // Links keep the list's filters (here q=LED); page 1 has no previous link.
  return <Pagination aria-label="Phân trang" page={1} count={5} hrefFor={(p) => `?q=LED&page=${p}`} />;
}
