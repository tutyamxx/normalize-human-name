const normalizeHumanName = require('../index.js');

describe('normalizeHumanName()', () => {
    // --| Section: Basic Casing and Spacing
    describe('Basic Casing and Spacing', () => {
        test('Should capitalize simple lowercase names', () => expect(normalizeHumanName('john doe')).toBe('John Doe'));
        test('Should fix all-caps names', () => expect(normalizeHumanName('JANE DOE')).toBe('Jane Doe'));
        test('Should trim leading and trailing whitespace', () => expect(normalizeHumanName('   marcus aurelius   ')).toBe('Marcus Aurelius'));
        test('Should collapse multiple internal spaces into one', () => expect(normalizeHumanName('william     shakespeare')).toBe('William Shakespeare'));
        test('Should handle mixed casing strings correctly', () => expect(normalizeHumanName('eLoN mUsK')).toBe('Elon Musk'));
    });

    // --| Section: Honorifics (Titles)
    describe('Honorifics and Titles', () => {
        test('Should capitalize honorifics and append a period', () => {
            expect(normalizeHumanName('dr stephen strange')).toBe('Dr. Stephen Strange');
            expect(normalizeHumanName('prof xavier')).toBe('Prof. Xavier');
        });

        test('Should handle religious and formal titles', () => {
            expect(normalizeHumanName('rev brown')).toBe('Rev. Brown');
            expect(normalizeHumanName('rabbi cohen')).toBe('Rabbi. Cohen');
            expect(normalizeHumanName('sister mary agnes')).toBe('Sister. Mary Agnes');
        });

        test('Should handle international honorifics', () => {
            expect(normalizeHumanName('herr schmidt')).toBe('Herr. Schmidt');
            expect(normalizeHumanName('don vito corleone')).toBe('Don. Vito Corleone');
        });

        test('Should handle "St" as a title', () => expect(normalizeHumanName('st john')).toBe('St. John'));
        test('Should not add a second period if one already exists', () => expect(normalizeHumanName('mr. smith')).toBe('Mr. Smith'));
        test('Should handle multiple honorifics', () => expect(normalizeHumanName('sir prof smith')).toBe('Sir. Prof. Smith'));
    });

    // --| Section: Suffixes & Roman Numerals
    describe('Suffixes and Roman Numerals', () => {
        test('Should force standard suffixes to uppercase', () => {
            expect(normalizeHumanName('robert downey jr')).toBe('Robert Downey JR');
            expect(normalizeHumanName('tony stark phd')).toBe('Tony Stark PHD');
        });

        test('Should handle professional and legal suffixes', () => {
            expect(normalizeHumanName('jane doe esq')).toBe('Jane Doe ESQ');
            expect(normalizeHumanName('lincoln wayne cpa')).toBe('Lincoln Wayne CPA');
            expect(normalizeHumanName('sarah smith mba')).toBe('Sarah Smith MBA');
        });

        test('Should handle varied Roman numeral suffixes via Regex', () => {
            expect(normalizeHumanName('king henry viii')).toBe('King Henry VIII');
            expect(normalizeHumanName('louis v')).toBe('Louis V');
            expect(normalizeHumanName('thurston howell iii')).toBe('Thurston Howell III');
            expect(normalizeHumanName('louis xiv')).toBe('Louis XIV');
            expect(normalizeHumanName('pope john paul ii')).toBe('Pope John Paul II');
        });

        test('Should NOT uppercase words that are not valid Roman numerals', () => {
            // --| "did" and "mix" contain Roman characters but in invalid sequences
            expect(normalizeHumanName('john did')).toBe('John Did');
            expect(normalizeHumanName('dj mix')).toBe('Dj Mix');
        });
    });

    // --| Section: Name Particles (Linguistic Connectors)
    describe('Name Particles', () => {
        test('Should keep particles lowercase when in the middle of a name', () => {
            expect(normalizeHumanName('leonardo di caprio')).toBe('Leonardo di Caprio');
            expect(normalizeHumanName('ludwig van beethoven')).toBe('Ludwig van Beethoven');
        });

        test('Should handle Germanic and Dutch particles', () => {
            expect(normalizeHumanName('rembrandt van rijn')).toBe('Rembrandt van Rijn');
            expect(normalizeHumanName('vincent vander pol')).toBe('Vincent vander Pol');
        });

        test('Should handle Iberian and Italian particles', () => {
            expect(normalizeHumanName('vasco da gama')).toBe('Vasco da Gama');
            expect(normalizeHumanName('luca della robbia')).toBe('Luca della Robbia');
            expect(normalizeHumanName('jose y barra')).toBe('Jose y Barra');
        });

        test('Should handle Arabic particles in Latin script', () => {
            expect(normalizeHumanName('nour al ghandour')).toBe('Nour al Ghandour');
            expect(normalizeHumanName('omar bin khattab')).toBe('Omar bin Khattab');
        });

        test('Should capitalize particles if they are at the start (boundary)', () => expect(normalizeHumanName('van winkle')).toBe('Van Winkle'));
    });

    // --| Section: Arabic Script
    describe('Arabic Script Support', () => {
        test('Should preserve Arabic script and fix spacing', () => {
            // --| "Zaha Hadid" in Arabic
            expect(normalizeHumanName(' زها  حديد ')).toBe('زها حديد');
        });

        test('Should handle Arabic script without attempting to case', () => {
            // --| "Naghib Mahfouz"
            expect(normalizeHumanName('نجيب محفوظ')).toBe('نجيب محفوظ');
        });
    });

    // --| Section: CJK Scripts (Chinese, Japanese, Korean)
    describe('CJK Script Support', () => {
        test('Should remove spaces from Chinese names', () => {
            expect(normalizeHumanName('王 小明')).toBe('王小明');
        });

        test('Should remove spaces from Japanese names', () => {
            expect(normalizeHumanName('佐藤  健')).toBe('佐藤健');
        });

        test('Should handle Korean Hangul', () => {
            expect(normalizeHumanName('김  지수')).toBe('김지수');
        });
    });

    // --| Section: Complex Casing (Mc, Mac, O’)
    describe('Complex Prefix Casing', () => {
        test('Should correctly case Mc- names', () => {
            expect(normalizeHumanName('mcdonald')).toBe('McDonald');
            expect(normalizeHumanName('mccartney')).toBe('McCartney');
        });

        test('Should correctly case Mac- names longer than 3 characters', () => expect(normalizeHumanName('macdougal')).toBe('MacDougal'));

        test('Should not over-capitalize short Mac names or exclusions', () => {
            expect(normalizeHumanName('mac')).toBe('Mac');
            expect(normalizeHumanName('macy')).toBe('Macy');
        });

        test('Should convert standard apostrophes to smart apostrophes', () => {
            expect(normalizeHumanName("o'brian")).toBe('O’Brian');
            expect(normalizeHumanName("d'angelo")).toBe('D’Angelo');
        });
    });

    // --| Section: Hyphenated Names
    describe('Hyphenated Names', () => {
        test('Should capitalize both sides of a hyphen', () => expect(normalizeHumanName('smith-jones')).toBe('Smith-Jones'));
        test('should handle Mc/Mac logic inside hyphenated segments', () => expect(normalizeHumanName('jean-mcdonald')).toBe('Jean-McDonald'));
    });

    // --| Section: Regression Cases
    describe('Regression Cases', () => {
        test('Should not treat honorific-like names as titles when last or removed from the list', () => {
            expect(normalizeHumanName('dean smith')).toBe('Dean Smith');
            expect(normalizeHumanName('jane lord')).toBe('Jane Lord');
            expect(normalizeHumanName('dr')).toBe('Dr');
            expect(normalizeHumanName('don draper')).toBe('Don Draper');
            expect(normalizeHumanName('lady gaga')).toBe('Lady Gaga');
            expect(normalizeHumanName('sister mary')).toBe('Sister Mary');
        });

        test('Should not treat a leading Roman-numeral-like word as a numeral', () => {
            expect(normalizeHumanName('xi jinping')).toBe('Xi Jinping');
            expect(normalizeHumanName('vi nguyen')).toBe('Vi Nguyen');
            expect(normalizeHumanName('jinping xi')).toBe('Jinping Xi');
            expect(normalizeHumanName('king henry vi')).toBe('King Henry VI');
            expect(normalizeHumanName('pope pius xi')).toBe('Pope Pius XI');
        });

        test('Should not apply Mac prefix casing to excluded names', () => {
            expect(normalizeHumanName('machado')).toBe('Machado');
            expect(normalizeHumanName('maria macias')).toBe('Maria Macias');
            expect(normalizeHumanName('mackey')).toBe('Mackey');
        });

        test('Should treat "do" as a name or particle unless typed as uppercase DO suffix', () => {
            expect(normalizeHumanName('nguyen do')).toBe('Nguyen Do');
            expect(normalizeHumanName('maria do carmo')).toBe('Maria do Carmo');
            expect(normalizeHumanName('John Smith DO')).toBe('John Smith DO');
            expect(normalizeHumanName('NGUYEN DO')).toBe('Nguyen Do');
        });
    });

    // --| Section: Stress Tests and Edge Cases
    describe('Combined Stress Tests', () => {
        test('Should handle a nightmare combination', () => {
            const complex = "  dr. nour al-ghandour jr  ";
            expect(normalizeHumanName(complex)).toBe('Dr. Nour Al-Ghandour JR');
        });

        test('Should handle NFC normalization for international characters', () => {
            const input = 'REN\u0065\u0301'; // Decomposed é
            expect(normalizeHumanName(input)).toBe('René');
        });
    });

    // --| Section: Resilience
    describe('Resilience', () => {
        test('Should return an empty string for null or undefined', () => {
            expect(normalizeHumanName(null)).toBe('');
            expect(normalizeHumanName(undefined)).toBe('');
        });

        test('Should handle non-string inputs gracefully', () => {
            expect(normalizeHumanName(12345)).toBe('');
            expect(normalizeHumanName({})).toBe('');
            expect(normalizeHumanName([])).toBe('');
        });

        test('Should handle strings that are just spaces', () => {
            expect(normalizeHumanName('   ')).toBe('');
        });
    });
});
