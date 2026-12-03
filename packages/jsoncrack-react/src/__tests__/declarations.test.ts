import { mkdtempSync, rmSync, symlinkSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

describe("jsoncrack-react nodenext declarations", () => {
  it("emits ES module declarations that resolve cleanly under moduleResolution nodenext", () => {
    const outDir = mkdtempSync(join(tmpdir(), "jsoncrack-dts-"));
    const consumerDir = mkdtempSync(join(tmpdir(), "jsoncrack-consumer-"));

    try {
      const configPath = join(pkgRoot, "tsconfig.build.json");
      const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
      const parsed = ts.parseJsonConfigFileContent(
        configFile.config,
        ts.sys,
        pkgRoot,
        { outDir, declarationMap: false },
        configPath
      );

      const emitProgram = ts.createProgram(parsed.fileNames, parsed.options);
      const emitResult = emitProgram.emit();
      expect(emitResult.emitSkipped).toBe(false);

      writeFileSync(
        join(consumerDir, "package.json"),
        JSON.stringify({ private: true, type: "module" })
      );

      const consumerNodeModules = join(consumerDir, "node_modules");
      mkdirSync(consumerNodeModules, { recursive: true });
      symlinkSync(
        join(pkgRoot, "node_modules", "react"),
        join(consumerNodeModules, "react"),
        "junction"
      );
      symlinkSync(
        join(pkgRoot, "node_modules", "@types"),
        join(consumerNodeModules, "@types"),
        "junction"
      );
      symlinkSync(
        join(pkgRoot, "node_modules", "jsonc-parser"),
        join(consumerNodeModules, "jsonc-parser"),
        "junction"
      );

      const fakePkgDir = join(consumerNodeModules, "jsoncrack-react");
      mkdirSync(fakePkgDir, { recursive: true });
      writeFileSync(
        join(fakePkgDir, "package.json"),
        JSON.stringify({
          name: "jsoncrack-react",
          version: "1.0.5",
          type: "module",
          types: "./dist/index.d.ts",
          exports: {
            ".": {
              types: "./dist/index.d.ts",
              import: "./dist/index.js",
            },
          },
        })
      );
      symlinkSync(outDir, join(fakePkgDir, "dist"), "junction");

      const reproFile = join(consumerDir, "repro.tsx");
      writeFileSync(
        reproFile,
        [
          'import { JSONCrack, parseGraph, type JSONCrackProps } from "jsoncrack-react";',
          "parseGraph(123);",
          'export const badProps: JSONCrackProps = "not-props";',
          'export const el = <JSONCrack json={{ a: 1 }} nonexistentProp="oops" />;',
        ].join("\n")
      );

      const consumerOptions: ts.CompilerOptions = {
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
        jsx: ts.JsxEmit.ReactJSX,
        strict: true,
        skipLibCheck: true,
        types: [],
        noEmit: true,
      };

      const consumerProgram = ts.createProgram([reproFile], consumerOptions);
      const diagnostics = ts.getPreEmitDiagnostics(
        consumerProgram,
        consumerProgram.getSourceFile(reproFile)
      );
      const codes = diagnostics.map(d => d.code);

      // Exports must NOT silently degrade to `any`; all three invalid usages must fail typechecking.
      expect(codes).toContain(2345);
      expect(codes).toContain(2322);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
      rmSync(consumerDir, { recursive: true, force: true });
    }
  });
});
