import "./main-part9-form-submit-confirmation.js";
import { requireValue, DOCUMENT_SAMPLE_PATH } from "./main-part0.js";
import { listCurrentResources } from "./main-part8.js";


// dist/runtime/form-resources.js
async function completeFormResources(source3, snapshot, publicForm, listType = 1, includePublicFormGrid = false) {
  requireValue(snapshot.ref.agentType === (publicForm ? "PublicFormFormAgent" : "ListFormAgent"), "SnapshotAgentMismatch", "form");
  const current = await listCurrentResources(source3, snapshot);
  const domain = publicForm ? "datalist/publicform" : "datalist/form";
  const prefixes = ["schemas/control/", "samples/control/", "schemas/".concat(domain, "/"), "samples/".concat(domain, "/")];
  const paths = current.manifest.files.filter(function(file) {
    return file.path.endsWith(".json") && prefixes.some(function(prefix2) {
      return file.path.startsWith(prefix2);
    });
  }).map(function(file) {
    return file.path;
  });
  if (!publicForm && listType === 16)
    paths.push(DOCUMENT_SAMPLE_PATH);
  return Promise.all([
    ...paths.map(function(path) {
      return current.get(path);
    }),
    current.sectionSample(),
    ...includePublicFormGrid ? [current.publicFormGridSectionSample()] : []
  ]);
}
export { completeFormResources };
