import {
  executeSharedCoreRequest
} from "../shared/chunk-O6GIJIIM.js";

// dist/runtime/shared-builder-worker.js
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
var maxMessageBytes = 16 * 1024 * 1024;
async function runSharedBuilderWorker() {
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    let response;
    let request;
    try {
      if (Buffer.byteLength(line, "utf8") > maxMessageBytes)
        response = {
          formatVersion: "1.0",
          id: null,
          ok: false,
          error: { code: "SharedCoreMessageTooLarge", path: "$" }
        };
      else
        request = JSON.parse(line);
    } catch {
      response = { formatVersion: "1.0", id: null, ok: false, error: { code: "MalformedSharedCoreRequest", path: "$" } };
    }
    if (request !== void 0)
      response = executeSharedCoreRequest(request);
    let text = JSON.stringify(response);
    if (Buffer.byteLength(text, "utf8") > maxMessageBytes)
      text = JSON.stringify({
        formatVersion: "1.0",
        id: response.id,
        ok: false,
        error: { code: "SharedCoreMessageTooLarge", path: "$" }
      });
    if (!process.stdout.write(text + "\n"))
      await new Promise(function(resolve) {
        return process.stdout.once("drain", resolve);
      });
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await runSharedBuilderWorker();
export {
  runSharedBuilderWorker
};
