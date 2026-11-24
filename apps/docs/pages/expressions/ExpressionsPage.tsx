import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Playground from './examples/Playground';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const VALUES = [
  ['12  3.5  0.25  1e6  2.5e-3', 'A number: a 64-bit floating point value; whole numbers are exact up to 2^53. The decimal separator is a point, and there is no group separator.'],
  ["'Ada'  \"Ada\"", "A text, in single or double quotes. The escapes are `\\\\`, `\\'`, `\\\"`, `\\n`, `\\t` and `\\u{1F600}`."],
  ['true  false', 'The two boolean values.'],
  ['null', 'No value. Every type may hold it.'],
  ['#2026-01-31#', 'A day: a date of the calendar, with no clock time and no time zone.'],
  ['#2026-01-31 09:30#', 'A moment, read on the clock of the time zone of the evaluation; seconds may follow (`#2026-01-31 09:30:15#`).'],
  ['#2026-01-31T09:30:00Z#', 'An exact moment: `Z` or an offset (`+03:00`) names the instant itself.'],
  ['[1, 2, 3]', 'A list. Its items may be of any type.'],
  ["{ name: 'Ada', total: 12 }", "An object of named fields. A key may also be a text: `{ 'full name': 'Ada' }`."],
];

const OPERATORS = [
  ['a ? b : c', 'The condition: only the side chosen is worked out. The test is a boolean; `null` picks the `else` side.'],
  ['a ?? b', '`a`, or `b` when `a` is `null`. The right side is worked out only then.'],
  ['or  ||', 'Or, short-circuit: the right side is worked out only when the left is `false`. `||` is read as `or`.'],
  ['and  &&', 'And, short-circuit: the right side is worked out only when the left is `true`. `&&` is read as `and`.'],
  ['=  !=', 'Equal and not equal, for any two values: lists and objects by their items and fields, and values of different types are not equal. `==` is a problem: compare with `=` alone.'],
  ['<  <=  >  >=  in  not in', 'Order: two numbers, two texts (by their characters, the same in every culture), or days and moments. `in` asks whether a value equals an item of a list.'],
  ['+  -', 'Add and subtract. When either side of `+` is a text, the other is written as text and the two are joined.'],
  ['*  /  %', 'Multiply, divide and remainder. A division by zero is a problem.'],
  ['-a  not a', 'A number with its sign turned, and a boolean turned. `!` is read as `not`.'],
  ['a.b  a?.b  a[0]  a?.[0]  f(x)', 'Fields, items and calls bind tightest.'],
];

const TYPES = [
  ['number  text  boolean  date  datetime', 'The plain types.'],
  ['any', 'A value whose type is known only while it runs, as the body of a service reply is. Checks on it wait until then.'],
  ['list<number>', 'A list and the type of its items.'],
  ['{ id: number, email: text? }', 'An object and its fields. `?` after a type: the value may be `null`.'],
  ['{ id: number, * }', 'An open object: it may have fields the type does not name.'],
];

