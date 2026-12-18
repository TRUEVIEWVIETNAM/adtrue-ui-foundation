import { Button, Result } from "@adtrue/react";
import { DemoShell } from "./shell";

export function DemoError({ code, title, text }: { code: number; title: string; text: string }) {
  return (
    <DemoShell current="" crumb="Hệ thống">
      <Result code={code} title={title} titleId={`err-${code}`} aria-labelledby={`err-${code}`} actions={<Button asChild variant="filled"><a href="dashboard">Về trang tổng quan</a></Button>}>
        {text}
      </Result>
    </DemoShell>
  );
}
