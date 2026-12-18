import { FormField, FormFieldHint, FormFieldLabel, Mentions } from "@adtrue/react";
import { PEOPLE } from "../_shared/people";

export default function Example() {
  return (
    <form action="#" method="post">
      <FormField>
        <FormFieldLabel htmlFor="mn-1">Bình luận</FormFieldLabel>
        <Mentions id="mn-1" name="comment" people={PEOPLE} aria-describedby="mn-1-h" />
        <FormFieldHint id="mn-1-h">Gõ @ để nhắc đồng nghiệp; người được nhắc nhận thông báo.</FormFieldHint>
      </FormField>
    </form>
  );
}
