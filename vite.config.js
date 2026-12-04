import { readFileSync } from "fs";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import { createHtmlPlugin } from "vite-plugin-html";
const require = createRequire(import.meta.url);

const LLMS_TXT = fileURLToPath(new URL("./public/llms.txt", import.meta.url));

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// URLs and email addresses become links; everything else stays raw text.
const linkify = (s) =>
  s.replace(
    /https?:\/\/[^\s<>&"')\]]+[^\s<>&"')\].,;:]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
    (m) =>
      m.includes("://")
        ? `<a href="${m}" rel="noopener">${m}</a>`
        : `<a href="mailto:${m}">${m}</a>`,
  );

// The homepage is public/llms.txt, verbatim, in a <pre>. One source, so the
// page and /llms.txt can't drift apart.
const llmsTxtPage = () => ({
  name: "llms-txt-page",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      html.replace("%LLMS_TXT%", () =>
        linkify(escapeHtml(readFileSync(LLMS_TXT, "utf8"))),
      ),
  },
  configureServer(server) {
    server.watcher.add(LLMS_TXT);
    server.watcher.on("change", (file) => {
      if (file === LLMS_TXT) server.ws.send({ type: "full-reload" });
    });
  },
});

export default defineConfig({
  server: {
    host: true, // This makes the server accessible on your network
  },
  plugins: [
    llmsTxtPage(),
    createHtmlPlugin({
      minify: {
        removeComments: true,
        collapseWhitespace: true,
        removeRedundantAttributes: true,
        removeScriptTypeAttributes: true,
        removeStyleLinkTypeAttributes: true,
        useShortDoctype: true,
        minifyCSS: true,
        minifyJS: true,
      },
    }),
  ],
  css: {
    minify: true,
    postcss: {
      plugins: [
        require("cssnano")({
          preset: [
            "default",
            {
              discardComments: {
                removeAll: true,
              },
              normalizeWhitespace: true,
              minifySelectors: true,
              minifyParams: true,
              normalizeTimingFunctions: false,
            },
          ],
        }),
      ],
    },
  },
  build: {
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 2,
      },
      mangle: {
        toplevel: true,
      },
      format: {
        comments: false,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: undefined,
        inlineDynamicImports: true,
        assetFileNames: "[name].[ext]",
        entryFileNames: "[name].js",
      },
    },
    target: "es2020",
  },
});
