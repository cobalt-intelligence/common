import { States } from './models';

/**
 * The name of every member of States. Typed as a Record over States so the build fails the moment States gains a
 * member without a name here.
 */
export const STATE_NAMES: Readonly<Record<States, string>> = Object.freeze({
    AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
    CT: 'Connecticut', DC: 'District of Columbia', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii',
    ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana',
    ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi',
    MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
    NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma',
    OR: 'Oregon', PA: 'Pennsylvania', PR: 'Puerto Rico', RI: 'Rhode Island', SC: 'South Carolina',
    SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
    WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming'
});

/** Lowercase ASCII letters and digits only: what is left of an input once case and separators are set aside. */
function lookupKey(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Two-letter codes and joined names never collide: every name is at least four letters long.
const CODE_BY_KEY: ReadonlyMap<string, States> = new Map(
    (Object.keys(STATE_NAMES) as States[]).flatMap(code => [
        [lookupKey(code), code],
        [lookupKey(STATE_NAMES[code]), code]
    ] as [string, States][])
);

/**
 * Reads a state, the District of Columbia or Puerto Rico as people type it, and returns its States code.
 *
 * Accepts the two-letter code or the full name. Case does not matter, surrounding whitespace is ignored, and so is
 * anything between the words of a name: spaces, hyphens, underscores, dots, slashes, or nothing at all. So 'ND',
 * ' nd ', 'North Dakota', 'north-dakota', 'north_dakota', 'northDakota', 'NorthDakota' and 'NORTHDAKOTA' all
 * return States.ND. Every character other than an ASCII letter or digit is ignored; digits are kept, so 'ND1' and
 * 'North Dakota 2' match nothing.
 *
 * Every input that abbreviateState resolves, this resolves to the same code; it also takes the separators and
 * padding that abbreviateState refuses.
 *
 * @param stateNameOrCode a name such as "North Dakota" or a code such as "ND", in any of the forms above
 * @returns the code, or undefined when the input names no member of States
 */
export function resolveStateCode(stateNameOrCode: string | null | undefined): States | undefined {
    if (typeof stateNameOrCode !== 'string') {
        return undefined;
    }
    return CODE_BY_KEY.get(lookupKey(stateNameOrCode));
}
