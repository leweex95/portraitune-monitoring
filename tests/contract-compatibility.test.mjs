import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";

const coreDirectory = process.env.PORTRAITUNE_CORE_DIR;

test("monitoring fields remain compatible with canonical core v1 schemas", {
  skip: !coreDirectory,
}, async () => {
  const schemaRoot = resolve(coreDirectory, "schemas", "v1");
  const dashboard = JSON.parse(await readFile(
    resolve(schemaRoot, "evaluation-dashboard.schema.json"),
    "utf8",
  ));
  const metric = dashboard.$defs.MetricResultContract;
  const coverage = dashboard.$defs.EvaluationCoverageContract;
  const calibration = dashboard.$defs.CalibrationSummaryContract;

  for (const field of [
    "coverage",
    "calibration",
    "metrics",
    "providers",
    "executions",
    "experiments",
    "promotion_history",
  ]) {
    assert.ok(field in dashboard.properties, `dashboard field ${field} exists`);
  }
  assert.equal(dashboard.properties.metrics.minItems, 15);
  assert.equal(dashboard.properties.metrics.maxItems, 15);
  assert.deepEqual(metric.properties.status.enum, [
    "measured", "estimated", "provisional", "unavailable",
  ]);
  assert.ok("fixture_generations" in coverage.properties);
  assert.ok("evidence_sufficiency" in coverage.properties);
  assert.deepEqual(calibration.properties.status.enum, [
    "empirical", "blocked", "unavailable",
  ]);
});
