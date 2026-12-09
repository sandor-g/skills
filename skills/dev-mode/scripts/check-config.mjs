#!/usr/bin/env node
/**
 * Checks a Dev mode setup without a browser: the design system catalog
 * (`design-system.json`, `dev-mode-catalog/1`), the config (`dev-mode.json`)
 * against it — component keys, configuration values, parts, implementation
 * claims, tokens, controls — and the handoff and candidate table the config
 * points at. With --source, also checks that the classes, components, and
 * tokens the config names appear in the code.
 *
 *   node check-config.mjs public/dev-mode.json --source src
 *   node check-config.mjs public/dev-mode.json --catalog design-system.json --handoff handoff.json
 *
 * The catalog is the config's `designSystem`, else `design-system.json` beside
 * the config, unless --catalog names one. Without a catalog only the config is
 * checked, and every `system` key is reported as unknown.
 *
 * Errors make Dev mode ignore or misread an entry; warnings are claims to
 * confirm. Exits 1 when there are errors.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let configPath = null;
const sourceDirs = [];
const options = {};
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === '--catalog' || arg === '--handoff') options[arg] = args[++index] ?? null;
  else if (arg === '--source') {
    while (args[index + 1] && !args[index + 1].startsWith('--')) sourceDirs.push(args[++index]);
  } else if (!arg.startsWith('--') && !configPath) configPath = arg;
}
const option = (name) => options[name] ?? null;
if (!configPath) {
  console.error('Usage: node check-config.mjs <dev-mode.json> [--catalog <design-system.json>] [--handoff <handoff.json>] [--source <dir or file> …]');
  process.exit(2);
}

const errors = [];
const warnings = [];
const error = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (cause) {
    error(label, `is not readable JSON: ${cause.message}`);
    return null;
  }
}

const config = readJson(configPath, configPath);
if (!isRecord(config)) {
  for (const line of errors) console.log(`error   ${line}`);
  process.exit(1);
}
const here = path.dirname(configPath);

/** A setting given as a path beside the config, a URL (not checked), or the object itself. */
function readSetting(value, fallback, override) {
  if (override) return fs.existsSync(override) ? { data: readJson(override, override), where: override } : (error(override, 'does not exist'), null);
  if (isRecord(value)) return { data: value, where: 'inline' };
  const declared = typeof value === 'string' ? value : fallback;
  if (!declared) return null;
  if (/^[a-z]+:\/\//i.test(declared)) {
    warn(declared, 'is a URL; only files beside the config are checked');
    return null;
  }
  const file = path.resolve(here, declared);
  if (!fs.existsSync(file)) {
    if (typeof value === 'string') error(declared, `does not exist beside ${configPath}`);
    return null;
  }
  return { data: readJson(file, declared), where: path.relative(process.cwd(), file) || file };
}

/* --- Source text, for confirming that the config names what the code uses -- */

const SOURCE_FILES = /\.(jsx?|tsx?|mjs|cjs|vue|svelte|html?|css|scss|sass|less)$/;
function sourceText() {
  const chunks = [];
  const visit = (target) => {
    if (!fs.existsSync(target)) {
      warn('--source', `${target} does not exist`);
      return;
    }
    if (fs.statSync(target).isFile()) {
      chunks.push(fs.readFileSync(target, 'utf8'));
      return;
    }
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (SOURCE_FILES.test(entry.name) && fs.statSync(full).size < 2_000_000) chunks.push(fs.readFileSync(full, 'utf8'));
    }
  };
  sourceDirs.forEach(visit);
  return chunks.join('\n');
}
const source = sourceDirs.length ? sourceText() : null;
function checkSelector(where, selector) {
  if (!source) return;
  for (const [, className] of selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) {
    if (!source.includes(className)) warn(where, `class "${className}" does not appear in ${sourceDirs.join(', ')}`);
  }
}

/* --- The catalog ------------------------------------------------------------ */

const PARITIES = ['exact', 'close', 'composition', 'gap'];
const VERIFICATIONS = ['candidate', 'source-observed', 'api-verified'];
const PART_KINDS = ['container', 'text', 'slot', 'glyph', 'instance', 'other'];

/** A list of records (or names), or a record keyed by name. */
function named(value) {
  if (Array.isArray(value)) return value.map((entry) => (typeof entry === 'string' ? { name: entry } : entry)).filter((entry) => isRecord(entry) && typeof entry.name === 'string');
  if (isRecord(value)) return Object.entries(value).map(([name, entry]) => (isRecord(entry) ? { ...entry, name } : { name, selector: typeof entry === 'string' ? entry : undefined }));
  return [];
}

