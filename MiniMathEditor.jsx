import React, { useEffect, useMemo, useRef, useState } from "react";
import "katex/dist/katex.min.css";
import { BlockMath } from "react-katex";

// Helper: insert LaTeX template around current selection in a textarea
function applyTemplate(textarea, template) {
  if (!textarea) return { value: "", selectionStart: 0 };
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const before = textarea.value.slice(0, start);
  const selected = textarea.value.slice(start, end);
  const after = textarea.value.slice(end);

  const filled = template.replaceAll("${SEL}", selected || "x");
  const value = before + filled + after;
  const cursorPos = before.length + filled.length;
  return { value, selectionStart: cursorPos };
}

export default function MiniMathEditor() {
  const [latex, setLatex] = useState("A_{b_{c}}\\nA^{b^{c}}\\n\\int_{a}^{b} f(x)\\,dx\\n\\frac{a}{b}");
  const [error, setError] = useState("");
  const taRef = useRef(null);

  // Validate rendering errors gently
  useEffect(() => {
    setError("");
  }, [latex]);

  const insert = (template) => {
    const ta = taRef.current;
    const { value, selectionStart } = applyTemplate(ta, template);
    setLatex(value);
    // restore focus + selection at end of inserted text
    requestAnimationFrame(() => {
      ta?.focus();
      if (typeof selectionStart === "number") {
        ta.selectionStart = ta.selectionEnd = selectionStart;
      }
    });
  };

  const actions = [
    {
      label: "Subscript",
      hint: "x_{y}",
      onClick: () => insert("${SEL}_{\\square}"),
    },
    {
      label: "Superscript",
      hint: "x^{y}",
      onClick: () => insert("${SEL}^{\\square}"),
    },
    {
      label: "Fraction",
      hint: "\\frac{a}{b}",
      onClick: () => insert("\\n\\frac{${SEL}}{\\square}"),
    },
    {
      label: "Integral",
      hint: "∫_{a}^{b} f(x) dx",
      onClick: () => insert("\\n\\int_{\\square}^{\\square} ${SEL} \\, dx"),
    },
    {
      label: "A_{b_{c}}",
      hint: "nested subscript",
      onClick: () => insert("A_{b_{c}}"),
    },
    {
      label: "A^{b^{c}}",
      hint: "nested superscript",
      onClick: () => insert("A^{b^{c}}"),
    },
    {
      label: "(a/b)",
      hint: "fraction",
      onClick: () => insert("\\n\\frac{a}{b}"),
    },
    {
      label: "∫ a→b",
      hint: "integral limits",
      onClick: () => insert("\\n\\int_{a}^{b} ${SEL} \\, dx"),
    },
  ];

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col items-center py-8">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
        <div className="bg-white rounded-2xl shadow p-4 md:p-6">
          <h1 className="text-2xl font-semibold mb-4">Mini Math Editor</h1>
          <p className="text-sm text-gray-500 mb-4">
            Type LaTeX on the left. It renders live on the right. Use the toolbar
            to insert common structures like subscripts, superscripts, integrals
            and fractions. Placeholders appear as \n
            <code>\square</code>.
          </p>

          <div className="flex flex-wrap gap-2 mb-3">
            {actions.map((a) => (
              <button
                key={a.label}
                className="px-3 py-1.5 rounded-2xl bg-gray-900 text-white text-sm shadow hover:shadow-md active:scale-[.98]"
                onClick={a.onClick}
                title={a.hint}
                type="button"
              >
                {a.label}
              </button>
            ))}
          </div>

          <textarea
            ref={taRef}
            className="w-full h-80 font-mono text-sm p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
            value={latex}
            onChange={(e) => setLatex(e.target.value)}
            spellCheck={false}
          />

          <div className="mt-4 text-xs text-gray-500">
            <span className="font-semibold">Quick LaTeX cheatsheet:</span> <code>{"x_{y}"}</code>, <code>{"x^{y}"}</code>, <code>{"\\frac{a}{b}"}</code>, <code>{"\\int_{a}^{b} f(x)\\,dx"}</code>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4 md:p-6">
          <h2 className="text-xl font-semibold mb-2">Live Preview</h2>
          <div className="border rounded-xl min-h-[20rem] p-4 overflow-auto">
            {/* Render each paragraph as its own BlockMath for clarity */}
            {latex.split(/\n{2,}/).map((para, i) => (
              <div key={i} className="mb-4">
                {para.split(/\n/).map((line, j) => (
                  <div key={j} className="mb-2">
                    <BlockMath math={line.trim().length ? line : "\\;"} errorColor="#dc2626" />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {error && (
            <div className="mt-3 text-sm text-red-600">{error}</div>
          )}

          <div className="mt-4 text-sm text-gray-600">
            <p className="font-medium mb-1">Examples you asked for:</p>
            <ul>
                <li>
                    <code>{"A_{b_{c}}"}</code> → nested subscript
                </li>
                <li>
                    <code>{"A^{b^{c}}"}</code> → nested superscript
                </li>
                <li>
                    <code>{"\\int_{a}^{b} f(x)\\,dx"}</code> → integral from a to b
                </li>
                <li>
                    <code>{"\\frac{a}{b}"}</code> → fraction (a/b)
                </li>
            </ul>

          </div>
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-gray-500">
        Built with React + KaTeX. You can adapt this into your project (e.g.,
        Spring Boot backend + React frontend) by persisting the LaTeX string.
      </footer>
    </div>
  );
}
