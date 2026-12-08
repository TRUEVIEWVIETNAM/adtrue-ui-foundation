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

export interface ReactCompanionApi {
  name: string;
  client: boolean;
  props: ReactProp[];
  extends: string[];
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
  /** Client/companion files documented under this component (e.g. TopbarAccount under topbar). */
  companions?: ReactCompanionApi[];
}

const COMPANIONS: Record<string, string[]> = {
  topbar: ["topbar-account"],
  input: ["input-action"],
};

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
    const typeAliases = new Map<string, ts.TypeAliasDeclaration>();
    const exported = (n: ts.Node) => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    for (const st of sf.statements) {
      if (ts.isFunctionDeclaration(st) && st.name && exported(st) && /^[A-Z]/.test(st.name.text)) components.push(st.name.text);
      if (ts.isVariableStatement(st) && exported(st))
        for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && /^[A-Z]/.test(d.name.text) && !/^[A-Z_]+$/.test(d.name.text)) components.push(d.name.text);
      if (ts.isInterfaceDeclaration(st) && st.name.text.endsWith("Props")) interfaces.set(st.name.text, st);
      else if (ts.isInterfaceDeclaration(st)) interfaces.set(st.name.text, st);
      if (ts.isTypeAliasDeclaration(st) && st.name.text.endsWith("Props")) typeAliases.set(st.name.text, st);
    }
    const main = components.find((c) => c === pascal(name)) ?? components[0];
    const decl = interfaces.get(`${main}Props`) ?? interfaces.get(`${pascal(name)}Props`) ?? [...interfaces.values()].find((i) => i.name.text.endsWith("Props"));
    const alias = !decl ? typeAliases.get(`${main}Props`) ?? typeAliases.get(`${pascal(name)}Props`) : undefined;
    const props: ReactProp[] = [];
    const seenProps = new Map<string, ReactProp>();
    const ext: string[] = [];
    const addHeritage = (iface: ts.InterfaceDeclaration) => {
      for (const h of iface.heritageClauses ?? []) for (const t of h.types) ext.push(t.getText(sf));
    };
    const addMember = (m: ts.TypeElement, forceOptional = false) => {
      if (!ts.isPropertySignature(m) || !m.name) return;
      const type = m.type ? checker.typeToString(checker.getTypeFromTypeNode(m.type), m, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType) : "unknown";
      if (type === "never") return;
      const propName = m.name.getText(sf);
      const sym = checker.getSymbolAtLocation(m.name);
      const description = sym ? ts.displayPartsToString(sym.getDocumentationComment(checker)).replace(/\s+/g, " ").trim() : "";
      const required = !m.questionToken && !forceOptional;
      const prev = seenProps.get(propName);
      if (prev) {
        if (!prev.description && description) prev.description = description;
        if (!required) prev.required = false;
        return;
      }
      const p: ReactProp = { name: propName, type: portable(type), required, description };
      seenProps.set(propName, p);
      props.push(p);
    };
    const walkType = (node: ts.TypeNode, inUnion = false) => {
      if (ts.isParenthesizedTypeNode(node)) walkType(node.type, inUnion);
      else if (ts.isIntersectionTypeNode(node)) for (const t of node.types) walkType(t, inUnion);
      else if (ts.isUnionTypeNode(node)) for (const t of node.types) walkType(t, true);
      else if (ts.isTypeLiteralNode(node)) for (const m of node.members) addMember(m, inUnion);
      else if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
        const ref = interfaces.get(node.typeName.text);
        if (ref) {
          addHeritage(ref);
          for (const m of ref.members) addMember(m, inUnion);
        }
      }
    };
    if (decl) {
      addHeritage(decl);
      for (const m of decl.members) addMember(m);
    } else if (alias) {
      walkType(alias.type);
    }
    out[name] = {
      components,
      client: sf.text.startsWith('"use client"'),
      props,
      extends: ext,
    };
  }
  for (const [parent, list] of Object.entries(COMPANIONS)) {
    const target = out[parent];
    if (!target) continue;
    for (const key of list) {
      const comp = out[key];
      if (!comp) continue;
      for (const c of comp.components) if (!target.components.includes(c)) target.components.push(c);
      (target.companions ??= []).push({
        name: comp.components[0] ?? pascal(key),
        client: comp.client,
        props: comp.props,
        extends: comp.extends,
      });
    }
  }
  return out;
}