const FN_TEXT = [
  ['len(text)', 'The number of characters of a text.', "`len('Merhaba')`"],
  ['upper(text)', 'A text in capital letters, as the culture of the evaluation writes them.', '`upper(item.city)`'],
  ['lower(text)', 'A text in small letters, as the culture of the evaluation writes them.', '`lower(item.email)`'],
  ['trim(text)', 'A text without the spaces at its start and end.', '`trim(item.name)`'],
  ['trimStart(text)', 'A text without the spaces at its start.', '`trimStart(item.code)`'],
  ['trimEnd(text)', 'A text without the spaces at its end.', '`trimEnd(item.code)`'],
  ['contains(text, part, ignoreCase?)', 'Whether a text has a part in it; with `true`, whatever the case of its letters.', "`contains(item.subject, 'urgent', true)`"],
  ['startsWith(text, part)', 'Whether a text starts with a part.', "`startsWith(item.code, 'TR')`"],
  ['endsWith(text, part)', 'Whether a text ends with a part.', "`endsWith(item.email, '.com')`"],
  ['indexOf(text, part)', 'Where a part first stands in a text, from 0; -1 when it is not in it.', "`indexOf(item.email, '@')`"],
  ['substring(text, start, length?)', 'A part of a text: from a place (0 is the first character), so many characters or to its end.', '`substring(item.code, 2, 4)`'],
  ['replace(text, find, with)', 'A text with every place of a part written as another.', "`replace(item.phone, ' ', '')`"],
  ['split(text, separator)', 'The parts of a text between its separators, as a list.', "`split(item.tags, ',')`"],
  ['join(list, separator)', 'The items of a list as one text, a separator between them.', "`join(map(rows, r => r.name), ', ')`"],
  ['padStart(text, length, fill?)', 'A text made as long as a length, a fill (a space when none is given) added before it.', "`padStart(text(item.no), 6, '0')`"],
  ['padEnd(text, length, fill?)', 'A text made as long as a length, a fill (a space when none is given) added after it.', "`padEnd(item.name, 20, '.')`"],
  ['repeat(text, count)', 'A text written so many times.', "`repeat('-', 10)`"],
  ['left(text, count)', 'The first characters of a text.', '`left(item.name, 1)`'],
  ['right(text, count)', 'The last characters of a text.', '`right(item.iban, 4)`'],
  ['text(value)', 'A value as text: null is empty, a day YYYY-MM-DD, a moment YYYY-MM-DD HH:MM:SS, a list or an object JSON.', "`'No ' + text(item.no)`"],
  ['format(value, pattern, culture?)', 'A number, day or moment written with a pattern, the separators and names from the culture.', "`format(item.total, '#,##0.00')`"],
];

const FN_NUMBER = [
  ['round(number, digits?)', 'A number rounded to so many decimal digits (none when not given), a half away from zero.', '`round(item.price * 1.2, 2)`'],
  ['floor(number)', 'The whole number at or below a number.', '`floor(item.hours)`'],
  ['ceil(number)', 'The whole number at or above a number.', '`ceil(count(rows) / 20)`'],
  ['abs(number)', 'A number without its sign.', '`abs(item.balance)`'],
  ['min(...values)', 'The smallest of the numbers given, null ones left out.', '`min(item.stock, 10)`'],
  ['max(...values)', 'The largest of the numbers given, null ones left out.', '`max(item.discount, 0)`'],
  ['clamp(number, low, high)', 'A number kept between a lowest and a highest.', '`clamp(item.score, 0, 100)`'],
  ['pow(number, power)', 'A number to a power.', '`pow(1.01, 12)`'],
  ['sqrt(number)', 'The square root of a number that is not below zero.', '`sqrt(item.area)`'],
  ['sign(number)', '-1, 0 or 1, as a number is below, at or above zero.', '`sign(item.balance)`'],
  ['number(value)', 'A value as a number: a text written with a point for its decimals, true 1, false 0; null for anything else.', '`number(item.amount) ?? 0`'],
];

