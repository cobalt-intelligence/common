import { resolveStateCode, STATE_NAMES } from './stateCode';
import { resolveStateCode as exportedResolveStateCode, abbreviateState } from './index';
import { States } from './models';

const ALL_CODES = Object.values(States);

function capitalize(word: string): string {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Fifteen ways to write one state, from its code and its name. */
function spellingForms(code: States): Record<string, string> {
    const name = STATE_NAMES[code];
    const words = name.toLowerCase().split(' ');
    return {
        'CODE': code,
        'code': code.toLowerCase(),
        'Code': code.charAt(0) + code.charAt(1).toLowerCase(),
        'padded code': ` ${code} `,
        'Title Name': name,
        'lower name': name.toLowerCase(),
        'UPPER NAME': name.toUpperCase(),
        'camelCase': words[0] + words.slice(1).map(capitalize).join(''),
        'PascalCase': words.map(capitalize).join(''),
        'lowerjoined': words.join(''),
        'UPPERJOINED': words.join('').toUpperCase(),
        'kebab-lower': words.join('-'),
        'Kebab-Title': name.split(' ').join('-'),
        'snake_lower': words.join('_'),
        'padded name': ` ${name} `
    };
}

/**
 * Every spelling form, padded and tabbed, with ten separators and alternating case, plus inputs that name no state.
 * Wide on purpose: the comparison with abbreviateState below is only as strong as this list.
 */
function buildCorpus(): string[] {
    const corpus = new Set<string>();
    const separators = [' ', '-', '_', '.', '/', '  ', ' - ', ',', '\'', ''];
    for (const code of ALL_CODES) {
        for (const form of Object.values(spellingForms(code))) {
            corpus.add(form);
            corpus.add(` ${form}`);
            corpus.add(`${form} `);
            corpus.add(`\t${form}\n`);
        }
        const words = STATE_NAMES[code].split(' ');
        for (const separator of separators) {
            const joined = words.join(separator);
            corpus.add(joined);
            corpus.add(joined.toLowerCase());
            corpus.add(joined.toUpperCase());
            corpus.add(words.map((word, index) => index === 0 ? word.toLowerCase() : word).join(separator));
            corpus.add(joined.split('').map((character, index) => index % 2 ? character.toUpperCase() : character.toLowerCase()).join(''));
            corpus.add(joined.split('').map((character, index) => index % 2 ? character.toLowerCase() : character.toUpperCase()).join(''));
        }
        corpus.add(`${code.charAt(0)}.${code.charAt(1)}.`);
        corpus.add(`${STATE_NAMES[code]} State`);
        corpus.add(`${STATE_NAMES[code]}1`);
        corpus.add(`${code}1`);
    }
    for (const other of NOT_STATES) {
        corpus.add(other);
    }
    return [...corpus];
}

const NOT_STATES = ['', ' ', '\t', 'Guam', 'GU', 'American Samoa', 'AS', 'VI', 'US Virgin Islands', 'Northern Mariana Islands',
    'MP', 'AA', 'AE', 'AP', 'XX', 'Washington DC', 'null', 'undefined', 'North Carolinaz', 'Dakota', 'Carolina', 'New',
    'North', 'Virginia West', 'ND1', 'North Dakota 2', 'N', 'NDX'];

describe('STATE_NAMES', () => {
    it('should name every member of States, and nothing else', () => {
        expect(Object.keys(STATE_NAMES).sort()).toEqual([...ALL_CODES].sort());
    });

    it('should not be changeable by a caller', () => {
        expect(Object.isFrozen(STATE_NAMES)).toBe(true);
    });
});

describe('resolveStateCode()', () => {
    it('should be exported from the package entry point', () => {
        expect(exportedResolveStateCode).toBe(resolveStateCode);
    });

    describe.each(ALL_CODES)('%s', (code) => {
        it.each(Object.entries(spellingForms(code)))('should resolve the %s form %j', (_formName, spelling) => {
            expect(resolveStateCode(spelling)).toBe(code);
        });
    });

    it('should tell apart names that contain one another', () => {
        expect(resolveStateCode('Virginia')).toBe(States.VA);
        expect(resolveStateCode('West Virginia')).toBe(States.WV);
        expect(resolveStateCode('Kansas')).toBe(States.KS);
        expect(resolveStateCode('Arkansas')).toBe(States.AR);
        expect(resolveStateCode('Dakota')).toBeUndefined();
    });

    it('should resolve anything between the words of a name, and padding of any whitespace', () => {
        for (const spelling of ['north.dakota', 'North/Dakota', 'north - dakota', 'north   dakota', '\tNorth Dakota\r\n', 'N.D.', 'n d']) {
            expect(resolveStateCode(spelling)).toBe(States.ND);
        }
    });

    it.each(NOT_STATES)('should return undefined for %j, which names no member of States', (input) => {
        expect(resolveStateCode(input)).toBeUndefined();
    });

    it('should return undefined for a missing or non-string input', () => {
        expect(resolveStateCode(undefined)).toBeUndefined();
        expect(resolveStateCode(null)).toBeUndefined();
        expect(resolveStateCode(42 as unknown as string)).toBeUndefined();
        expect(resolveStateCode({ state: 'ND' } as unknown as string)).toBeUndefined();
    });

    it('should resolve every input abbreviateState resolves, to the same code', () => {
        const corpus = buildCorpus();
        const resolvedByAbbreviateState = corpus.filter(input => abbreviateState(input) !== undefined);
        // Guards against a corpus that proves nothing: abbreviateState resolves hundreds of these inputs.
        expect(resolvedByAbbreviateState.length).toBeGreaterThan(400);

        const differing = resolvedByAbbreviateState
            .filter(input => resolveStateCode(input) !== abbreviateState(input))
            .map(input => `${JSON.stringify(input)}: abbreviateState ${abbreviateState(input)}, resolveStateCode ${resolveStateCode(input)}`);
        expect(differing).toEqual([]);
    });
});