function componentEntries(value) {
  if (Array.isArray(value)) return value.filter(isRecord).map((entry) => [entry.key ?? entry.name, entry]).filter(([key]) => typeof key === 'string');
  return isRecord(value) ? Object.entries(value).filter(([, entry]) => isRecord(entry)) : [];
}

const catalogSetting = readSetting(config.designSystem, 'design-system.json', option('--catalog'));
const catalog = catalogSetting?.data ?? null;
const components = new Map();
const tokenNames = new Set();
let implementationName = null;
const implementationNames = new Set();

function checkClaim(where, claim, inherited = false) {
  if (!isRecord(claim)) {
    error(where, 'is an object');
    return;
  }
  if (claim.parity !== undefined && !PARITIES.includes(claim.parity)) error(where, `parity is ${PARITIES.join(', ')}`);
  if (claim.verification !== undefined && !VERIFICATIONS.includes(claim.verification)) error(where, `verification is ${VERIFICATIONS.join(', ')}`);
  if (claim.components !== undefined && !(Array.isArray(claim.components) && claim.components.every((name) => typeof name === 'string'))) error(where, 'components is a list of names');
  if (!inherited && claim.verification && claim.verification !== 'candidate' && !claim.source) warn(where, `${claim.verification} without a source to check it against`);
  if (!inherited && claim.parity === 'close' && !(Array.isArray(claim.differences) && claim.differences.length)) warn(where, 'a close match lists its differences');
  if (claim.parity === 'gap' && Array.isArray(claim.components) && claim.components.length) warn(where, 'a gap names no components');
}

