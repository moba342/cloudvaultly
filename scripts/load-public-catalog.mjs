import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stripTypeScriptTypes } from "node:module";

/** Read the real TypeScript catalog without maintaining a second product database. */
export async function loadPublicCatalog() {
  const temporary = fs.mkdtempSync(
    path.join(os.tmpdir(), "cloudvaultly-catalog-"),
  );
  try {
    for (const name of ["account-catalog", "catalog"]) {
      const source = fs.readFileSync(`lib/${name}.ts`, "utf8");
      const javascript = stripTypeScriptTypes(source).replace(
        '"./account-catalog"',
        '"./account-catalog.mjs"',
      );
      fs.writeFileSync(path.join(temporary, `${name}.mjs`), javascript);
    }
    return await import(
      pathToFileURL(path.join(temporary, "catalog.mjs")).href
    );
  } finally {
    fs.rmSync(temporary, { recursive: true });
  }
}