const FN_LIST = [
  ['count(list)', 'The number of items of a list; 0 for null.', '`count(steps.orders.rows)`'],
  ['isEmpty(value)', 'Whether a list, a text or an object has nothing in it; true for null.', '`isEmpty(item.note)`'],
  ['first(list)', 'The first item of a list; null when it has none.', '`first(steps.orders.rows)?.email`'],
  ['last(list)', 'The last item of a list; null when it has none.', '`last(sortBy(rows, r => r.at))`'],
  ['at(list, index)', 'The item at a place of a list, from 0; a place below zero counts from its end; null past it.', '`at(rows, -1)`'],
  ['sum(list, select?)', 'The sum of the numbers of a list, or of what a short function picks of its items; null ones left out.', '`sum(rows, r => r.total)`'],
  ['avg(list, select?)', 'The average of the numbers of a list, or of what a short function picks; null when there is none.', '`avg(rows, r => r.total)`'],
  ['minOf(list, select?)', 'The smallest value of a list, or of what a short function picks: a number, a text, a day or a moment.', '`minOf(rows, r => r.orderedOn)`'],
  ['maxOf(list, select?)', 'The largest value of a list, or of what a short function picks: a number, a text, a day or a moment.', '`maxOf(rows, r => r.total)`'],
  ['filter(list, keep)', 'The items of a list a short function answers true for.', "`filter(rows, r => r.status = 'late')`"],
  ['map(list, make)', 'A list of what a short function makes of each item of a list.', '`map(rows, r => r.email)`'],
  ['find(list, match)', 'The first item of a list a short function answers true for; null when there is none.', '`find(rows, r => r.id = vars.id)`'],
  ['any(list, match?)', 'Whether a list has an item a short function answers true for, or any item at all.', '`any(rows, r => r.total > 1000)`'],
  ['all(list, match)', 'Whether a short function answers true for every item of a list; true for an empty one.', '`all(rows, r => r.paid)`'],
  ['sortBy(list, key, direction?)', "The items of a list sorted by what a short function picks of them, 'desc' from the largest; the order of equal ones kept.", "`sortBy(rows, r => r.total, 'desc')`"],
  ['distinct(list, key?)', 'The items of a list without the ones equal to one before them, or whose picked value is.', '`distinct(map(rows, r => r.city))`'],
  ['take(list, count)', 'The first items of a list.', "`take(sortBy(rows, r => r.total, 'desc'), 5)`"],
  ['skip(list, count)', 'The items of a list after the first ones.', '`skip(rows, 10)`'],
  ['groupBy(list, key)', 'The items of a list in groups of one picked value: a list of { key, items }, in the order the keys first come.', '`map(groupBy(rows, r => r.city), g => g.key + ": " + text(count(g.items)))`'],
  ['flatten(list)', 'The items of the lists in a list, as one list.', '`flatten(map(rows, r => r.lines))`'],
  ['concat(...lists)', 'The items of the lists given, one list after the other; null ones left out.', '`concat(steps.a.rows, steps.b.rows)`'],
  ['range(start, count)', 'A list of so many numbers, one after the other, from a start.', '`range(1, 12)`'],
];

const FN_OBJECT = [
  ['keys(object)', 'The names of the fields of an object.', '`keys(steps.http.body)`'],
  ['values(object)', 'The values of the fields of an object.', '`values(item.totals)`'],
  ['get(object, name)', 'The field of an object a text names; null when it has none.', '`get(item.prices, vars.currency)`'],
  ['has(object, name)', 'Whether an object has a field of a name.', "`has(steps.http.body, 'error')`"],
];

const FN_LOGIC = [
  ['if(condition, then, else)', 'One of two values, as a condition is true or not; only that one is worked out.', "`if(item.vip, 'Değerli müşterimiz', 'Sayın müşterimiz')`"],
  ['coalesce(...values)', 'The first of the values that is not null; those after it are not worked out.', '`coalesce(item.mobile, item.phone, "-")`'],
  ['bool(value)', "A value as true or false: a boolean, 'true' or 'false', 1 or 0; null for anything else.", '`bool(steps.http.body.active)`'],
  ['typeOf(value)', "The kind of a value: 'number', 'text', 'boolean', 'date', 'datetime', 'list', 'object' or 'null'.", "`typeOf(steps.http.body) = 'list'`"],
  ['parseJson(text)', 'The value a JSON text writes.', '`parseJson(steps.http.text).items`'],
  ['toJson(value)', 'A value written as JSON.', '`toJson({ id: item.id, total: item.total })`'],
  ['isNull(value)', 'Whether a value is null.', '`isNull(item.closedAt)`'],
];

