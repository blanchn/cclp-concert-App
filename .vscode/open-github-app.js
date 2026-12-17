const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const envMode = process.argv[2] || "exec"; // "exec" ou "dev"
const viewParam = process.argv[3] || "";  // ex. "?view=scan1" ou ""

const folderName = path.basename(process.cwd());
const repoName = (folderName.toLowerCase() === "playground3")
  ? "CCLP-Playground"
  : `CCLP-${folderName}-App`;

const baseUrl = `https://blanchn.github.io/cclp-concert-app/`;

// Si la vue demandée est scan1..scan5, ouvrir scan.html au lieu de index.html
const isScan = viewParam.startsWith("?view=scan");
const targetPage = isScan ? "scan.html" : "";

const queryParts = [];
if (viewParam) queryParts.push(viewParam.replace(/^\?/, ""));
if (envMode === "dev") queryParts.push("env=dev");

const fullUrl = baseUrl + targetPage + (queryParts.length ? "?" + queryParts.join("&") : "");

console.log(`🌐 Ouverture : ${fullUrl}`);

const openCmd = process.platform === "darwin"
  ? `open "${fullUrl}"`
  : process.platform === "win32"
    ? `start "" "${fullUrl}"`
    : `xdg-open "${fullUrl}"`;

exec(openCmd);
