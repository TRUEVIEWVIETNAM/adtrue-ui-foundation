import { HoverCard } from "@adtrue/react";

export default function Example() {
  return (
    <div>
      Người tạo:{" "}
      <HoverCard target={<a href="#user">Nguyễn An</a>} label="Thông tin Nguyễn An" openDelay={0} closeDelay={300}>
        <p>Quản trị viên · Hà Nội</p>
      </HoverCard>
    </div>
  );
}