const FN_DATE = [
  ['now()', 'The moment the evaluation was given as now.', "`formatDate(now(), 'HH:mm')`"],
  ['today()', 'The day of the current moment in the time zone of the evaluation.', '`diffDays(today(), item.dueOn)`'],
  ['date(value, month?, day?)', 'A day from a year, a month and a day, from a text, or from the day a moment falls on; null for a text that is not a day.', '`date(2026, 1, 31)`'],
  ['datetime(value)', 'A moment read from a text, or the start of a day in the time zone; null for a text that is not a moment.', "`datetime('2026-01-31 09:30')`"],
  ['year(value)', 'The year of a day or moment, read in the time zone.', '`year(today())`'],
  ['month(value)', 'The month of a day or moment, 1 to 12, read in the time zone.', '`month(item.dueOn)`'],
  ['day(value)', 'The day of the month of a day or moment, read in the time zone.', '`day(today())`'],
  ['hour(value)', 'The hour of a moment in the time zone; 0 for a day.', '`hour(now())`'],
  ['minute(value)', 'The minute of a moment in the time zone; 0 for a day.', '`minute(now())`'],
  ['weekday(value)', 'The day of the week of a day or moment: Monday 1 to Sunday 7.', '`weekday(today()) <= 5`'],
  ['addDays(value, days)', 'The day or moment that many calendar days later; a moment keeps its clock time in the time zone.', '`addDays(today(), 7)`'],
  ['addMonths(value, months)', 'The day or moment that many months later, the day of the month clamped to the last day there is.', '`addMonths(date(2026, 1, 31), 1)`'],
  ['addHours(value, hours)', 'The moment that many hours later; a day starts from its first moment in the time zone.', '`addHours(now(), 2)`'],
  ['addMinutes(value, minutes)', 'The moment that many minutes later; a day starts from its first moment in the time zone.', '`addMinutes(now(), 90)`'],
  ['diffDays(from, to)', 'The calendar days from the first to the second, each taken as its day in the time zone.', '`diffDays(item.orderedOn, today())`'],
  ['diffMinutes(from, to)', 'The whole minutes from the first to the second, cut toward zero.', '`diffMinutes(item.startedAt, now())`'],
  ['startOfMonth(value)', 'The first day of the month a day or moment falls in.', '`startOfMonth(today())`'],
  ['endOfMonth(value)', 'The last day of the month a day or moment falls in.', '`endOfMonth(today())`'],
  ['formatDate(value, pattern, culture?)', 'A day or moment written with a pattern of yyyy, MM, dd, HH, mm and the like, the names from the culture.', "`formatDate(addDays(today(), 1), 'dd MMMM yyyy', 'tr-TR')`"],
];

const WRITING = [
  ['unexpectedEnd', 'The expression ends too soon: {expected} is missing.'],
  ['unexpectedToken', '{found} was not expected here; {expected} was.'],
  ['unclosedText', 'The text is not closed: a {quote} is missing at its end.'],
  ['badEscape', '{escape} is not an escape of a text.'],
  ['badNumber', '{text} is not a number.'],
  ['badDate', '{text} is not a day or a moment: write #2026-01-31# or #2026-01-31 09:30#.'],
  ['useSingleEquals', 'Compare with = alone.'],
  ['lambdaOutsideCall', 'A short function is written only as an argument of a function.'],
  ['unclosedTemplate', 'The {{ is not closed with }}.'],
];

const CHECKING = [
  ['unknownName', '{name} is not known here.'],
  ['unknownField', '{type} has no field {name}.'],
  ['unknownFunction', 'There is no function {name}.'],
  ['argumentCount', '{name} takes {expected} arguments, not {count}.'],
  ['argumentType', 'The argument {param} of {name} is {expected}, not {found}.'],
  ['operandType', '{op} does not take {left} and {right}.'],
  ['notAList', '{found} is not a list.'],
  ['notAnObject', '{found} has no fields.'],
  ['mayBeNull', '{name} may be null: write ?. to give null then.'],
  ['resultType', 'The expression gives {found}; {expected} is wanted here.'],
];

const WORKING_OUT = [
  ['nullPath', '{name} is null: write ?. to give null then.'],
  ['divideByZero', 'A division by zero.'],
  ['typeMismatch', '{op} does not take {left} and {right}.'],
  ['badArgument', 'The argument {param} of {name} cannot be {value}.'],
  ['stepLimit', 'The expression took more than {limit} steps.'],
  ['listLimit', 'A list grew past {limit} items.'],
  ['textLimit', 'A text grew past {limit} characters.'],
  ['depthLimit', 'The expression went deeper than {limit} levels.'],
];

const LIMITS = [
  ['steps: 100000', 'Steps of work: every node worked out, every item `in` compares. Past it: `stepLimit`.'],
  ['listLength: 100000', 'The longest list a literal or a function may build. Past it: `listLimit`.'],
  ['textLength: 1000000', 'The longest text `+`, a template or a function may build. Past it: `textLimit`.'],
  ['depth: 64', 'How deep the working out may nest. Past it: `depthLimit`.'],
];

