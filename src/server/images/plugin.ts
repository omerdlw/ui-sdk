import type { IncomingMessage, ServerResponse } from "node:http";
import { resolve } from "node:path";

import type { Plugin } from "vite";

import { IMAGE_DEFAULTS } from "../../core";
import {
  createImageHandler,
  type ImageHandler,
  type ImageHandlerOptions,
} from "./handler";

export type ImagePluginOptions = Omit<ImageHandlerOptions, "roots">;

const middleware =
  (handle: ImageHandler) =>
  (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const url = new URL(request.url ?? "/", "http://local");
    if (url.pathname !== IMAGE_DEFAULTS.path) return next();
    const { accept = "" } = request.headers;
    handle(new Request(url, { headers: { accept } }))
      .then(async (answer) => {
        response.writeHead(answer.status, Object.fromEntries(answer.headers));
        response.end(Buffer.from(await answer.arrayBuffer()));
      })
      .catch(next);
  };

/** Resizes pictures in `vite dev` and `vite preview`, as a server does in production. */
export function imagePlugin(options: ImagePluginOptions = {}): Plugin {
  return {
    name: "omerdlw-ui-images",
    configureServer({ config, middlewares }) {
      const roots = [config.publicDir, config.root].filter(Boolean);
      middlewares.use(middleware(createImageHandler({ ...options, roots })));
    },
    configurePreviewServer({ config, middlewares }) {
      const roots = [resolve(config.root, config.build.outDir)];
      middlewares.use(middleware(createImageHandler({ ...options, roots })));
    },
  };
}