if (!catalog) {
  if (!catalogSetting) warnings.push('catalog: no design-system.json beside the config and none given; Dev mode runs without a system mapping');
} else if (!isRecord(catalog)) {
  error(`catalog (${catalogSetting.where})`, 'is an object');
} else {
  const where = `catalog (${catalogSetting.where})`;
  if (catalog.schema !== 'dev-mode-catalog/1') warn(where, 'schema is "dev-mode-catalog/1"');
  if (typeof catalog.name !== 'string' || !catalog.name.trim()) error(where, 'needs a name; the panel labels every component with it');
  const entries = componentEntries(catalog.components);
  if (!entries.length) error(where, 'has no components');
  const roots = new Map();
  for (const [key, entry] of entries) {
    const at = `${where} components.${key}`;
    if (components.has(key)) error(at, 'another component has the same key');
    const configurations = named(entry.configurations ?? entry.props);
    const parts = named(entry.parts ?? entry.anatomy);
    const root = typeof entry.rootClass === 'string' ? entry.rootClass : null;
    if (root && roots.has(root)) error(at, `rootClass "${root}" is also ${roots.get(root)}'s`);
    if (root) roots.set(root, key);
    if (!root && !entry.selector && !catalog.classPrefix) warn(at, 'has no rootClass, selector, or catalog classPrefix: only the component map can point at it');
    if (entry.selector) {
      try {
        // Not a browser, so only obvious mistakes are caught.
        if (/^\s*$|[{}]/.test(entry.selector)) throw new Error('not a selector');
      } catch {
        error(at, `selector "${entry.selector}" is not a CSS selector`);
      }
    }
    for (const configuration of configurations) {
      const options = Array.isArray(configuration.options ?? configuration.enum) ? (configuration.options ?? configuration.enum) : [];
      const fallback = configuration.default;
      if (fallback !== undefined && fallback !== null && options.length && !options.map(String).includes(String(fallback))) error(`${at} configurations.${configuration.name}`, `default "${fallback}" is not one of its options`);
      if (configuration.type === 'boolean' && options.length) warn(`${at} configurations.${configuration.name}`, 'a boolean has no options');
    }
    for (const part of parts) {
      if (part.kind !== undefined && !PART_KINDS.includes(part.kind)) error(`${at} parts.${part.name}`, `kind is ${PART_KINDS.join(', ')}`);
    }
    if (entry.implementation !== undefined) {
      checkClaim(`${at} implementation`, entry.implementation);
      for (const name of entry.implementation.components ?? []) implementationNames.add(name);
      for (const [name, values] of Object.entries(entry.implementation.variants ?? {})) {
        const configuration = configurations.find((candidate) => candidate.name === name);
        if (!configuration) error(`${at} implementation.variants.${name}`, `${key} has no configuration "${name}"`);
        for (const [value, variant] of Object.entries(values ?? {})) {
          checkClaim(`${at} implementation.variants.${name}.${value}`, variant, true);
          for (const variantName of variant?.components ?? []) implementationNames.add(variantName);
        }
      }
    }
    components.set(key, {
      key,
      configurations: configurations.map((configuration) => ({
        name: configuration.name,
        type: configuration.type ?? ((configuration.options ?? configuration.enum)?.length ? 'enum' : typeof configuration.default === 'boolean' ? 'boolean' : 'string'),
        options: ((configuration.options ?? configuration.enum) ?? []).map(String),
      })),
      parts: parts.map((part) => part.name),
    });
  }
  const tokens = isRecord(catalog.tokens) ? catalog.tokens : {};
  const values = Array.isArray(tokens.values) ? tokens.values : named(tokens.values);
  for (const [index, token] of values.entries()) {
    const at = `${where} tokens.values[${index}]`;
    if (!isRecord(token) || typeof token.name !== 'string' || !token.name.startsWith('--')) {
      error(at, 'needs a name that is a custom property, starting with --');
      continue;
    }
    if (tokenNames.has(token.name)) warn(at, `${token.name} is listed twice`);
    tokenNames.add(token.name);
    if (token.value === undefined) warn(at, `${token.name} has no value; pages without the system's stylesheets cannot match it`);
    if (token.role !== undefined && !['color', 'spacing', 'radius', 'typography', 'shadow', 'other'].includes(token.role)) warn(at, `role "${token.role}" is not color, spacing, radius, typography, shadow, or other`);
  }
  for (const [kind, prefix] of Object.entries(isRecord(tokens.prefixes) ? tokens.prefixes : {})) {
    const list = Array.isArray(prefix) ? prefix : [prefix];
    if (!list.every((entry) => typeof entry === 'string' && entry.startsWith('--'))) error(`${where} tokens.prefixes.${kind}`, 'prefixes are custom property names, starting with --');
  }
  if (isRecord(catalog.implementation)) {
    implementationName = typeof catalog.implementation.name === 'string' ? catalog.implementation.name : null;
    if (!implementationName) error(`${where} implementation`, 'needs a name; the panel labels its builds and coverage with it');
    if (!catalog.implementation.package) warn(`${where} implementation`, 'no package; code snippets import from the implementation name');
    if (!catalog.implementation.revision) warn(`${where} implementation`, 'no revision; parity claims are not tied to a version of the library');
    for (const [element, key] of Object.entries(catalog.implementation.elements ?? {})) {
      if (!components.has(key)) error(`${where} implementation.elements.${element}`, `"${key}" is not a component key`);
    }
  } else if (entries.some(([, entry]) => entry.implementation)) {
    warn(where, 'components have implementation builds, but there is no top-level implementation naming the library; Dev mode ignores them');
  }
}

/* --- The config --------------------------------------------------------------- */

function checkValue(where, configuration, value) {
  if (value === null) return;
  if (typeof value !== 'string') {
    error(where, `values must be strings (got ${JSON.stringify(value)})`);
    return;
  }
  if (configuration.type === 'boolean' && value !== 'true' && value !== 'false') {
    error(where, `"${value}" is not true or false`);
  } else if (configuration.options.length && !configuration.options.includes(value)) {
    error(where, `"${value}" is not an option of ${configuration.name} (${configuration.options.join(', ')})`);
  }
}

const SOURCE_KINDS = ['value', 'prop', 'attr', 'classes', 'text'];