const NODES = [
  ['literal', '`value`; for a day or a moment also `type` (`date`, `datetime`), and `value` is its text.'],
  ['name', '`name`: a name of the schema, or a parameter of the short function it is in.'],
  ['member', '`object`, `name`, `optional` (`?.`).'],
  ['index', '`object`, `index`, `optional`.'],
  ['call', '`name`, `args`.'],
  ['lambda', '`params`, `body`.'],
  ['unary', '`op` (`-`, `not`), `operand`. `!` is written as `not`.'],
  ['binary', '`op`, `left`, `right`. `||` and `&&` are written as `or` and `and`, `not in` as `notIn`.'],
  ['conditional', '`test`, `then`, `else`.'],
  ['list', '`items`.'],
  ['object', '`entries`: `{ key, value }` pairs.'],
  ['template', '`parts`: texts and nodes, in order.'],
];

const MEMBERS = [
  ['parse(text)', '`{ tree, problems }`', 'Reads an expression. `tree` is `null` when the text does not read, with the problem that stopped it.'],
  ['parseTemplate(text)', '`{ tree, problems }`', 'Reads a template: plain text with `{{ … }}` expressions in it. The tree\'s root is a `template` node.'],
  ['check(tree, schema?, options?)', '`{ type, problems }`', 'The type of the value and the problems, errors and warnings, each where it is. It never throws.'],
  ['evaluate(tree, names?, options?)', '`unknown`', 'The value of the expression with the values of its names. A problem stops it with an `ExpressionError`.'],
  ['run(text, names?, options?)', '`unknown`', 'Reads and works out a text at once; a problem of the text or of the evaluation throws.'],
  ['render(text, names?, options?)', '`string`', 'Reads and works out a template: the text with its expressions written in.'],
  ['type(text)', '`Type`', 'A type read from its text (`list<{ id: number }>`); it throws on a text that is not one.'],
  ['typeText(type)', '`string`', 'A type as text, as `type` reads it.'],
  ['tokens(source, options?)', '`Token[]`', 'The pieces of the text, each with what it is, for an editor that colors them. It never throws.'],
  ['complete(source, at, schema?, options?)', '`CompletionResult | null`', 'The words that may be written at an offset: fields after a dot, names, functions and keywords; `null` where nothing is written.'],
  ['signatureAt(source, at, options?)', '`SignatureHelp | null`', 'The call the offset is in: its function and which argument, for an editor that shows its parameters.'],
  ['functions', '`readonly Function[]`', 'The 84 functions of the library, with their parameters, descriptions and examples. Checking and completion read the same list.'],
  ['problemText(code, params)', '`string`', 'The English text of a problem with its params written in.'],
  ['PROBLEM_TEXTS', '`Record<ProblemCode, string>`', 'The text of every problem code in English. A user interface gives its own texts by the code.'],
  ['DEFAULT_LIMITS', '`EvaluateLimits`', 'Steps `100000`, list `100000` items, text `1000000` characters, depth `64`.'],
  ['Day', 'class', 'The value of the `date` type: a day of the calendar with no clock time and no time zone.'],
  ['ExpressionError', 'class', 'The problem that stopped an evaluation: `code`, `at` and `params`, with the English text as `message`.'],
  ['nullable(type, may?)  joinTypes(a, b)', '`Type`', 'Type helpers: the same type that may be `null` or may not, and the type of a value that is one of two.'],
  ['Node  Tree  Type  Schema  Problem  Token  Function', 'types', 'The types, under the same namespace: `expression.Schema`, `expression.Problem`, `expression.Function` and the rest.'],
];

