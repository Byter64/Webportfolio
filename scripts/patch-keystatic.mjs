// Small fix in Keystatic's editor UI, applied to node_modules (after npm install and before the editor starts):
// the "Edit item" dialog of lists (gallery, text sections, links, …) only had "Done" and took every change at once.
// It gets a "Cancel" next to "Done", like every other dialog: Cancel puts the item back as it was when the dialog
// opened. Done, Escape and clicking outside keep the changes, as before.
// The patch is idempotent. With --clear-cache, Vite's pre-bundled copy of Keystatic is dropped when the patched file
// changed, so the editor picks the patch up (only done before the dev server starts).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const MARK = '/* portfolio: edit-item cancel */';
const dist = path.resolve('node_modules/@keystatic/core/dist');
const file = fs.existsSync(dist) && fs.readdirSync(dist).map(f => path.join(dist, f))
    .find(f => f.endsWith('.js') && fs.readFileSync(f, 'utf8').includes('function ArrayFieldInput('));
if (!file) {
    console.warn('[patch-keystatic] Keystatic list field not found, nothing patched');
    process.exit(0);
}
let src = fs.readFileSync(file, 'utf8');
if (!src.includes(MARK)) {
    const steps = [
        // remember the item when its edit dialog opens (and keep the latest list props for Cancel)
        [`    if (modalState.state !== "edit") {
      t13 = undefined;
      break bb0;
    }
`, `    if (modalState.state !== "edit") {
      t13 = undefined;
      break bb0;
    }
    __pfEdit(formId, props, modalState.index);
`],
        // Done (submit) keeps the changes
        [`    if ($[31] === Symbol.for("react.memo_cache_sentinel")) {
      t15 = () => {
        setModalState({`, `    if ($[31] === Symbol.for("react.memo_cache_sentinel")) {
      t15 = () => {
        __pfEditDone(formId);
        setModalState({`],
        // Cancel next to Done
        [`      t17 = /*#__PURE__*/jsx(ButtonGroup, {
        children: /*#__PURE__*/jsx(Button, {
          form: formId,
          prominence: "high",
          type: "submit",
          children: "Done"
        })
      });`, `      t17 = /*#__PURE__*/jsxs(ButtonGroup, {
        children: [/*#__PURE__*/jsx(Button, {
          onPress: () => {
            __pfEditCancel(formId);
            setModalState({
              state: "closed"
            });
          },
          children: "Cancel"
        }), /*#__PURE__*/jsx(Button, {
          form: formId,
          prominence: "high",
          type: "submit",
          children: "Done"
        })]
      });`],
    ];
    for (const [from, to] of steps) {
        const count = src.split(from).length - 1;
        if (count !== 1) {
            console.warn(`[patch-keystatic] this Keystatic version differs (${count} matches), "Cancel" was not added`);
            process.exit(0);
        }
        src = src.replace(from, to);
    }
    src += `
${MARK}
const __pfEdits = new Map();
function __pfEdit(id, props, index) {
  const open = __pfEdits.get(id);
  if (open && open.index === index) { open.props = props; return; }
  __pfEdits.set(id, { index, props, value: previewPropsToValue(props)[index] });
}
function __pfEditDone(id) { __pfEdits.delete(id); }
function __pfEditCancel(id) {
  const open = __pfEdits.get(id);
  __pfEdits.delete(id);
  if (!open) return;
  const p = open.props;
  p.onChange(p.elements.map((element, i) => i === open.index
    ? { key: element.key, value: valueToUpdater(open.value, p.schema.element) }
    : { key: element.key }));
}
`;
    fs.writeFileSync(file, src);
    console.log('[patch-keystatic] "Cancel" added to the "Edit item" dialog');
}
if (process.argv.includes('--clear-cache')) {
    const hash = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
    const stamp = path.resolve('node_modules/.vite/.portfolio-keystatic-patch');
    const before = fs.existsSync(stamp) ? fs.readFileSync(stamp, 'utf8') : '';
    if (before !== hash) {
        fs.rmSync(path.resolve('node_modules/.vite/deps'), { recursive: true, force: true });
        fs.mkdirSync(path.dirname(stamp), { recursive: true });
        fs.writeFileSync(stamp, hash);
    }
}
