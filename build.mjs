import esbuild from "esbuild";

const watch = process.argv.includes("--watch");

const options = {
  entryPoints: ["src/editor.js"],
  bundle: true,
  format: "iife",
  globalName: "NoteMarkdownEditor",
  outfile: "sidebar/editor.bundle.js",
  target: ["firefox115"],
  platform: "browser",
  legalComments: "none",
  logLevel: "info",
  sourcemap: false,
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log("esbuild watching src/ -> sidebar/editor.bundle.js");
} else {
  const result = await esbuild.build(options);
  console.log(`esbuild: ${result.metafile ? "built" : "built"} -> ${options.outfile}`);
}
