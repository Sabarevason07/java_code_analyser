// ✅ server.js — Node 20+ (ESM) backend for JavaParser Analyzer

import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";

// ✅ Proper __dirname handling for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.text({ limit: "10mb" })); // support large code files

// ✅ Read JAR dependencies
const depsDir = path.join(__dirname, "target", "dependency");
let jars = [];
try {
  if (fs.existsSync(depsDir)) {
    jars = fs
      .readdirSync(depsDir)
      .filter((f) => f.endsWith(".jar"))
      .map((f) => path.join(depsDir, f));
  } else {
    console.warn("⚠️ Dependency directory not found:", depsDir);
  }
} catch (err) {
  console.error("❌ Failed to read dependency folder:", err.message);
}

// ✅ Build Java classpath (semicolon on Windows, colon on Linux/Mac)
const separator = process.platform === "win32" ? ";" : ":";
const classpath = [
  ...jars,
  path.join(__dirname, "target", "classes"),
].join(separator);

// ✅ Root route (fixes your 404 error)
app.get("/", (req, res) => {
  res.send("✅ Java Analyzer backend is running!");
});

// ✅ Analyzer endpoint
app.post("/analyze", (req, res) => {
  const code = req.body;
  if (!code || !code.trim()) {
    return res.status(400).json({ error: "No Java code provided." });
  }

  // ✅ Spawn the Java analyzer
  const javaProcess = spawn("java", ["-cp", classpath, "Analyzer"]);

  let output = "";
  let error = "";

  javaProcess.stdout.on("data", (data) => {
    output += data.toString();
  });

  javaProcess.stderr.on("data", (data) => {
    error += data.toString();
  });

  javaProcess.on("close", (exitCode) => {
    if (exitCode !== 0 || error.trim()) {
      console.error("❌ Java analyzer error:", error);
      return res.status(500).json({ error: error || "Analysis failed." });
    }

    try {
      const result = JSON.parse(output);
      res.json(result);
    } catch (parseErr) {
      console.error("❌ Invalid analyzer output:", output);
      res.status(500).json({ error: "Invalid analyzer output", raw: output });
    }
  });

  javaProcess.stdin.write(code);
  javaProcess.stdin.end();
});

const PORT = 4000;
app.listen(PORT, () =>
  console.log(`🚀 Java Analyzer backend running at http://localhost:${PORT}`)
);
