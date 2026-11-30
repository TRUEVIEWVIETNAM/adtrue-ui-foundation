import { Grid, GridCell } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <Grid cols={2}>
      <GridCell>Hà Nội · 18 màn hình</GridCell>
      <GridCell>TP.HCM · 20 màn hình</GridCell>
      <GridCell data-at-longtext="">Đà Nẵng · 5 màn hình</GridCell>
    </Grid>
    <Grid dense>
      <GridCell>LED 01</GridCell>
      <GridCell>LED 02</GridCell>
      <GridCell>Kiosk 03</GridCell>
      <GridCell>LCD 04</GridCell>
    </Grid>
    </>
  );
}
