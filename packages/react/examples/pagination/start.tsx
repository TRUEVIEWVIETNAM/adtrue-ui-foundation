import { Pagination, PaginationEllipsis, PaginationList, PaginationNext, PaginationPage, PaginationPrev, PaginationSummary } from "@adtrue/react";

export default function Example() {
  return (
    <Pagination aria-label="Phân trang" align="start">
      <PaginationPrev href="?page=2" label="Trang trước" />
      <PaginationList>
        <PaginationPage href="?page=1">1</PaginationPage>
        <PaginationEllipsis />
        <PaginationPage href="?page=3" current>3</PaginationPage>
        <PaginationPage href="?page=4">4</PaginationPage>
        <PaginationEllipsis />
        <PaginationPage href="?page=12">12</PaginationPage>
      </PaginationList>
      <PaginationSummary data-at-longtext="">Trang 3 / 12</PaginationSummary>
      <PaginationNext href="?page=4" label="Trang sau" />
    </Pagination>
  );
}
