// DevSnippets - Lightweight Syntax Highlighter
// Supports: JavaScript, TypeScript, Python, Bash, CSS, HTML, SQL, Regex, Go, Rust, JSON, YAML, Dockerfile

const Highlighter = (() => {
  // Token types
  const T = {
    KEYWORD: 'syn-keyword',
    STRING: 'syn-string',
    COMMENT: 'syn-comment',
    FUNCTION: 'syn-function',
    NUMBER: 'syn-number',
    OPERATOR: 'syn-operator',
    TAG: 'syn-tag',
    ATTR: 'syn-attr',
    TYPE: 'syn-type',
    REGEX: 'syn-regex',
  };

  const KEYWORDS = {
    javascript: new Set([
      'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
      'debugger', 'default', 'delete', 'do', 'else', 'export', 'extends', 'finally',
      'for', 'from', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
      'of', 'return', 'static', 'super', 'switch', 'this', 'throw', 'try', 'typeof',
      'var', 'void', 'while', 'with', 'yield', 'true', 'false', 'null', 'undefined'
    ]),
    typescript: new Set([
      'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
      'debugger', 'default', 'delete', 'do', 'else', 'enum', 'export', 'extends',
      'finally', 'for', 'from', 'function', 'if', 'implements', 'import', 'in',
      'instanceof', 'interface', 'let', 'new', 'of', 'package', 'private', 'protected',
      'public', 'return', 'static', 'super', 'switch', 'this', 'throw', 'try', 'type',
      'typeof', 'var', 'void', 'while', 'with', 'yield', 'true', 'false', 'null', 'undefined',
      'as', 'keyof', 'readonly', 'declare', 'abstract', 'namespace', 'never', 'unknown', 'any'
    ]),
    python: new Set([
      'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue',
      'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global',
      'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise',
      'return', 'try', 'while', 'with', 'yield', 'True', 'False', 'None', 'self'
    ]),
    bash: new Set([
      'if', 'then', 'else', 'elif', 'fi', 'case', 'esac', 'for', 'while', 'until',
      'do', 'done', 'in', 'function', 'select', 'time', 'coproc', 'return', 'exit',
      'export', 'local', 'readonly', 'declare', 'typeset', 'unset', 'true', 'false',
      'sudo', 'apt', 'brew', 'npm', 'npx', 'yarn', 'pip', 'python', 'node', 'git',
      'docker', 'curl', 'wget', 'echo', 'cd', 'ls', 'mkdir', 'rm', 'cp', 'mv',
      'cat', 'grep', 'sed', 'awk', 'find', 'xargs', 'chmod', 'chown', 'kill',
      'source', 'alias', 'set'
    ]),
    sql: new Set([
      'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
      'DELETE', 'CREATE', 'TABLE', 'ALTER', 'DROP', 'INDEX', 'VIEW', 'JOIN',
      'INNER', 'LEFT', 'RIGHT', 'OUTER', 'ON', 'AND', 'OR', 'NOT', 'IN', 'IS',
      'NULL', 'LIKE', 'BETWEEN', 'EXISTS', 'GROUP', 'BY', 'HAVING', 'ORDER',
      'ASC', 'DESC', 'LIMIT', 'OFFSET', 'UNION', 'ALL', 'AS', 'DISTINCT',
      'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'IF', 'NOT', 'EXISTS', 'CASCADE',
      'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'CONSTRAINT', 'DEFAULT',
      'UNIQUE', 'CHECK', 'BEGIN', 'COMMIT', 'ROLLBACK', 'TRANSACTION',
      'GRANT', 'REVOKE', 'IF', 'REPLACE'
    ]),
    css: new Set([
      'important', 'inherit', 'initial', 'unset', 'auto', 'none', 'inline',
      'block', 'flex', 'grid', 'inline-block', 'inline-flex', 'inline-grid',
      'row', 'column', 'wrap', 'nowrap', 'center', 'space-between', 'space-around',
      'stretch', 'baseline', 'start', 'end', 'fixed', 'absolute', 'relative',
      'sticky', 'static', 'hidden', 'visible', 'scroll', 'pointer', 'default',
      'solid', 'dashed', 'dotted', 'transparent', 'currentColor', 'ease',
      'ease-in', 'ease-out', 'ease-in-out', 'linear', 'forwards', 'backwards',
      'both', 'infinite', 'alternate', 'hover', 'focus', 'active', 'visited',
      'root', 'first-child', 'last-child', 'nth-child', 'not', 'before', 'after'
    ]),
    go: new Set([
      'break', 'case', 'chan', 'const', 'continue', 'default', 'defer', 'else',
      'fallthrough', 'for', 'func', 'go', 'goto', 'if', 'import', 'interface',
      'map', 'package', 'range', 'return', 'select', 'struct', 'switch', 'type',
      'var', 'true', 'false', 'nil', 'append', 'cap', 'close', 'copy', 'delete',
      'len', 'make', 'new', 'panic', 'print', 'println', 'recover', 'error',
      'string', 'int', 'int8', 'int16', 'int32', 'int64', 'uint', 'float32',
      'float64', 'bool', 'byte', 'rune', 'uintptr'
    ]),
    rust: new Set([
      'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn',
      'else', 'enum', 'extern', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop',
      'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return', 'Self', 'self',
      'static', 'struct', 'super', 'trait', 'type', 'unsafe', 'use', 'where',
      'while', 'true', 'false', 'i8', 'i16', 'i32', 'i64', 'i128', 'u8', 'u16',
      'u32', 'u64', 'u128', 'f32', 'f64', 'bool', 'char', 'str', 'String',
      'Vec', 'Option', 'Result', 'Some', 'None', 'Ok', 'Err', 'Box', 'Rc',
      'Arc', 'println', 'eprintln', 'format', 'macro_rules'
    ]),
    dockerfile: new Set([
      'FROM', 'RUN', 'CMD', 'LABEL', 'MAINTAINER', 'EXPOSE', 'ENV', 'ADD',
      'COPY', 'ENTRYPOINT', 'VOLUME', 'USER', 'WORKDIR', 'ARG', 'ONBUILD',
      'STOPSIGNAL', 'HEALTHCHECK', 'SHELL', 'AS'
    ]),
  };

  // Assign same keywords for similar languages
  KEYWORDS.json = new Set();
  KEYWORDS.yaml = new Set();
  KEYWORDS.regex = new Set();
  KEYWORDS.html = new Set(['DOCTYPE', 'html', 'head', 'body', 'div', 'span', 'script', 'style', 'link', 'meta', 'title']);
  KEYWORDS.text = new Set();

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlight(code, language) {
    if (!code) return '';
    const escaped = escapeHtml(code);
    const lang = (language || 'text').toLowerCase();

    if (lang === 'text') return escaped;
    if (lang === 'json') return highlightJson(escaped);
    if (lang === 'regex') return highlightRegex(escaped);
    if (lang === 'html') return highlightHtml(escaped);

    const kwSet = KEYWORDS[lang] || KEYWORDS.text;
    return highlightGeneric(escaped, kwSet, lang);
  }

  function highlightGeneric(code, keywords, lang) {
    const tokens = [];
    let i = 0;

    while (i < code.length) {
      // Single-line comments
      const commentStart = lang === 'python' ? '#' : '//';
      if (code.startsWith(commentStart, i) || (lang === 'python' && code[i] === '#')) {
        let end = code.indexOf('\n', i);
        if (end === -1) end = code.length;
        tokens.push({ type: T.COMMENT, text: code.slice(i, end) });
        i = end;
        continue;
      }

      // Multi-line comments (C-style)
      if (lang !== 'python' && code.startsWith('/*', i)) {
        let end = code.indexOf('*/', i + 2);
        if (end === -1) end = code.length; else end += 2;
        tokens.push({ type: T.COMMENT, text: code.slice(i, end) });
        i = end;
        continue;
      }

      // Python multi-line strings / docstrings
      if (lang === 'python' && code.startsWith('"""', i)) {
        let end = code.indexOf('"""', i + 3);
        if (end === -1) end = code.length; else end += 3;
        tokens.push({ type: T.STRING, text: code.slice(i, end) });
        i = end;
        continue;
      }

      // Strings
      if (code[i] === '"' || code[i] === "'" || code[i] === '`') {
        const quote = code[i];
        let j = i + 1;
        while (j < code.length) {
          if (code[j] === '\\' && j + 1 < code.length) { j += 2; continue; }
          if (code[j] === quote) { j++; break; }
          if (quote !== '`' && code[j] === '\n') break;
          j++;
        }
        tokens.push({ type: T.STRING, text: code.slice(i, j) });
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(code[i]) && (i === 0 || /[^a-zA-Z_]/.test(code[i - 1]))) {
        let j = i;
        while (j < code.length && /[0-9.xXa-fA-F_]/.test(code[j])) j++;
        tokens.push({ type: T.NUMBER, text: code.slice(i, j) });
        i = j;
        continue;
      }

      // Words (identifiers / keywords)
      if (/[a-zA-Z_$]/.test(code[i])) {
        let j = i;
        while (j < code.length && /[a-zA-Z0-9_$]/.test(code[j])) j++;
        const word = code.slice(i, j);

        // Check if it's a function call
        let k = j;
        while (k < code.length && code[k] === ' ') k++;
        if (keywords.has(word) || keywords.has(word.toLowerCase())) {
          tokens.push({ type: T.KEYWORD, text: word });
        } else if (k < code.length && code[k] === '(') {
          tokens.push({ type: T.FUNCTION, text: word });
        } else {
          tokens.push({ type: null, text: word });
        }
        i = j;
        continue;
      }

      // Operators
      if (/[+\-*/%=<>!&|^~?:]/.test(code[i])) {
        let j = i + 1;
        while (j < code.length && /[+\-*/%=<>!&|^~?:]/.test(code[j])) j++;
        tokens.push({ type: T.OPERATOR, text: code.slice(i, j) });
        i = j;
        continue;
      }

      // Everything else
      tokens.push({ type: null, text: code[i] });
      i++;
    }

    return tokens.map(t =>
      t.type ? `<span class="${t.type}">${t.text}</span>` : t.text
    ).join('');
  }

  function highlightJson(code) {
    return code.replace(
      /("(?:\\.|[^"\\])*")\s*(:)?|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
      (match, str, colon, literal, num) => {
        if (str) {
          return colon
            ? `<span class="${T.ATTR}">${str}</span>${colon}`
            : `<span class="${T.STRING}">${str}</span>`;
        }
        if (literal) return `<span class="${T.KEYWORD}">${literal}</span>`;
        if (num) return `<span class="${T.NUMBER}">${num}</span>`;
        return match;
      }
    );
  }

  function highlightRegex(code) {
    // Highlight regex special characters
    return code.replace(
      /(\\[dDwWsSbB])|(\\[.+*?^$|{}()\[\]])|([.+*?^$|{}()\[\]])|(\[.*?\])/g,
      (match, cls, escaped, special, charClass) => {
        if (cls) return `<span class="${T.KEYWORD}">${cls}</span>`;
        if (escaped) return `<span class="${T.OPERATOR}">${escaped}</span>`;
        if (special) return `<span class="${T.OPERATOR}">${special}</span>`;
        if (charClass) return `<span class="${T.REGEX}">${charClass}</span>`;
        return match;
      }
    );
  }

  function highlightHtml(code) {
    // Simple HTML highlighting
    return code.replace(
      /(&lt;\/?)([\w-]+)/g,
      (match, bracket, tag) => `${bracket}<span class="${T.TAG}">${tag}</span>`
    ).replace(
      /([\w-]+)(=)/g,
      (match, attr, eq) => `<span class="${T.ATTR}">${attr}</span>${eq}`
    );
  }

  return { highlight };
})();

// Make available globally
if (typeof window !== 'undefined') {
  window.Highlighter = Highlighter;
}
