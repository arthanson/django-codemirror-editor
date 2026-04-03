import { build } from "esbuild";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outfile = join(
    __dirname,
    "..",
    "codemirror_editor",
    "static",
    "codemirror_editor",
    "codemirror-bundle.min.js"
);

// Create a virtual entry that re-exports everything we need
const entryContent = `
import {EditorView, basicSetup} from "codemirror";
import {EditorState} from "@codemirror/state";
import {html} from "@codemirror/lang-html";
import {css} from "@codemirror/lang-css";
import {javascript} from "@codemirror/lang-javascript";

window.CodeMirrorBundle = {
    EditorView,
    EditorState,
    basicSetup,
    html,
    css,
    javascript,
};
`;

await build({
    stdin: {
        contents: entryContent,
        resolveDir: join(__dirname, "node_modules"),
        loader: "js",
    },
    bundle: true,
    minify: true,
    format: "iife",
    target: ["es2020"],
    outfile,
});

console.log(`Built ${outfile}`);
