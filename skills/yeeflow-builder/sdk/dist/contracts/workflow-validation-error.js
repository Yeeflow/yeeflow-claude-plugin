import { ProtocolError } from './values.js';
export class WorkflowGraphValidationError extends ProtocolError {
    details;
    summary;
    constructor(code, details, summary) {
        super(code, '/childshapes');
        this.details = details;
        this.summary = summary;
        this.message = [`${code}: ${summary}`, ...details.map(issue => issue.hint)].join('\n');
    }
}
