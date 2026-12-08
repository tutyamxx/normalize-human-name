/**
 * normalize-human-name - 🎓 Normalize real human names the way they’re actually written — fixes casing, particles, honorifics, suffixes, hyphenation, Mc/Mac and O’ prefixes into clean, properly formatted names.
 * @version: v1.1.3
 * @link: https://github.com/tutyamxx/normalize-human-name
 * @license: MIT
 **/

/**
 * Normalizes a human name by handling honorifics, suffixes, middle particles, and complex casing (e.g., `McDonald`, `O'Brian`, `Smith-Jones`).
 *
 * @param fullName - The raw name string to normalize. Defaults to an empty string.
 * @returns The formatted and normalized name string.
 */
const normalizeHumanName = (fullName) => {
    // --| Handle non-string inputs or empty values immediately
    if (typeof fullName !== 'string' || !fullName?.trim?.()) return '';

    // --| Normalize to NFC immediately so decomposed characters become one unit
    const normalized = fullName?.normalize?.('NFC')?.trim?.();

    // --| Handle CJK (Chinese, Japanese, Korean) scripts
    // --| We check for common CJK characters and strip unnecessary spaces
    const isCJK = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/u.test(normalized);
    if (isCJK) return normalized?.replace?.(/\s+/g, '');

    // --| Handle Arabic script (Return as-is as Arabic has no concept of casing)
    const isArabic = /\p{Script=Arabic}/u.test(normalized);
    if (isArabic) return normalized?.replace?.(/\s+/g, ' ');

    const categories = {
        honorifics: new Set([
            'mr', 'mrs', 'ms', 'dr', 'prof', 'sir', 'madam', 'lord', 'lady', 'st',
            'rev', 'fr', 'sister', 'br', 'rabbi', 'imam', 'pastor', 'mstr', 'don', 'dona',
            'assoc', 'asst', 'gen', 'col', 'maj', 'capt', 'lt', 'sgt', 'herr', 'frau'
        ]),
        suffixes: new Set([
            'jr', 'sr', 'phd', 'md', 'esq', 'dds', 'dvm',
            'rn', 'np', 'pa', 'pharmd', 'cpa', 'cfa', 'mba', 'jd', 'obe', 'mbe'
        ]),
        particles: new Set([
            'da', 'de', 'del', 'della', 'der', 'di', 'la', 'le', 'van', 'von', 'den',
            'al', 'bin', 'ibn', 'du', 'des', 'vander', 'ten', 'ter', 'te', 'am', 'auf',
            'zu', 'do', 'dos', 'das', 'e', 'y', 'lo', 'li'
        ])
    };

    // --| Regex for Roman Numerals (I to XXXIX). Capped at 39 to avoid words like 'MIX' or 'DI' since it might cause issues
    const romanNumeralRegex = /^(?:X{0,3})(?:IX|IV|V?I{0,3})$/i;

    // --| List of common names starting with Mac that are NOT prefixes
    const macExclusions = new Set(['macy', 'mace', 'mack', 'machado', 'macedo', 'maceda', 'maciel', 'macias', 'macario', 'mackey', 'macon', 'macron']);

    // --| Titles that are also common names; treated as titles only when followed by 2+ tokens (e.g. 'Don Vito Corleone' vs 'Don Draper')
    const ambiguousTitles = new Set(['don', 'dona', 'lady', 'lord', 'sister', 'gen', 'col', 'maj']);

    // --| Numerals that are also names (e.g. 'Xi Jinping'); treated as numerals only after a regnal name (e.g. 'Henry VI')
    const ambiguousNumerals = new Set(['xi', 'vi']);
    const regnalNames = new Set([
        'henry', 'louis', 'pius', 'george', 'edward', 'charles', 'william', 'john', 'paul', 'leo', 'james',
        'richard', 'philip', 'alexander', 'frederick', 'gregory', 'benedict', 'clement', 'innocent', 'urban', 'nicholas', 'peter', 'stephen'
    ]);

    // --| 'DO' is a suffix only when typed uppercase in a mixed-case input (e.g. 'John Smith DO' vs 'Nguyen Do')
    const isAllCaps = normalized === normalized?.toUpperCase?.();

    const capitalize = (word) => word ? word?.charAt?.(0)?.toUpperCase?.() + word?.slice?.(1)?.toLowerCase?.() : '';

    const tokens = normalized?.replaceAll?.(/\s+/g, ' ')?.split?.(' ');

    return tokens?.map?.((token, index, allTokens) => {
        const cleanToken = token?.toLowerCase?.()?.replace?.(/'/g, '’');
        const isLast = index === allTokens?.length - 1;
        const isBoundary = index === 0 || isLast;

        // --| Handle Titles
        if (!isLast && categories?.honorifics?.has?.(cleanToken) && !(ambiguousTitles?.has?.(cleanToken) && index > allTokens?.length - 3)) {
            return capitalize(cleanToken) + '.';
        }

        // --| Handle Middle Particles (Check this BEFORE Roman Numerals to catch 'di')
        if (categories?.particles?.has?.(cleanToken) && !isBoundary) return cleanToken;

        // --| Handle Suffixes & Roman Numerals (Exclude 'di' as a numeral to be safe)
        const isAmbiguousNumeral = ambiguousNumerals?.has?.(cleanToken) && !regnalNames?.has?.(allTokens?.[index - 1]?.toLowerCase?.());
        const isRoman = index > 0 && romanNumeralRegex.test(cleanToken) && cleanToken !== 'di' && !isAmbiguousNumeral;
        const isDoSuffix = isLast && index > 0 && token === 'DO' && !isAllCaps;
        if (categories?.suffixes?.has?.(cleanToken) || isRoman || isDoSuffix) return cleanToken?.toUpperCase?.();

        // --| Handle Complex Names
        return cleanToken?.split?.(/([-’])/)?.map?.(segment => {
            if (segment === '-' || segment === '’') return segment;

            const capSegment = capitalize(segment);

            // --| Improved Mc/Mac logic
            if (segment?.startsWith?.('mc') && segment?.length > 2) {
                return 'Mc' + capitalize(segment?.slice?.(2));
            }

            // --| Only process Mac if it's > 3 chars and NOT in our exclusion list
            if (segment?.startsWith?.('mac') && segment?.length > 3 && !macExclusions?.has?.(segment)) {
                return 'Mac' + capitalize(segment?.slice?.(3));
            }

            return capSegment;
        })?.join?.('');
    })?.join?.(' ')?.replace?.(/\s+\./g, '.');
};

// --| CommonJS export
module.exports = normalizeHumanName;

// --| ESM default export for `import` statements
module.exports.default = normalizeHumanName;
