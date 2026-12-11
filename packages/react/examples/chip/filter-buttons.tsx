import { ChipButton, ChipLink } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <div className="at-chip__list" role="group" aria-label="Lọc theo trạng thái">
        <ChipButton pressed>Online</ChipButton>
        <ChipButton>Offline</ChipButton>
        <ChipButton>Lỗi</ChipButton>
        <ChipButton disabled>Bảo trì</ChipButton>
      </div>
      <nav className="at-chip__list" aria-label="Loại nội dung">
        <ChipLink variant="light" href="?type=all" current>Tất cả</ChipLink>
        <ChipLink variant="light" href="?type=video">Video</ChipLink>
        <ChipLink variant="light" href="?type=image">Ảnh</ChipLink>
      </nav>
    </>
  );
}
