/** Names and URLs of the files every GitHub Release carries (spec §9). */
export const PACKAGES = ["tokens", "icons", "js", "css", "react", "lint"] as const;
export type PackageDir = (typeof PACKAGES)[number];
export const REPO = "TRUEVIEWVIETNAM/adtrue-ui-foundation";

export const tarballName = (pkg: PackageDir, version: string) => `adtrue-${pkg}-${version}.tgz`;
/** The self-contained @adtrue/ui package (the dist zip as one npm tarball, no dependencies). */
export const uiTarballName = (version: string) => `adtrue-ui-${version}.tgz`;
export const zipName = (version: string) => `adtrue-ui-dist-${version}.zip`;
export const releaseUrl = (version: string, file: string) => `https://github.com/${REPO}/releases/download/v${version}/${file}`;
export const assetNames = (version: string) => [...PACKAGES.map((p) => tarballName(p, version)), uiTarballName(version), zipName(version)];
