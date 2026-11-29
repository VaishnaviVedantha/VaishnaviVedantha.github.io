import { copyFile, mkdir, access } from "node:fs/promises";
import path from "node:path";

const output = path.resolve("out");
for (const route of ["admin/login", "admin/analytics"]) {
  const indexFile = path.join(output, route, "index.html");
  await access(indexFile);
  const cleanUrlFile = path.join(output, `${route}.html`);
  await mkdir(path.dirname(cleanUrlFile), { recursive: true });
  await copyFile(indexFile, cleanUrlFile);
}
