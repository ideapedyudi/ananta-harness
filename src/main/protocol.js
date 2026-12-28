const { protocol, net } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { APP_SCHEME, RENDERER_DIR } = require("./config");

function registerAppScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: APP_SCHEME,
      privileges: { standard: true, secure: true, supportFetchAPI: true },
    },
  ]);
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, (request) => {
    const { pathname } = new URL(request.url);
    const relative = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
    const filePath = path.join(RENDERER_DIR, relative);

    if (!filePath.startsWith(RENDERER_DIR + path.sep)) {
      return new Response("Forbidden", { status: 403 });
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });
}

module.exports = { registerAppScheme, registerAppProtocol };
