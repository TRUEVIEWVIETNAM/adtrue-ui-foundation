/** Reads the public React API of @adtrue/react from its sources with the TypeScript compiler API. */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

export interface ReactProp {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ReactComponentApi {
  /** Exported PascalCase components of the file. */
  components: string[];
  /** The file starts with "use client". */
  client: boolean;
  /** Own props of the main component (`<Main>Props`), without inherited HTML attributes. */
  props: ReactProp[];
  /** What the main props interface extends (e.g. ButtonHTMLAttributes), if anything. */
  extends: string[];
}

/** Type text without machine paths: `import("…/@types/react/index").X` → `React.X`, other imports → bare name. */
const portable = (type: string) =>
  type
    .replace(/import\("[^"]*@types\/react\/index"\)\./g, "React.")
    .replace(/import\("[^"]*"\)\./g, "")
    .replace(/'/g, '"');

const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());

/** Map of component file name (registry name) → API. */
export function readReactApi(reactDir: string): Record<string, ReactComponentApi> {
  const dir = join(reactDir, "src", "components");
  // Sorted: file order affects how TypeScript prints unions, and readdir order differs between OSes.
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort().map((f) => join(dir, f));
  const program = ts.createProgram(files, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    strict: true,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const out: Record<string, ReactComponentApi> = {};
  for (const file of files) {
    const sf = program.getSourceFile(file)!;
    const name = file.split("/").pop()!.replace(/\.tsx$/, "");
    const components: string[] = [];
    const interfaces = new Map<string, ts.InterfaceDeclaration>();
    const exported = (n: ts.Node) => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    for (const st of sf.statements) {
      if (ts.isFunctionDeclaration(st) && st.name && exported(st) && /^[A-Z]/.test(st.name.text)) components.push(st.name.text);
      if (ts.isVariableStatement(st) && exported(st))
        for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && /^[A-Z]/.test(d.name.text) && !/^[A-Z_]+$/.test(d.name.text)) components.push(d.name.text);
      if (ts.isInterfaceDeclaration(st) && st.name.text.endsWith("Props")) interfaces.set(st.name.text, st);
    }
    const main = components.find((c) => c === pascal(name)) ?? components[0];
    const decl = interfaces.get(`${main}Props`) ?? interfaces.get(`${pascal(name)}Props`) ?? [...interfaces.values()][0];
    const props: ReactProp[] = [];
    for (const m of decl?.members ?? []) {
      if (!ts.isPropertySignature(m) || !m.name) continue;
      const sym = checker.getSymbolAtLocation(m.name);
      const type = m.type ? checker.typeToString(checker.getTypeFromTypeNode(m.type), m, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType) : "unknown";
      props.push({
        name: m.name.getText(sf),
        type: portable(type),
        required: !m.questionToken,
        description: sym ? ts.displayPartsToString(sym.getDocumentationComment(checker)).replace(/\s+/g, " ").trim() : "",
      });
    }
    out[name] = {
      components,
      client: sf.text.startsWith('"use client"'),
      props,
      extends: decl?.heritageClauses?.flatMap((h) => h.types.map((t) => t.getText(sf))) ?? [],
    };
  }
  return out;
}
