const fs = require("node:fs"),
  read = (f) => fs.readFileSync(f, "utf8");
const html = read("template.html")
  .replace("/*CSS*/", () => read("style.css"))
  .replace(
    "/*JS*/",
    () =>
      ["core", "art", "app", "graph", "labs", "more", "practice"]
        .map((x) => read(x + ".js"))
        .join("\n") + "\nroute()",
  );
for (const file of ["Arclumea.html", "index.html"])
  fs.writeFileSync(file, html);
