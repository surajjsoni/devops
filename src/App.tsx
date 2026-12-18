/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, type FormEvent } from 'react';
import { Check, Copy, Download, RotateCcw, Terminal } from 'lucide-react';
import calculatorSource from '../calculator.py?raw';

type Operator = '+' | '-' | '*' | '/' | '%' | '**';

interface OperationInfo {
  symbol: Operator;
  label: string;
  example: string;
}

interface HistoryEntry {
  id: number;
  num1: string;
  operator: Operator;
  num2: string;
  result: string;
  isError: boolean;
}

const OPERATIONS: OperationInfo[] = [
  { symbol: '+', label: 'Addition', example: '12 + 8 = 20' },
  { symbol: '-', label: 'Subtraction', example: '15 - 4 = 11' },
  { symbol: '*', label: 'Multiplication', example: '7 * 6 = 42' },
  { symbol: '/', label: 'Division', example: '20 / 4 = 5' },
  { symbol: '%', label: 'Modulo', example: '17 % 5 = 2' },
  { symbol: '**', label: 'Exponent', example: '2 ** 8 = 256' },
];

function formatNumber(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return Number(value.toPrecision(10)).toString();
}

function evaluatePythonOperation(a: number, op: Operator, b: number): { value?: string; error?: string } {
  switch (op) {
    case '+':
      return { value: formatNumber(a + b) };
    case '-':
      return { value: formatNumber(a - b) };
    case '*':
      return { value: formatNumber(a * b) };
    case '/':
      if (b === 0) {
        return { error: 'ZeroDivisionError: Cannot divide by zero.' };
      }
      return { value: formatNumber(a / b) };
    case '%':
      if (b === 0) {
        return { error: 'ZeroDivisionError: Cannot perform modulo by zero.' };
      }
      return { value: formatNumber(((a % b) + b) % b) };
    case '**':
      return { value: formatNumber(a ** b) };
  }
}

