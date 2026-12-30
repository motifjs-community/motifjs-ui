// Rewrites the selectors of the shipped CSS so that the browser can index them. A browser files a rule under a class,
// attribute, tag or id of the selector's last compound and tries it only on elements that have it. It does not look
// into a list: a rule that ends in `:where(.a, .b)` or `:is(.a, .b)` is tried on every element of the page, each time
// its style is computed (a modal that opens computes it for most of the page). Written out, `:where(.a), :where(.b)`
// means the same and is indexed. A list whose choices differ in specificity stays as written: written out, they would
// no longer weigh the same.
import postcss from 'postcss';
import parser from 'postcss-selector-parser';

const isList = (node) => node.type === 'pseudo' && /^:(is|where)$/.test(node.value);

/** The nodes of a selector's last compound. */
function lastCompound(selector) {
  return selector.nodes.slice(selector.nodes.findLastIndex((n) => n.type === 'combinator') + 1);
}

/** Whether a browser can file a selector under something its last compound names. */
function indexed(selector) {
  return lastCompound(selector).some(
    (n) => ['class', 'attribute', 'tag', 'id'].includes(n.type) || n.value === ':root' || (isList(n) && n.nodes.length === 1 && indexed(n.nodes[0])),
  );
}

/** The first list with more than one choice in a selector's last compound. */
function choices(selector) {
  for (const n of lastCompound(selector)) {
    if (!isList(n)) continue;
    const found = n.nodes.length > 1 ? n : choices(n.nodes[0]);
    if (found) return found;
  }
  return null;
}

const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** A selector's specificity: ids, classes, tags. */
function specificity(selector) {
  const sum = [0, 0, 0];
  for (const n of selector.nodes) {
    let own = [0, 0, 0];
    if (n.type === 'id') own = [1, 0, 0];
    else if (n.type === 'class' || n.type === 'attribute') own = [0, 1, 0];
    else if (n.type === 'tag' || (n.type === 'pseudo' && n.value.startsWith('::'))) own = [0, 0, 1];
    else if (n.type === 'pseudo' && /^:(is|not|has)$/.test(n.value)) own = n.nodes.map(specificity).sort(compare).at(-1);
    else if (n.type === 'pseudo' && n.value !== ':where') own = [0, 1, 0];
    own.forEach((value, i) => (sum[i] += value));
  }
  return sum;
}

const parse = (text) => parser().astSync(text).nodes[0];

/** Whether the browser tries a selector only on elements that have something its last compound names. */
export const isIndexed = (text) => indexed(parse(text));

/** A selector written out, one for each choice, until each is indexed or has no list left. */
function writeOut(text) {
  const list = isIndexed(text) ? null : choices(parse(text));
  if (!list) return [text];
  return list.nodes.flatMap((choice) => {
    const copy = parse(text);
    const at = choices(copy);
    at.removeAll();
    at.append(parse(String(choice).trim()));
    // `:is(.a *)` that is the whole selector is `.a *`: without the wrapper the browser skips it by its ancestor.
    const only = copy.nodes.length === 1 && copy.nodes[0] === at && at.value === ':is';
    return writeOut(String(only ? at.nodes[0] : copy).trim());
  });
}

/** One selector as the selectors to ship for it: itself when it is indexed or cannot be written out unchanged. */
export function indexSelector(text) {
  const out = writeOut(text);
  const weight = String(specificity(parse(text)));
  return out.every((one) => String(specificity(parse(one))) === weight) ? out : [text];
}

function indexRules(root) {
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
    const was = rule.selectors;
    const now = was.flatMap(indexSelector);
    if (now.length !== was.length) rule.selector = now.join(', ');
  });
}

/** A stylesheet with its selectors written so that the browser can index them. */
export function indexSelectors(css) {
  const root = postcss.parse(css);
  indexRules(root);
  return root.toString();
}

/** The same for a build that takes the CSS from the source (the docs): its pages are as fast as an app's. */
export const indexSelectorsPlugin = { postcssPlugin: 'index-selectors', OnceExit: indexRules };