function checkProps(where, entry, spec) {
  for (const [name, propSource] of Object.entries(entry.props ?? {})) {
    const at = `${where} props.${name}`;
    const configuration = spec?.configurations.find((candidate) => candidate.name === name);
    if (spec && !configuration) {
      error(at, `${spec.key} has no configuration "${name}" (${spec.configurations.map((candidate) => candidate.name).join(', ') || 'none'})`);
      continue;
    }
    const kinds = isRecord(propSource) ? SOURCE_KINDS.filter((kind) => kind in propSource) : [];
    if (kinds.length !== 1) {
      error(at, `needs exactly one of ${SOURCE_KINDS.join(', ')}`);
      continue;
    }
    if (kinds[0] === 'prop' && !entry.match?.component) warn(at, 'reads a React prop, but the entry has no match.component to read it from');
    if (!configuration) continue;
    if (kinds[0] === 'value') checkValue(at, configuration, propSource.value);
    if ('default' in propSource) checkValue(`${at} default`, configuration, propSource.default);
    for (const [local, value] of Object.entries(propSource.values ?? {})) checkValue(`${at} values.${local}`, configuration, value);
    for (const [className, value] of Object.entries(kinds[0] === 'classes' ? propSource.classes : {})) {
      checkValue(`${at} classes.${className}`, configuration, value);
      if (source && !source.includes(className)) warn(at, `class "${className}" does not appear in ${sourceDirs.join(', ')}`);
    }
    if (propSource.in) checkSelector(`${at} in`, propSource.in);
  }
}

const names = new Set();
(Array.isArray(config.components) ? config.components : []).forEach((entry, index) => {
  const where = `components[${index}]${isRecord(entry) && entry.name ? ` ${entry.name}` : ''}`;
  if (!isRecord(entry) || typeof entry.name !== 'string' || !isRecord(entry.match)) {
    error(where, 'needs a name and a match; Dev mode drops it');
    return;
  }
  if (names.has(entry.name)) warn(where, 'another entry has the same name');
  names.add(entry.name);
  const { selector, component } = entry.match;
  if (!selector && !component) error(where, 'match needs a selector, a component, or both');
  if (selector) checkSelector(`${where} match.selector`, selector);
  if (component && source && !source.includes(component)) warn(where, `component "${component}" does not appear in ${sourceDirs.join(', ')}`);

  let spec = null;
  if (entry.system === null) {
    if (!entry.notes) warn(where, 'system is null; say why in notes');
  } else if (entry.system === undefined) {
    error(where, 'needs system: a catalog key, or null when nothing fits');
  } else if (typeof entry.system !== 'string' || !components.has(entry.system)) {
    error(where, `system "${entry.system}" is not a catalog key${components.size ? ` (${[...components.keys()].join(', ')})` : ''}`);
  } else {
    spec = components.get(entry.system);
  }
  if (entry.confidence !== undefined && !['exact', 'close', 'partial'].includes(entry.confidence)) error(where, 'confidence is exact, close, or partial');
  if (entry.confidence === undefined && entry.system) warn(where, 'no confidence given');
  checkProps(where, entry, spec);
  for (const [part, partSelector] of Object.entries(entry.parts ?? {})) {
    if (spec && part !== 'root' && !spec.parts.includes(part)) error(`${where} parts.${part}`, `${spec.key} has no part "${part}" (${spec.parts.join(', ') || 'none'})`);
    if (typeof partSelector === 'string') checkSelector(`${where} parts.${part}`, partSelector);
  }
  if (entry.implementation !== undefined) {
    checkClaim(`${where} implementation`, entry.implementation);
    for (const name of entry.implementation?.components ?? []) {
      if (implementationNames.size && !implementationNames.has(name)) warn(`${where} implementation`, `"${name}" is not a component the catalog's ${implementationName ?? 'implementation'} builds name; confirm it exists`);
    }
  }
});

const table = readSetting(config.implementationCandidates, null);
if (table?.data) {
  const where = `implementationCandidates (${table.where})`;
  if (!isRecord(table.data.candidates)) error(where, 'needs "candidates"; Dev mode ignores it');
  for (const [key, entry] of Object.entries(isRecord(table.data.candidates) ? table.data.candidates : {})) {
    const at = `${where} ${key}`;
    const spec = components.get(key);
    if (!spec) warn(at, 'is not a catalog key; only elements that carry it or map to it can use it');
    checkClaim(at, entry, true);
    for (const [name, values] of Object.entries(entry.variants ?? {})) {
      const configuration = spec?.configurations.find((candidate) => candidate.name === name);
      if (spec && !configuration) error(`${at} variants.${name}`, `${spec.key} has no configuration "${name}"`);
      for (const [value, variant] of Object.entries(values ?? {})) {
        if (configuration) checkValue(`${at} variants.${name}.${value}`, configuration, value);
        checkClaim(`${at} variants.${name}.${value}`, variant, true);
      }
    }
  }
  if (table.data.target?.revision === undefined) warn(where, 'target.revision is not set; parity claims are not tied to a revision');
}

