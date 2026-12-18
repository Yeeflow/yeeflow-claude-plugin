export const isAkAgentToolSubtype = (subtype) => Number.isInteger(subtype) && subtype >= 1 && subtype <= 11;
export function isAkAgentComponentKind(type, subtype) {
    return type === 1 ? subtype === 0 : type === 2 && isAkAgentToolSubtype(subtype);
}
