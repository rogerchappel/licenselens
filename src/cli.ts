#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadPolicy } from "./policy.js";
import { toHuman, toJson, toMarkdown } from "./reporter.js";
import { scanProject } from "./scanner.js";

interface Args {
  command: "scan" | "check" | "report" | "help";
  cwd: string;
  format: "human" | "json" | "markdown";
  output?: string;
  includeDev: boolean;
  config?: string;
}

export async function main(argv = process.argv.slice(2)): Promise<number> {
  try {
    const args = parseArgs(argv);
    if (args.command === "help") {
      process.stdout.write(helpText());
      return 0;
    }
    const policy = await loadPolicy(args.cwd, args.config ? resolve(args.config) : undefined);
    const result = await scanProject({ cwd: args.cwd, includeDev: args.includeDev, policy });
    const format = args.command === "report" && args.format === "human" ? "markdown" : args.format;
    const output = render(result, format);
    if (args.output) await writeFile(resolve(args.output), output, "utf8");
    else process.stdout.write(output);
    return args.command === "check" && result.summary.deny > 0 ? 2 : 0;
  } catch (error) {
    process.stderr.write(`licenselens: ${(error as Error).message}\n`);
    return 1;
  }
}

function parseArgs(argv: string[]): Args {
  const rawCommand = argv.shift() ?? "help";
  if (!["scan", "check", "report", "help", "--help", "-h"].includes(rawCommand)) throw new Error(`Unknown command: ${rawCommand}`);
  const command = rawCommand === "--help" || rawCommand === "-h" ? "help" : (rawCommand as Args["command"]);
  const args: Args = { command, cwd: process.cwd(), format: "human", includeDev: false };
  while (argv.length > 0) {
    const flag = argv.shift();
    if (flag === "--cwd") args.cwd = resolve(requireValue(flag, argv.shift()));
    else if (flag === "--format") args.format = parseFormat(requireValue(flag, argv.shift()));
    else if (flag === "--output" || flag === "-o") args.output = requireValue(flag, argv.shift());
    else if (flag === "--config") args.config = requireValue(flag, argv.shift());
    else if (flag === "--include-dev") args.includeDev = true;
    else if (flag === "--help" || flag === "-h") args.command = "help";
    else throw new Error(`Unknown option: ${flag}`);
  }
  if (args.command === "report" && args.format === "human") args.format = "markdown";
  return args;
}

function parseFormat(value: string): Args["format"] {
  if (["human", "json", "markdown"].includes(value)) return value as Args["format"];
  throw new Error(`Unsupported format: ${value}`);
}

function requireValue(flag: string, value: string | undefined): string {
  if (!value) throw new Error(`${flag} requires a value`);
  return value;
}

function render(result: Awaited<ReturnType<typeof scanProject>>, format: Args["format"]): string {
  if (format === "json") return toJson(result);
  if (format === "markdown") return toMarkdown(result);
  return toHuman(result);
}

function helpText(): string {
  return `LicenseLens — local dependency license inventory\n\nUsage:\n  licenselens scan [--cwd path] [--format human|json|markdown] [--include-dev]\n  licenselens check [--cwd path] [--config path] [--format human|json]\n  licenselens report [--cwd path] [--output report.md]\n\nCommands:\n  scan    Print an inventory and policy decisions.\n  check   Exit 2 when deny-policy dependencies are present.\n  report  Generate a Markdown report (stdout or --output).\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = await main();
}
