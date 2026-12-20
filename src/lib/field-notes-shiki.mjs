/** @type {import('shiki').ThemeRegistration} */
export const fieldNotesTheme = {
  name: "field-notes-night",
  type: "dark",
  colors: {
    "editor.background": "#211735",
    "editor.foreground": "#f1e8fc",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#9e8ab8", fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "keyword.operator.new",
        "keyword.operator.expression",
        "punctuation.definition.keyword",
      ],
      settings: { foreground: "#dcbaff" },
    },
    {
      scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"],
      settings: { foreground: "#ffe19b" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.character", "support.constant"],
      settings: { foreground: "#ffbe86" },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call",
        "entity.name.function.macro",
      ],
      settings: { foreground: "#a6e3d0" },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.name.struct",
        "entity.name.enum",
        "entity.name.trait",
        "entity.name.namespace",
        "support.type",
        "support.class",
        "entity.other.inherited-class",
      ],
      settings: { foreground: "#f8b4d9" },
    },
    {
      scope: ["support.type.property-name", "entity.name.tag", "meta.object-literal.key"],
      settings: { foreground: "#dcbaff" },
    },
    {
      scope: ["variable", "variable.other", "variable.parameter", "entity.other.attribute-name"],
      settings: { foreground: "#f1e8fc" },
    },
    {
      scope: ["variable.language", "variable.other.property", "variable.other.object.property"],
      settings: { foreground: "#cbb6eb" },
    },
    {
      scope: [
        "punctuation",
        "keyword.operator",
        "meta.brace",
        "punctuation.separator",
        "punctuation.terminator",
      ],
      settings: { foreground: "#b69fd4" },
    },
  ],
};

/** @type {import('shiki').ShikiTransformer} */
export const codeFrameTransformer = {
  name: "field-notes-code-frame",
  root(node) {
    const pre = node.children[0];
    if (pre?.type !== "element" || pre.tagName !== "pre") return;
    const lang =
      this.options.lang && this.options.lang !== "plaintext" ? this.options.lang : "code";
    node.children = [
      {
        type: "element",
        tagName: "div",
        properties: { className: ["code-frame"] },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["code-bar"] },
            children: [
              {
                type: "element",
                tagName: "span",
                properties: { className: ["code-lang"] },
                children: [{ type: "text", value: lang }],
              },
              {
                type: "element",
                tagName: "button",
                properties: {
                  type: "button",
                  className: ["code-copy"],
                  "aria-label": `Copy ${lang} code`,
                },
                children: [{ type: "text", value: "Copy" }],
              },
            ],
          },
          pre,
        ],
      },
    ];
  },
};
