import { Breadcrumb, BreadcrumbCurrent, BreadcrumbItem, BreadcrumbLink, BreadcrumbList } from "@adtrue/react";

export default function Example() {
  return (
    <Breadcrumb aria-label="Đường dẫn">
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#">Thiết bị</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbLink href="#" data-at-longtext="">Màn hình</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbCurrent>LED 01</BreadcrumbCurrent></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
