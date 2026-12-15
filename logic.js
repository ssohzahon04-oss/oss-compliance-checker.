const licenseInfo = detectLicense(licenseText);
  const hasLicenseFile = normalizedFiles.includes("license")  normalizedFiles.includes("license.md")  normalizedFiles.includes("license.txt");
  const hasSecurityFile = normalizedFiles.includes("security.md");
  const hasContributingFile = normalizedFiles.includes("contributing.md");
  const hasReadmeFile = normalizedFiles.includes("readme.md");

  const warnings = [];
  if (!hasLicenseFile || licenseInfo.license === "No License") {
    warnings.push("Missing valid LICENSE file (Not Open Source).");
  }
  if (!hasSecurityFile) {
    warnings.push("Missing SECURITY.md vulnerability disclosure policy (2026 CRA readiness).");
  }
  if (!hasContributingFile) {
    warnings.push("Missing CONTRIBUTING.md guidelines for external contributors.");
  }
  if (!hasReadmeFile) {
    warnings.push("Missing README.md setup and usage documentation.");
  }

  let score = 100;
  if (!hasLicenseFile || licenseInfo.license === "No License") score -= 40;
  if (licenseInfo.riskLevel === "High" && hasLicenseFile) score -= 25;
  if (licenseInfo.riskLevel === "Medium") score -= 10;
  if (!hasSecurityFile) score -= 20;
  if (!hasContributingFile) score -= 15;
  if (!hasReadmeFile) score -= 15;
  score = Math.max(0, score);

  const sbom = {
    bomFormat: "CycloneDX-Minimal",
    specVersion: "1.5",
    timestamp: "2026-12-15T00:00:00Z",
    component: {
      name: repoName.trim(),
      type: "application",
      licenses: [{ id: licenseInfo.license }]
    }
  };

  return {
    repoName: repoName.trim(),
    licenseInfo,
    checklist: {
      LICENSE: hasLicenseFile,
      "SECURITY.md": hasSecurityFile,
      "CONTRIBUTING.md": hasContributingFile,
      "README.md": hasReadmeFile
    },
    score,
    warnings,
    sbom
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateInput, detectLicense, analyzeRepository };
}
