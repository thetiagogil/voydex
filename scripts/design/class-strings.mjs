/*
 * The classes a piece of JSX asks for, as the design checks read them: from
 * literals, templates, `cn()` arguments and the same file's constants.
 */

import ts from "typescript";

/* `md:hover:!h-9!` → `h-9`. Variants in brackets keep their colons. */
export const baseClass = (token) => {
  let depth = 0;
  let cut = 0;
  for (let index = 0; index < token.length; index += 1) {
    const char = token[index];
    if (char === "[" || char === "(") depth += 1;
    if (char === "]" || char === ")") depth -= 1;
    if (char === ":" && depth === 0) cut = index + 1;
  }
  return token.slice(cut).replace(/^!|!$/g, "").replace(/^-/, "");
};

/*
 * Reads the class strings an expression of this file holds, following
 * same-file constants. A `buttonVariants(...)` call is the button's own
 * look: its arguments are variant names, not classes.
 */
export const createClassReader = (source) => {
  /* Every `const name = …` in the file, so a class kept aside is read too. */
  const constants = new Map();
  const collect = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer
    ) {
      constants.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, collect);
  };
  collect(source);

  const stringsOf = (node, seen = new Set()) => {
    if (!node) return [];
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      return [node.text];
    }
    if (ts.isTemplateExpression(node)) {
      return [
        node.head.text,
        ...node.templateSpans.flatMap((span) => [
          ...stringsOf(span.expression, seen),
          span.literal.text,
        ]),
      ];
    }
    if (ts.isIdentifier(node)) {
      const value = constants.get(node.text);
      if (!value || seen.has(node.text)) return [];
      seen.add(node.text);
      return stringsOf(value, seen);
    }
    if (
      ts.isCallExpression(node) &&
      /Variants$/.test(node.expression.getText(source))
    ) {
      return [];
    }
    if (
      ts.isPropertyAccessExpression(node) ||
      ts.isElementAccessExpression(node)
    ) {
      return stringsOf(node.expression, seen);
    }
    if (ts.isPropertyAssignment(node)) {
      return stringsOf(node.initializer, seen);
    }
    const strings = [];
    ts.forEachChild(node, (child) => {
      strings.push(...stringsOf(child, seen));
    });
    return strings;
  };

  return stringsOf;
};