const OPTIONS = [
  ['now', 'The moment of the call', 'The moment `now()` gives, so an evaluation can be replayed.'],
  ['timeZone', "The runtime's", 'The time zone days and moments are read and written in (`Europe/Istanbul`).'],
  ['culture', 'None', 'The culture of texts (`tr-TR`): the cases of letters, the names of months and weekdays, the number separators. None gives texts that read the same everywhere.'],
  ['limits', '`DEFAULT_LIMITS`', 'How far an evaluation may go; any of the four may be set.'],
  ['functions', '`[]`', 'Functions of the application, besides those of the library: `check`, `evaluate`, `complete` and the editor all take them.'],
  ['expect', 'None', 'For `check`: the type the value is wanted as, as a condition is `boolean`. Another gives the `resultType` problem.'],
];

export default function ExpressionsPage() {
  return (
    <>
      <p class="lead">
        <Rich text="The data package carries a small expression language for the conditions, values and texts an application computes from data: the condition of a rule, the value a flow writes into a step, the body of a message. An expression changes nothing and reaches nothing by itself — it reads only the names it is given and their own fields, the moment and the time zone come from the evaluation, and limits stop runaway work — so the same expression with the same values always gives the same result, in the browser and on a server. It is checked against a schema as it is written, and it travels as text with a plain JSON tree." />
      </p>

      <Section anchor="import" title="Import">
        <p>
          <Rich text="Everything is in the `expression` namespace of the data package, so a page and a server use the same language without the kit. `run` reads and works out an expression at once, `render` a template; `parse`, `check` and `evaluate` split the same work into steps whose results can be kept." />
        </p>
        <Code
          code={`
import { expression } from '@motifx-community/data';

const rows = [{ total: 100 }, { total: 250 }];
expression.run('sum(rows, r => r.total) * 1.2', { rows });   // 420
expression.render('{{ count(rows) }} rows', { rows });       // '2 rows'
`}
        />
      </Section>

      <Section anchor="values" title="Values">
        <p>
          <Rich text="A value is a number, a text, a boolean, a day, a moment, a list, an object or `null`. Nothing converts by itself; the one exception is `+`, which writes the other side as text when one side is one. Spaces, tabs and line ends separate the pieces and mean nothing more; there are no comments." />
        </p>
        <ApiTable head={['Written', 'Meaning']} rows={VALUES} />
      </Section>

      <Section anchor="names" title="Names and fields">
        <p>
          <Rich text="A name starts with a letter or `_` and goes on with letters, digits and `_`; the letters of every language count. `and`, `or`, `not`, `in`, `true`, `false` and `null` are words of the language, so they cannot stand alone as names — but a keyword may follow a dot: `item.in` is a field like any other. A name the schema does not give is the `unknownName` problem." />
        </p>
        <p>
          <Rich text="`a.b` reads a field, `a[0]` an item of a list, `a['full name']` a field named by a text — the way to a name with spaces in it. Only an object's own fields are read; a field it does not have gives `null` when its type is open or `any` (on a closed type, the check reports `unknownField`), and a place past the end of a list gives `null`." />
        </p>
        <p>
          <Rich text="When `a` is `null`, `a.b` stops with the `nullPath` problem, so a missing value shows early. Write `a?.b` or `a?.[0]` to give `null` instead, and `??` to put a value in its place." />
        </p>
        <Code
          code={`
item.customer.name
rows[0].total
vars['full name']
item.email ?? 'no address'
item.contact?.email
`}
        />
      </Section>

      <Section anchor="operators" title="Operators">
        <p>
          <Rich text="From the loosest to the tightest; parentheses group as usual." />
        </p>
        <ApiTable head={['Operators', 'Meaning']} rows={OPERATORS} />
        <p>
          <Rich text="`null` flows through quietly where that reads naturally: arithmetic and `<`, `<=`, `>`, `>=` with `null` give `null`, the condition, `and` and `or` count it as `false`, and `+` with a text writes it as nothing. Only `=` and `!=` answer about it: `item.email = null` is `true` when the field is empty. A path on `null` is the exception that stops (see above)." />
        </p>
        <p>
          <Rich text="A short function is an argument of a function and nothing else: `filter(rows, r => r.total > 100)`, `avg(rows, r => r.total)`, `(a, b) => …` with more parameters. It is the whole of its argument; written anywhere else it is the `lambdaOutsideCall` problem." />
        </p>
      </Section>

      <Section anchor="templates" title="Templates">
        <p>
          <Rich text="A template is plain text with `{{ … }}` expressions in it, for subjects, messages and labels. `parseTemplate` reads it and `render` writes it out: each expression is worked out and written as text — `null` writes nothing, a day `YYYY-MM-DD`, a moment `YYYY-MM-DD HH:MM:SS` on the clock of the time zone, a list or an object as JSON. `\{{` writes a literal `{{`." />
        </p>
        <Code
          code={`
Dear {{ item.name }}, {{ count(item.orders) }} of your orders are open.
Total: {{ format(sum(item.orders, o => o.total), '#,##0.00') }},
due {{ formatDate(addDays(today(), 3), 'dd MMMM yyyy') }}.
`}
        />
      </Section>

      <Section anchor="types" title="Types and schemas">
        <p>
          <Rich text="A schema names what the expression may read and the type of each name, as a `Type` value or as text:" />
        </p>
        <ApiTable head={['Type text', 'Meaning']} rows={TYPES} />
        <p>
          <Rich text="`check` gives the type of the value and the problems, each with its place; it never throws. Reading a value that may be `null` without `?.` is the `mayBeNull` warning, and `expect` names the type the value is wanted as — a condition is `boolean` — anything else is the `resultType` problem." />
        </p>
        <Code
          code={`
const { tree } = expression.parse("count(filter(rows, r => r.status = 'late')) > 0");
const { type, problems } = expression.check(
  tree!,
  { rows: 'list<{ status: text, total: number }>' },
  { expect: 'boolean' },
);
expression.typeText(type);   // 'boolean'
`}
        />
      </Section>

      <Section anchor="functions" title="Functions">
        <p>
          <Rich text="The library has 84 functions, called by name: `round(item.total, 2)`. A parameter marked `?` may be left out, and `…` takes as many arguments as are given. `if` and `coalesce` are lazy: they work out only the arguments they need, so the side not chosen never runs." />
        </p>
        <h3>
          <Rich text="Text" />
        </h3>
        <ApiTable head={['Function', 'Description', 'Example']} rows={FN_TEXT} />
        <h3>
          <Rich text="Number" />
        </h3>
        <ApiTable head={['Function', 'Description', 'Example']} rows={FN_NUMBER} />
        <h3>
          <Rich text="List" />
        </h3>
        <ApiTable head={['Function', 'Description', 'Example']} rows={FN_LIST} />
        <h3>
          <Rich text="Object" />
        </h3>
        <ApiTable head={['Function', 'Description', 'Example']} rows={FN_OBJECT} />
        <h3>
          <Rich text="Logic" />
        </h3>
        <ApiTable head={['Function', 'Description', 'Example']} rows={FN_LOGIC} />
        <h3>
          <Rich text="Days and moments" />
        </h3>
        <ApiTable head={['Function', 'Description', 'Example']} rows={FN_DATE} />
        <h3>
          <Rich text="Your own functions" />
        </h3>
        <p>
          <Rich text="An application gives its own functions with the `functions` option — the library itself never changes — and they are offered, checked and described exactly as the library's are. A function is its name, its category, its parameters, its result type from its argument types, and `run`, which receives the argument values: a short function arrives as a function of its parameters' values, and every argument of a `lazy` function as a function that works it out. The context carries `now`, `timeZone` and `culture`, and `step`, `checkList`, `checkText` and `fail` to keep the limits and report a bad argument." />
        </p>
        <Code
          code={`
const discount: expression.Function = {
  name: 'discount',
  category: 'number',
  params: [{ name: 'total', kinds: ['number'] }],
  returns: () => ({ name: 'number' }),
  run: ([total], ctx) => {
    ctx.step();
    return (total as number) * 0.9;
  },
  description: 'A total with ten percent off.',
  example: 'discount(item.total)',
};

expression.run('discount(100)', {}, { functions: [discount] });   // 90
`}
        />
      </Section>

      <Section anchor="dates" title="Days, moments and cultures">
        <p>
          <Rich text="A day (`date`) is a date of the calendar with no clock time and no time zone: the value of `#2026-01-31#`, `today()` and `date(…)`. It is carried by the `Day` class (`year`, `month`, `day`, `serial`, `weekday`, `addDays`) and written as `YYYY-MM-DD`, in JSON too. A moment (`datetime`) is an exact instant. `now()` gives the moment the evaluation was given as now — pass `now` to replay an evaluation — and `today()` its day in the time zone." />
        </p>
        <p>
          <Rich text="The `timeZone` option is the clock everything is read and written on: a moment literal without a zone, the text a moment is written as, `year` through `weekday`, and the start of a day. A day compared with a moment counts as that day's start in the time zone. A text that reads as a day or a moment compares and equals one, so `item.dueOn = '2026-03-01'` also works when the data carries days as texts." />
        </p>
        <p>
          <Rich text="`formatDate` writes a day or a moment with a pattern of `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dddd`, `ddd`, `dd`, `d`, `HH`, `H`, `mm` and `ss`; text in single quotes stays as it is. `format` writes a number with `0`, `#`, `.`, `,` and `%` (`'#,##0.00'`), and days and moments with the date patterns. The names of months and weekdays and the number separators come from the `culture` argument or option; with none, every culture reads the same text." />
        </p>
      </Section>

      <Section anchor="problems" title="Problems and limits">
        <p>
          <Rich text="Every problem has a code, a place (`at: [start, end]` in the text) and its params. `check` returns problems as values — `mayBeNull` is a warning, every other one an error — while reading and working out stop at the first problem: `parse` returns it, and `evaluate`, `run` and `render` throw an `ExpressionError` with `code`, `at` and `params`. `PROBLEM_TEXTS` holds the English text of every code; an interface gives its own texts by the code." />
        </p>
        <h3>
          <Rich text="Writing" />
        </h3>
        <ApiTable head={['Code', 'English text']} rows={WRITING} />
        <h3>
          <Rich text="Checking" />
        </h3>
        <ApiTable head={['Code', 'English text']} rows={CHECKING} />
        <h3>
          <Rich text="Working out" />
        </h3>
        <ApiTable head={['Code', 'English text']} rows={WORKING_OUT} />
        <h3>
          <Rich text="Limits" />
        </h3>
        <p>
          <Rich text="The limits keep an expression from running away; `limits` raises or lowers any of them, and `DEFAULT_LIMITS` holds the defaults." />
        </p>
        <ApiTable head={['Limit', 'Description']} rows={LIMITS} />
      </Section>

      <Section anchor="tree" title="The tree">
        <p>
          <Rich text="An expression is kept and sent as its text with its tree: plain JSON, `version: 1`, and a `root` of nodes. Every node carries `at: [start, end]`, where it stands in the text, which is how problems point at their place. A reader — a server, say — takes the tree without reading the text again." />
        </p>
        <Code
          code={`
{ "version": 1, "source": "count(steps.orders.rows) > 0", "root": {
  "kind": "binary", "op": ">", "at": [0, 28],
  "left": { "kind": "call", "name": "count", "at": [0, 24], "args": [
    { "kind": "member", "name": "rows", "at": [6, 23], "optional": false, "object":
      { "kind": "member", "name": "orders", "at": [6, 18], "optional": false, "object":
        { "kind": "name", "name": "steps", "at": [6, 11] } } }
  ] },
  "right": { "kind": "literal", "value": 0, "at": [27, 28] }
} }
`}
        />
        <ApiTable head={['Kind', 'Fields']} rows={NODES} />
      </Section>

      <Section anchor="playground" title="Try it">
        <p>
          <Rich text="`ExpressionEditor` edits the language with the list of words, the signatures, the colors and the problems, all read from the same schema; [its own page](/expressioneditor) shows the rest. Here, the value below the editor is `expression.run` with the same names, and a problem shows as the message of its `ExpressionError`." />
        </p>
        <Example files={code('Playground.tsx')} stack>
          <Playground />
        </Example>
      </Section>

      <Section anchor="api" title="API reference">
        <ApiTable head={['Member', 'Returns', 'Description']} rows={MEMBERS} />
        <h3>
          <Rich text="Options" />
        </h3>
        <ApiTable head={['Option', 'Default', 'Description']} rows={OPTIONS} />
      </Section>
    </>
  );
}
