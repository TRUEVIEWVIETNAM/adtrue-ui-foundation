import { Pagination, PaginationEllipsis, PaginationList, PaginationNext, PaginationPage, PaginationPrev, PaginationSummary } from "@adtrue/react";

export default function Example() {
  return (
    <Pagination aria-label="Phân trang">
      <PaginationPrev href="?page=1" label="Trang trước" />
      <PaginationList>
        <PaginationPage href="?page=1">1</PaginationPage>
        <PaginationEllipsis />
        <PaginationPage href="?page=2" current>2</PaginationPage>
        <PaginationPage href="?page=3">3</PaginationPage>
        <PaginationEllipsis />
        <PaginationPage href="?page=12">12</PaginationPage>
      </PaginationList>
      <PaginationSummary data-at-longtext="">Trang 2 / 12</PaginationSummary>
      <PaginationNext href="?page=3" label="Trang sau" />
    </Pagination>
  );
}