const handoff = readSetting(config.handoff, 'handoff.json', option('--handoff'));
if (!handoff) {
  warnings.push('handoff: no handoff.json beside the config; Dev mode treats the prototype as an exploration with nothing pinned');
} else if (handoff.data) {
  const where = `handoff (${handoff.where})`;
  const data = handoff.data;
  if (!isRecord(data)) error(where, 'is an object');
  else {
    if (data.schema !== 'dev-handoff/1') error(where, 'schema is "dev-handoff/1"');
    if (data.fidelity !== undefined && !['exploration', 'ready-for-dev'].includes(data.fidelity)) error(where, 'fidelity is exploration or ready-for-dev');
    if (data.fidelity === 'ready-for-dev' && !data.source?.revision) warn(where, 'ready for dev, but not pinned to a source revision');
    if (data.source?.revision && !/^[0-9a-f]{7,40}$/i.test(data.source.revision)) warn(where, `source.revision "${data.source.revision}" is not a commit hash`);
    const known = new Set([
      ...(Array.isArray(config.components) ? config.components.map((entry) => entry?.name) : []),
      ...(Array.isArray(data.products) ? data.products.map((product) => product?.implementation?.export) : []),
    ]);
    (Array.isArray(data.decisions) ? data.decisions : []).forEach((decision, index) => {
      const at = `${where} decisions[${index}]`;
      if (!isRecord(decision) || !isRecord(decision.target) || typeof decision.property !== 'string' || typeof decision.rationale !== 'string') {
        error(at, 'needs a target, a property, and a rationale; Dev mode drops it');
        return;
      }
      const { component, selector } = decision.target;
      if (!component && !selector) error(at, 'target needs a component, a selector, or both');
      if (component && !known.has(component)) warn(at, `"${component}" is not a component-map entry or product in the handoff`);
      if (selector) checkSelector(at, selector);
      if (!decision.by) warn(at, 'no one is named as having decided it');
    });
  }
}

for (const [local, systemToken] of Object.entries(config.tokens ?? {})) {
  if (!local.startsWith('--')) error(`tokens.${local}`, 'local tokens are custom properties, starting with --');
  if (typeof systemToken !== 'string' || !systemToken.startsWith('--')) error(`tokens.${local}`, 'maps to a system custom property, starting with --');
  else if (tokenNames.size && !tokenNames.has(systemToken)) warn(`tokens.${local}`, `${systemToken} is not among the catalog's tokens`);
  if (source && !source.includes(local)) warn(`tokens.${local}`, `does not appear in ${sourceDirs.join(', ')}`);
}

