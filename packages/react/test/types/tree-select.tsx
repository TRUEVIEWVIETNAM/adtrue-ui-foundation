import { TreeSelect, type TreeSelectProps, type TreeSelectSingleProps } from "../../src";

// Compiled by test/types.test.ts. Wrappers written for 1.19 (several values) must keep compiling.
interface FieldProps extends TreeSelectProps {
  hint?: string;
}
export const Field = ({ hint: _hint, ...p }: FieldProps) => <TreeSelect {...p} />;
export const Named = (p: Omit<TreeSelectProps, "name">) => <TreeSelect {...p} name="f" />;
export const several = <Field id="a" name="f" label="M" items={[]} value={["a"]} onValueChange={(v) => v.join()} />;

export const Folder = (p: Omit<TreeSelectSingleProps, "single" | "name">) => <TreeSelect {...p} single name="folder" />;
export const one = <TreeSelect single id="a" name="f" label="M" items={[]} value="a" onValueChange={(v) => v.trim()} />;
// @ts-expect-error one pick is a string
export const wrong = <TreeSelect single id="a" name="f" label="M" items={[]} value={["a"]} />;
// @ts-expect-error node mode belongs to several picks
export const mixed = <TreeSelect single checkMode="node" id="a" name="f" label="M" items={[]} />;
