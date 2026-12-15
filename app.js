document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("checkerForm");
  const repoInput = document.getElementById("repoName");
  const licenseTextarea = document.getElementById("licenseText");
  const errorAlert = document.getElementById("errorAlert");
  const emptyState = document.getElementById("emptyState");
  const resultSection = document.getElementById("resultSection");

  document.getElementById("sampleMitBtn").addEventListener("click", () => {
    repoInput.value = "example-org/open-tool";
    licenseTextarea.value = "MIT License\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software...";
  });

  document.getElementById("sampleBslBtn").addEventListener("click", () => {
    repoInput.value = "vendor-corp/cloud-engine";
    licenseTextarea.value = "Business Source License 1.1 (BSL 1.1)\n\nLimitation: Production use requires a commercial agreement.";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    errorAlert.classList.add("d-none");

    const checkedFiles = Array.from(document.querySelectorAll(".file-check:checked")).map((el) => el.value);

    try {
      const report = analyzeRepository({
        repoName: repoInput.value,
        licenseText: licenseTextarea.value,
        files: checkedFiles
      });

      emptyState.classList.add("d-none");
      resultSection.classList.remove("d-none");

      document.getElementById("detectedLicense").textContent = ${report.licenseInfo.license} (${report.licenseInfo.category});
      document.getElementById("licenseSummary").textContent = report.licenseInfo.summary;

      const scoreBadge = document.getElementById("scoreBadge");
      scoreBadge.textContent = ${report.score}/100;
      scoreBadge.className = badge fs-5 ${report.score >= 80 ? "bg-success" : report.score >= 50 ? "bg-warning text-dark" : "bg-danger"};

      const warningsList = document.getElementById("warningsList");
      warningsList.innerHTML = "";
      if (report.warnings.length === 0) {
        warningsList.innerHTML = '<li class="list-group-item list-group-item-success">All key compliance checks passed!</li>';
      } else {
        report.warnings.forEach((w) => {
          const li = document.createElement("li");
          li.className = "list-group-item list-group-item-warning";
          li.textContent = w;
          warningsList.appendChild(li);
        });
      }

      document.getElementById("sbomOutput").textContent = JSON.stringify(report.sbom, null, 2);
    } catch (err) {
      errorAlert.textContent = err.message;
      errorAlert.classList.remove("d-none");
    }
  });

  document.getElementById("copySbomBtn").addEventListener("click", () => {
    const text = document.getElementById("sbomOutput").textContent;
    navigator.clipboard.writeText(text);
  });
});
