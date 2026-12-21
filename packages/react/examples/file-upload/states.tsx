import { FileUpload, FormField, FormFieldError } from "@adtrue/react";
import { Icon } from "@adtrue/icons";
import type { CSSProperties } from "react";

export default function Example() {
  return (
    <>
      <FileUpload id="up-2" name="files" accept="video/mp4,image/png" maxSize={5242880} multiple hint="MP4 hoặc PNG, tối đa 5 MB" />
      <FileUpload id="up-off" name="files-off" text="Tải lên đang tạm khoá" hint="Mở lại khi chiến dịch kết thúc" disabled />
      <FormField>
        <FileUpload id="up-inv" name="contract" accept="application/pdf" required invalid aria-describedby="up-inv-msg" hint="PDF, tối đa 10 MB" text={<>Kéo thả hợp đồng vào đây hoặc <span className="at-upload__browse">chọn file</span></>} />
        <FormFieldError id="up-inv-msg">Cần tải lên hợp đồng đã ký (PDF).</FormFieldError>
      </FormField>
      {/* Server-rendered while a file is still uploading: no behavior, the row comes from the server. */}
      <div className="at-upload">
        <label className="at-upload__zone" htmlFor="up-busy">
          <Icon name="upload" size={24} />
          <span className="at-upload__text">Kéo thả file vào đây hoặc <span className="at-upload__browse">chọn file</span></span>
          <span className="at-upload__hint" id="up-busy-hint">MP4, tối đa 50 MB</span>
        </label>
        <input className="at-upload__input" id="up-busy" type="file" name="files-busy" multiple aria-describedby="up-busy-hint up-busy-err" />
        <p className="at-upload__error" id="up-busy-err" role="alert" hidden />
        <ul className="at-upload__list" aria-label="File đã chọn">
          <li className="at-upload__file" aria-busy="true">
            <span className="at-upload__name">banner-tet.mp4</span>
            <span className="at-upload__size">18,4 MB</span>
            <button className="at-icon-btn at-icon-btn--sm at-upload__remove" type="button" aria-label="Xoá banner-tet.mp4"><Icon name="x" size={16} /></button>
            <div className="at-progress" role="progressbar" aria-label="banner-tet.mp4" aria-valuenow={40} aria-valuemin={0} aria-valuemax={100} style={{ "--at-progress": "40%" } as CSSProperties}>
              <span className="at-progress__bar" />
            </div>
          </li>
        </ul>
      </div>
    </>
  );
}
