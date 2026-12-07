import { Button, ErrorPage } from "@adtrue/react";
import { DemoShell } from "./shell";

export function DemoError({ code, title, text }: { code: number; title: string; text: string }) {
  return (
    <DemoShell current="" crumb="Hệ thống">
      <ErrorPage code={code} title={title} description={text} actions={<Button asChild variant="filled"><a href="dashboard">Về trang tổng quan</a></Button>} />
    </DemoShell>
  );
}
