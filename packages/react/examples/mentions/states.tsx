import { Button, Dialog, DialogClose, DialogTrigger, FormField, FormFieldError, FormFieldLabel, Mentions } from "@adtrue/react";
import { PEOPLE } from "../_shared/people";

export default function Example() {
  return (
    <div className="at-stack">
      <FormField>
        <FormFieldLabel htmlFor="mn-ro">Ghi chú lịch phát (chỉ xem)</FormFieldLabel>
        <Mentions id="mn-ro" name="note_ro" rows={2} people={PEOPLE} readOnly defaultValue="@Trần Thu Hà nhờ chị duyệt lại khung giờ 18:00 trước thứ Sáu." />
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="mn-off">Bình luận (chiến dịch đã kết thúc)</FormFieldLabel>
        <Mentions id="mn-off" name="comment_off" rows={2} people={PEOPLE} disabled />
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="mn-err">Bình luận</FormFieldLabel>
        <Mentions id="mn-err" name="comment_err" rows={2} people={PEOPLE} invalid aria-describedby="mn-err-msg" />
        <FormFieldError id="mn-err-msg">Bình luận không được để trống.</FormFieldError>
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="mn-busy">Bình luận (đang tải danh sách người)</FormFieldLabel>
        <Mentions id="mn-busy" name="comment_busy" rows={2} people={[]} loading />
      </FormField>
      <DialogTrigger target="mn-dlg">Từ chối chiến dịch</DialogTrigger>
      <Dialog id="mn-dlg" title="Từ chối chiến dịch Tết 2027" closeLabel="Đóng" footer={<><DialogClose>Huỷ</DialogClose><Button variant="filled">Từ chối</Button></>}>
        <FormField>
          <FormFieldLabel htmlFor="mn-dlg-reason">Lý do</FormFieldLabel>
          <Mentions id="mn-dlg-reason" name="reason" people={PEOPLE} />
        </FormField>
      </Dialog>
    </div>
  );
}
