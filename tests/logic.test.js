const test = require("node:test");
const assert = require("node:assert/strict");
const { validateInput, detectLicense, analyzeRepository } = require("../logic.js");

test("1. Normal case: detects permissive MIT license correctly", () => {
  const res = detectLicense("MIT License\nPermission is hereby granted, free of charge...");
  assert.equal(res.license, "MIT");
  assert.equal(res.category, "Permissive");
  assert.equal(res.riskLevel, "Low");
});

test("2. Normal case: detects restrictive Source Available BSL 1.1 license", () => {
  const res = detectLicense("Business Source License 1.1 (BSL 1.1)");
  assert.equal(res.license, "BSL 1.1");
  assert.equal(res.category, "Source Available");
  assert.equal(res.riskLevel, "Medium");
});

test("3. Normal case: full compliance score (100) when all files and MIT license are present", () => {
  const report = analyzeRepository({
    repoName: "student/oss-tool",
    licenseText: "MIT License\nPermission is hereby granted, free of charge",
    files: ["LICENSE", "README.md", "SECURITY.md", "CONTRIBUTING.md"]
  });
  assert.equal(report.score, 100);
  assert.equal(report.warnings.length, 0);
  assert.equal(report.sbom.component.licenses[0].id, "MIT");
});

test("4. Edge case: empty license text returns No License with High risk", () => {
  const res = detectLicense("   ");
  assert.equal(res.license, "No License");
  assert.equal(res.riskLevel, "High");
});

test("5. Edge case: missing SECURITY.md and CONTRIBUTING.md reduces score and adds warnings", () => {
  const report = analyzeRepository({
    repoName: "https://github.com",
    licenseText: "Apache License, Version 2.0",
    files: ["LICENSE", "README.md"]
  });
  assert.equal(report.score, 65);
  assert.equal(report.warnings.length, 2);
});

test("6. Bad input: rejects empty or malformed repository names", () => {
  const emptyCheck = validateInput("");
  assert.equal(emptyCheck.valid, false);

  assert.throws(() => {
    analyzeRepository({ repoName: "invalid repo name with spaces!", licenseText: "MIT License", files: [] });
  }, /Invalid repository name/);
});