const CONTROL_TYPES = ['select', 'segmented', 'toggle', 'slider', 'number', 'color', 'text'];
const controlKeys = new Map();
const cssVars = new Map();
(Array.isArray(config.controls) ? config.controls : []).forEach((control, index) => {
  const where = `controls[${index}]${isRecord(control) && control.label ? ` ${control.label}` : ''}`;
  if (!isRecord(control) || typeof control.label !== 'string' || !control.label.trim()) {
    error(where, 'needs a label; Dev mode drops it');
    return;
  }
  const hasRange = typeof control.min === 'number' && typeof control.max === 'number';
  const type = control.type ?? (hasRange ? 'slider' : 'select');
  if (!CONTROL_TYPES.includes(type)) {
    error(where, `type is ${CONTROL_TYPES.join(', ')}`);
    return;
  }
  if (!control.param && !control.cssVar && !control.attribute && !control.className) error(where, 'needs a way to apply: cssVar, attribute, className, or param; Dev mode drops it');
  if (control.cssVar !== undefined) {
    if (typeof control.cssVar !== 'string' || !/^--[a-zA-Z0-9_-]+$/.test(control.cssVar)) error(where, `cssVar "${control.cssVar}" is a custom property name, starting with --`);
    else {
      const scope = `${control.target ?? ':root'} ${control.cssVar}`;
      if (cssVars.has(scope)) warn(where, `${control.cssVar} on ${control.target ?? ':root'} is also set by ${cssVars.get(scope)}`);
      cssVars.set(scope, control.label);
      if (source && !source.includes(control.cssVar)) warn(where, `${control.cssVar} does not appear in ${sourceDirs.join(', ')}; nothing reads it yet`);
    }
  }
  if (control.attribute !== undefined && (typeof control.attribute !== 'string' || !/^[a-zA-Z_:][\w:.-]*$/.test(control.attribute))) error(where, `attribute "${control.attribute}" is not an attribute name`);
  if (control.attribute && source && !source.includes(control.attribute)) warn(where, `${control.attribute} does not appear in ${sourceDirs.join(', ')}; nothing styles it yet`);
  if (control.className !== undefined && type !== 'toggle') warn(where, 'className applies only to toggles');
  if (control.className && source && !source.includes(control.className)) warn(where, `class "${control.className}" does not appear in ${sourceDirs.join(', ')}`);
  if (control.target !== undefined && typeof control.target === 'string') checkSelector(`${where} target`, control.target);
  if (control.target !== undefined && !(control.cssVar || control.attribute || control.className)) warn(where, 'target is used only with cssVar, attribute, or className');
  if (control.param !== undefined && (typeof control.param !== 'string' || !control.param)) error(where, 'param is a URL search parameter name');

  const key = control.param ?? control.id ?? (typeof control.cssVar === 'string' ? control.cssVar.replace(/^--/, '') : typeof control.attribute === 'string' ? control.attribute.replace(/^data-/, '') : control.className);
  if (['mode', 'inspect'].includes(key)) error(where, `"${key}" is Dev mode's own URL parameter`);
  if (key && controlKeys.has(key)) error(where, `URL key "${key}" is also ${controlKeys.get(key)}'s; give one an id or param`);
  if (key) controlKeys.set(key, control.label);

  if (type === 'select' || type === 'segmented') {
    const options = Array.isArray(control.options) ? control.options : [];
    if (!options.length || !options.every((entry) => isRecord(entry) && typeof entry.value === 'string' && typeof entry.label === 'string')) {
      error(where, 'needs options, each with a value and a label; Dev mode drops it');
    } else {
      if (new Set(options.map((entry) => entry.value)).size !== options.length) error(where, 'option values repeat');
      if (control.default !== undefined && !options.some((entry) => entry.value === String(control.default))) error(where, `default "${control.default}" is not one of its options`);
      if (type === 'segmented' && options.length > 4) warn(where, `${options.length} options; a select reads better past four`);
    }
  } else if (type === 'slider' || type === 'number') {
    if (!hasRange) error(where, 'needs a numeric min and max');
    else {
      if (control.max <= control.min) error(where, 'max is above min');
      if (control.step !== undefined && !(typeof control.step === 'number' && control.step > 0)) error(where, 'step is a positive number');
      const fallback = control.default === undefined ? null : Number(control.default);
      if (fallback === null) warn(where, 'no default; it starts at min');
      else if (!Number.isFinite(fallback) || fallback < control.min || fallback > control.max) error(where, `default ${control.default} is outside ${control.min}–${control.max}`);
      else if (control.step && Math.abs(((fallback - control.min) / control.step) - Math.round((fallback - control.min) / control.step)) > 1e-6) warn(where, `default ${control.default} is not on a step of ${control.step} from ${control.min}`);
    }
    if (control.cssVar && control.unit === undefined) warn(where, 'no unit; the custom property is set to a bare number (give "unit": "" if that is meant)');
  } else if (type === 'toggle') {
    if (control.on !== undefined && control.on === control.off) error(where, 'on and off are the same value');
    if (control.default !== undefined && typeof control.default !== 'boolean' && control.default !== control.on && control.default !== control.off) error(where, 'default is true, false, or the on or off value');
  } else if (type === 'color') {
    if (control.default !== undefined && !/^#[0-9a-f]{6}$/i.test(String(control.default))) warn(where, 'default is a #rrggbb colour; the colour field shows black otherwise');
  }
  if (control.label !== control.label.trim() || /^[a-z]/.test(control.label) || /\b[A-Z][a-z]+ [A-Z][a-z]+\b/.test(control.label)) warn(where, 'labels are sentence case: a capital first letter, then lower case');
});

if (config.version !== 1) warn('version', 'expected 1');

for (const line of errors) console.log(`error   ${line}`);
for (const line of warnings) console.log(`warning ${line}`);
const entries = Array.isArray(config.components) ? config.components.length : 0;
const system = isRecord(catalog) && typeof catalog.name === 'string' ? `${catalog.name}${catalog.version ? ` ${catalog.version}` : ''}, ${components.size} components` : 'no catalog';
console.log(`${entries} map entries, ${Object.keys(config.tokens ?? {}).length} tokens, ${(config.controls ?? []).length} controls (${system}) — ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
