// A Bicameral list field of the wrong type is refused. Read as an empty list it
// would say "no prior decisions" or "no drift", and nobody would know.
import { strict as assert } from 'assert';
import { parseDriftStatuses, parseFeatureBriefs, parsePreflightResult, type ToolCallResult } from '../../../integrations/bicameral/parsers';

const both = (body: unknown): ToolCallResult[] => [
  { structuredContent: body },
  { content: [{ type: 'text', text: JSON.stringify(body) }] },
];

suite('Bicameral parsers refuse malformed list fields', () => {
  const cases: Array<[string, (r: ToolCallResult) => unknown]> = [
    ['prior_decisions', parsePreflightResult], ['drifted', parsePreflightResult], ['open_questions', parsePreflightResult],
    ['drift', parseDriftStatuses], ['features', parseFeatureBriefs],
  ];
  for (const [field, parse] of cases) {
    test(`${field}: an object, a string or a number is refused by name`, () => {
      for (const value of [{ 0: { status: 'drifted' } }, 'none', 0]) {
        for (const result of both({ [field]: value })) assert.throws(() => parse(result), new RegExp(`${field} is not a list`));
      }
    });
  }

  test('a missing or null field is still an empty list, and real entries are kept', () => {
    for (const result of both({ prior_decisions: null, drifted: [{ status: 'drifted' }, 7] })) {
      assert.deepEqual(parsePreflightResult(result), { priorDecisions: [], drifted: [{ status: 'drifted' }], openQuestions: [] });
    }
  });
});
