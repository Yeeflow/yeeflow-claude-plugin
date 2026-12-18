import { ProtocolError } from './values.js';
export class ListFieldFormulaError extends ProtocolError {
    field;
    reason;
    formulaPath;
    constructor(code, field, reason, formulaPath = '$') {
        super(code, `${field}.Rules.calculated ${formulaPath}: ${reason}`);
        this.field = field;
        this.reason = reason;
        this.formulaPath = formulaPath;
    }
}
