/** Source DirectFormulaBuildException; one exception identity is shared by Formula, Filter and Form consumers. */
export class NativeDirectFormulaBuildError extends Error {
    Code;
    Details;
    constructor(Code, message, Details = null) {
        super(message);
        this.Code = Code;
        this.Details = Details;
    }
}