export default function App() {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const [firstInput, setFirstInput] = useState('24');
  const [secondInput, setSecondInput] = useState('6');
  const [operator, setOperator] = useState<Operator>('/');
  const [outputLine, setOutputLine] = useState<string>('Result: 24 / 6 = 4');
  const [hasError, setHasError] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([
    { id: 1, num1: '24', operator: '/', num2: '6', result: '4', isError: false },
    { id: 2, num1: '2', operator: '**', num2: '8', result: '256', isError: false },
  ]);

  const sourceLines = calculatorSource.trimEnd().split('\n');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(calculatorSource);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText('python3 calculator.py');
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleDownload = () => {
    const blob = new Blob([calculatorSource], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'calculator.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCalculate = (e: FormEvent) => {
    e.preventDefault();
    const num1 = Number(firstInput.trim());
    const num2 = Number(secondInput.trim());

    if (firstInput.trim() === '' || secondInput.trim() === '' || Number.isNaN(num1) || Number.isNaN(num2)) {
      const msg = 'ValueError: Please enter valid numeric values.';
      setOutputLine(msg);
      setHasError(true);
      return;
    }

    const res = evaluatePythonOperation(num1, operator, num2);
    const f1 = formatNumber(num1);
    const f2 = formatNumber(num2);

    if (res.error) {
      setOutputLine(`Error: ${res.error.replace('ZeroDivisionError: ', '')}`);
      setHasError(true);
      setHistory((prev) => [
        { id: Date.now(), num1: f1, operator, num2: f2, result: res.error!, isError: true },
        ...prev.slice(0, 7),
      ]);
      return;
    }

    const formatted = `Result: ${f1} ${operator} ${f2} = ${res.value}`;
    setOutputLine(formatted);
    setHasError(false);
    setHistory((prev) => [
      { id: Date.now(), num1: f1, operator, num2: f2, result: res.value!, isError: false },
      ...prev.slice(0, 7),
    ]);
  };

  const handleReset = () => {
    setFirstInput('12');
    setSecondInput('4');
    setOperator('+');
    setOutputLine('Result: 12 + 4 = 16');
    setHasError(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#source"
            className="text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Python Calculator
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#source"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Source File
            </a>
            <a
              href="#simulator"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Interactive Runner
            </a>
            <a
              href="#operations"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Operations
            </a>
            <a
              href="#usage"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Usage Guide
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download calculator.py
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8 space-y-10">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="font-mono">calculator.py</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{sourceLines.length} lines</span>
              <span aria-hidden="true">·</span>
              <span>Python 3 Standard Library</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              Simple Python Command-Line Calculator
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              A clean, dependency-free Python script supporting addition, subtraction, multiplication,
              division, modulo, and exponentiation with input validation.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 shrink-0">
            <Terminal className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <code className="font-mono text-xs text-slate-800 whitespace-nowrap">
              python3 calculator.py
            </code>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="ml-2 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Copy run command"
            >
              {copiedCmd ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div
            id="source"
            className="lg:col-span-7 bg-slate-950 text-slate-100 rounded-xl border border-slate-800 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="font-mono font-medium text-white">calculator.py</span>
                <span aria-hidden="true" className="text-slate-600">/</span>
                <span className="tabular-nums text-slate-400">{sourceLines.length} lines</span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy code
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto py-4">
              <table className="w-full border-collapse font-mono text-[13px] leading-6">
                <tbody>
                  {sourceLines.map((line, index) => (
                    <tr key={index} className="hover:bg-slate-900/70">
                      <td className="select-none text-right pr-4 pl-4 text-slate-500 tabular-nums w-12 align-top">
                        {index + 1}
                      </td>
                      <td className="pr-6 text-slate-100 whitespace-pre">{line || ' '}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div id="simulator" className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Test Calculator Logic
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mirrors the exact CLI prompts and formatting in calculator.py
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              <form onSubmit={handleCalculate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Operator
                  </label>
                  <div className="grid grid-cols-6 gap-1.5 p-1 bg-slate-100 rounded-lg">
                    {OPERATIONS.map((item) => (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => setOperator(item.symbol)}
                        title={item.label}
                        className={`py-2 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          operator === item.symbol
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {item.symbol}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="first-number"
                      className="block text-xs font-medium text-slate-700"
                    >
                      First number
                    </label>
                    <input
                      id="first-number"
                      type="text"
                      inputMode="decimal"
                      value={firstInput}
                      onChange={(e) => setFirstInput(e.target.value)}
                      placeholder="e.g. 24"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="second-number"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Second number
                    </label>
                    <input
                      id="second-number"
                      type="text"
                      inputMode="decimal"
                      value={secondInput}
                      onChange={(e) => setSecondInput(e.target.value)}
                      placeholder="e.g. 6"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
                >
                  Run Calculation
                </button>
              </form>

              <div
                aria-live="polite"
                className={`p-4 rounded-lg font-mono text-sm tabular-nums ${
                  hasError
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-slate-900 text-slate-100'
                }`}
              >
                <div className="text-[11px] font-sans font-medium text-slate-400 mb-1">
                  {hasError ? 'Error Output' : 'Terminal Output'}
                </div>
                <div>{outputLine}</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Recent Calculations</h3>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  No calculations logged yet. Enter two numbers above and run a calculation.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {history.map((entry) => (
                    <li
                      key={entry.id}
                      className="py-2.5 flex items-center justify-between gap-4 font-mono text-xs tabular-nums"
                    >
                      <span className="text-slate-600">
                        {entry.num1} {entry.operator} {entry.num2}
                      </span>
                      <span
                        className={
                          entry.isError
                            ? 'text-red-600 font-medium text-right'
                            : 'text-slate-900 font-semibold text-right'
                        }
                      >
                        {entry.isError ? 'ZeroDivisionError' : `= ${entry.result}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        <section
          id="operations"
          className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-200"
        >
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Supported Operations</h2>
            </div>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50">
                  <th className="py-2.5 px-6">Operator</th>
                  <th className="py-2.5 px-4">Operation</th>
                  <th className="py-2.5 px-6 text-right">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {OPERATIONS.map((op) => (
                  <tr key={op.symbol} className="hover:bg-slate-50">
                    <td className="py-2.5 px-6 font-mono font-semibold text-indigo-600">
                      {op.symbol}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{op.label}</td>
                    <td className="py-2.5 px-6 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {op.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div id="usage" className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">How to Run Locally</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The file <span className="font-mono text-slate-900">calculator.py</span> is saved in
              the project root and requires only Python 3 with no external packages.
            </p>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-0.5">
                  01.
                </span>
                <div>
                  <div className="font-medium text-slate-900">Start the interactive prompt</div>
                  <code className="block mt-1 font-mono text-xs bg-slate-100 text-slate-800 px-3 py-2 rounded-md">
                    python3 calculator.py
                  </code>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-0.5">
                  02.
                </span>
                <div>
                  <div className="font-medium text-slate-900">
                    Choose an operator and enter two numbers
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Invalid numbers or division by zero are caught cleanly without crashing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-0.5">
                  03.
                </span>
                <div>
                  <div className="font-medium text-slate-900">
                    Type <code className="font-mono text-slate-800">q</code> to exit
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Use <code className="font-mono">calculate(a, op, b)</code> if importing into
                    another Python module.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
