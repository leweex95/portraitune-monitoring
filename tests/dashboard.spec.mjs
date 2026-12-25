import { expect, test } from "@playwright/test";

const metricNames = [
  "facial_embedding_similarity",
  "human_identity_preservation",
  "identity_rejection_rate",
  "visual_artifact_rate",
  "instruction_adherence",
  "blind_enhancement_preference_rate",
  "output_quality_variance",
  "accepted_generation_rate",
  "inter_evaluator_agreement",
  "false_acceptance_rate",
  "false_rejection_rate",
  "cost_per_accepted_image",
  "execution_latency",
  "provider_reliability",
  "observed_model_drift",
];

const metrics = metricNames.map((name, index) => ({
  schema_version: "1.0",
  name,
  value: index === 0 ? 0.91 : null,
  status: index === 0 ? "provisional" : "unavailable",
  unit: index === 0 ? "similarity" : "rate",
  numerator: null,
  denominator: 0,
  observations: index === 0 ? 1 : 0,
  subjects: index === 0 ? 1 : 0,
  interval_low: null,
  interval_high: null,
  confidence_level: 0.95,
  statistical_unit: "subject_group",
  definition: "Fixture-only monitoring mechanics; not empirical quality evidence.",
  limitation: index === 0 ? "Fixture-based correctness only." : "No qualifying evidence is recorded.",
}));

const dashboard = {
  schema_version: "1.0",
  coverage: {
    manifests: 1,
    samples: 1,
    development_subjects: 0,
    calibration_subjects: 1,
    held_out_subjects: 0,
    independent_generations: 0,
    cached_executions: 0,
    fixture_generations: 1,
    reviewed_subjects: 0,
    evidence_sufficiency: "insufficient",
    missing_evidence: ["20 reviewed calibration subject groups", "live-only evidence; fixture records are provisional"],
  },
  calibration: {
    schema_version: "1.0",
    status: "blocked",
    threshold: null,
    calibration_subjects: 0,
    calibration_preserved_subjects: 0,
    calibration_drift_subjects: 0,
    held_out_subjects: 0,
    held_out_balanced_accuracy: null,
    held_out_balanced_accuracy_interval_low: null,
    held_out_balanced_accuracy_interval_high: null,
    held_out_false_acceptance_rate: null,
    held_out_false_rejection_rate: null,
    limitation: "Fixture results validate calibration mechanics only; empirical calibration requires live execution records and actual human-reviewed references.",
  },
  metrics,
  providers: [{
    provider: "openai",
    requested_model: "fixture-generator",
    served_models: [],
    executions: 1,
    failures: 0,
    reliability: 1,
    latency_ms_mean: null,
    input_tokens: null,
    output_tokens: null,
    cost_usd: null,
    evidence_status: "provisional",
  }, {
    provider: "gemini",
    requested_model: "fixture-evaluator",
    served_models: [],
    executions: 2,
    failures: 1,
    reliability: 0.5,
    latency_ms_mean: null,
    input_tokens: null,
    output_tokens: null,
    cost_usd: null,
    evidence_status: "provisional",
  }],
  executions: [{
    execution_id: "fixture-execution",
    status: "completed",
    operation: "edit",
    provider: "openai",
    requested_model: "fixture-generator",
    created_at: "2026-01-01T00:00:00Z",
    task_count: 1,
    completed_count: 1,
    error_code: null,
  }, {
    execution_id: "failed-fixture-execution",
    status: "failed",
    operation: "edit",
    provider: "gemini",
    requested_model: "fixture-evaluator",
    created_at: "2026-01-01T00:00:02Z",
    task_count: 1,
    completed_count: 0,
    error_code: "timeout",
  }],
  experiments: [{
    experiment_id: "fixture-experiment",
    benchmark_id: "fixture-benchmark",
    manifest_version: 1,
    champion_configuration_id: "champion",
    challenger_configuration_id: "challenger",
    max_generations: 1,
    max_inferences: 1,
    max_spend_usd: "0.0100",
    minimum_subjects: 20,
    state: "insufficient_evidence",
    reason: "Fixture evidence cannot authorize promotion.",
    approved_by: null,
    paired_calibration_subjects: 0,
    paired_held_out_subjects: 0,
    criteria: [{
      name: "identity_preservation",
      champion_value: null,
      challenger_value: null,
      difference: null,
      interval_low: null,
      interval_high: null,
      status: "insufficient_evidence",
      definition: "Requires independently reviewed paired subject groups.",
    }],
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  }],
  promotion_history: [{
    schema_version: "1.0",
    event_id: "fixture-promotion-event",
    created_at: "2026-01-01T00:00:03Z",
    action: "promote",
    configuration_id: "challenger",
    previous_configuration_id: "champion",
    approved_by: "fixture-reviewer",
    experiment_id: "fixture-experiment",
  }, {
    schema_version: "1.0",
    event_id: "fixture-rollback-event",
    created_at: "2026-01-01T00:00:04Z",
    action: "rollback",
    configuration_id: "champion",
    previous_configuration_id: "challenger",
    approved_by: "fixture-reviewer",
    experiment_id: "fixture-experiment",
  }],
  active_configuration_id: null,
};

const emptyDashboard = {
  ...dashboard,
  coverage: {
    ...dashboard.coverage,
    manifests: 0,
    samples: 0,
    calibration_subjects: 0,
    fixture_generations: 0,
    reviewed_subjects: 0,
    evidence_sufficiency: "unavailable",
    missing_evidence: ["No benchmark evidence has been registered."],
  },
  calibration: {
    ...dashboard.calibration,
    status: "unavailable",
    limitation: "No calibration evidence is available.",
  },
  metrics: metrics.map((metric) => ({
    ...metric,
    value: null,
    status: "unavailable",
    denominator: 0,
    observations: 0,
    subjects: 0,
    limitation: "No qualifying evidence is recorded.",
  })),
  providers: [],
  executions: [],
  experiments: [],
  promotion_history: [],
};

test("renders canonical monitoring evidence and keeps fixtures explicitly provisional", async ({ page }) => {
  const requests = [];
  await page.route("http://127.0.0.1:8765/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    requests.push(url.pathname);
    if (url.pathname === "/api/v1/evaluation/dashboard") {
      await route.fulfill({ json: dashboard });
    } else if (url.pathname === "/api/v1/evaluation/manifests") {
      await route.fulfill({
        json: {
          schema_version: "1.0",
          manifests: [{
            benchmark_id: "fixture-benchmark",
            version: 1,
            created_at: "2026-01-01T00:00:00Z",
            content_sha256: "a".repeat(64),
            sample_count: 1,
            configuration_ids: ["fixture-config"],
          }],
        },
      });
    } else {
      await route.fulfill({ status: 404, json: { message: "Not found" } });
    }
  });

  await page.goto("/");
  await expect(page.locator("#api-status")).toContainText("Connected");
  await expect(page.locator("#fixture-warning")).toBeVisible();
  await expect(page.locator("#sufficiency")).toHaveText("insufficient");
  await expect(page.locator("#calibration-status")).toHaveText("blocked");
  await expect(page.locator("#calibration-limitation")).toContainText("Fixture results validate calibration mechanics only");
  await expect(page.locator("#metric-grid .metric-card")).toHaveCount(15);
  await expect(page.locator("#metric-grid")).toContainText("provisional");
  await expect(page.locator("#metric-grid")).toContainText("cost per accepted image");
  await expect(page.locator("#metric-grid")).toContainText("provider reliability");
  await expect(page.locator("#metric-grid")).toContainText("observed model drift");
  await expect(page.locator("#provider-list")).toContainText("2 total · 1 failed");
  await expect(page.locator("#execution-list")).toContainText("failed");
  await expect(page.locator("#execution-list")).toContainText("timeout");
  await expect(page.locator("#experiment-list")).toContainText("insufficient evidence");
  await expect(page.locator("#experiment-list")).toContainText("Fixture evidence cannot authorize promotion.");
  await expect(page.locator("#promotion-list")).toContainText("promote");
  await expect(page.locator("#promotion-list")).toContainText("rollback");
  await expect(page.getByRole("button", { name: /promote/i })).toHaveCount(0);
  expect(requests).toEqual([
    "/api/v1/evaluation/dashboard",
    "/api/v1/evaluation/manifests",
  ]);
});

test("renders the compatible core fixture API with no stored evidence", async ({ page }) => {
  await page.route("http://127.0.0.1:4174/", async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const headers = response.headers();
    headers["content-security-policy"] = headers["content-security-policy"].replace(
      ":8765",
      ":8767",
    );
    await route.fulfill({
      response,
      headers,
      body: html.replace(
        "http://127.0.0.1:8765/api/v1",
        "http://127.0.0.1:8767/api/v1",
      ),
    });
  });

  await page.goto("/");
  await expect(page.locator("#api-status")).toContainText("Connected");
  await expect(page.locator("#fixture-warning")).toBeHidden();
  await expect(page.locator("#sufficiency")).toHaveText("unavailable");
  await expect(page.locator("#calibration-status")).toHaveText("unavailable");
  await expect(page.locator("#manifest-list")).toContainText(
    "No benchmark manifests are registered.",
  );
  await expect(page.locator("#metric-grid .metric-card")).toHaveCount(15);
  await expect(page.locator("#metric-grid")).toContainText("Unavailable");
  await expect(page.locator("#provider-list")).toContainText(
    "No provider executions are recorded.",
  );
  await expect(page.locator("#execution-list")).toContainText(
    "No recent executions are recorded.",
  );
  await expect(page.locator("#experiment-list")).toContainText(
    "No experiments are registered.",
  );
});

test("shows loading and explicit empty-evidence states", async ({ page }) => {
  let releaseDashboard;
  const dashboardGate = new Promise((resolve) => {
    releaseDashboard = resolve;
  });
  await page.route("http://127.0.0.1:8765/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/evaluation/dashboard") {
      await dashboardGate;
      await route.fulfill({ json: emptyDashboard });
    } else if (url.pathname === "/api/v1/evaluation/manifests") {
      await route.fulfill({ json: { schema_version: "1.0", manifests: [] } });
    } else {
      await route.fulfill({ status: 404, json: { message: "Not found" } });
    }
  });

  await page.goto("/");
  await expect(page.locator("#api-status")).toHaveText("Loading evaluation dashboard…");
  await expect(page.getByRole("button", { name: "Refresh" })).toBeDisabled();
  releaseDashboard();
  await expect(page.locator("#api-status")).toContainText("Connected");
  await expect(page.locator("#fixture-warning")).toBeHidden();
  await expect(page.locator("#sufficiency")).toHaveText("unavailable");
  await expect(page.locator("#calibration-status")).toHaveText("unavailable");
  await expect(page.locator("#missing-evidence")).toContainText(
    "No benchmark evidence has been registered.",
  );
  await expect(page.locator("#manifest-list")).toContainText(
    "No benchmark manifests are registered.",
  );
  await expect(page.locator("#provider-list")).toContainText(
    "No provider executions are recorded.",
  );
  await expect(page.locator("#execution-list")).toContainText(
    "No recent executions are recorded.",
  );
  await expect(page.locator("#experiment-list")).toContainText(
    "No experiments are registered.",
  );
  await expect(page.locator("#promotion-list")).toContainText(
    "No promotion or rollback events are recorded.",
  );
  await expect(page.locator("#metric-grid")).toContainText("Unavailable");
  await expect(page.getByRole("button", { name: "Refresh" })).toBeEnabled();
});

test("shows core errors and leaves refresh available", async ({ page }) => {
  await page.route("http://127.0.0.1:8765/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/evaluation/dashboard") {
      await route.fulfill({
        status: 503,
        json: { message: "core unavailable" },
      });
    } else {
      await route.fulfill({ json: { schema_version: "1.0", manifests: [] } });
    }
  });

  await page.goto("/");
  await expect(page.locator("#api-status")).toHaveText(
    "Dashboard unavailable: core unavailable",
  );
  await expect(page.locator("#api-status")).toHaveClass(/notice-caution/);
  await expect(page.locator("#announcements")).toHaveText(
    "Monitoring dashboard refresh failed.",
  );
  await expect(page.getByRole("button", { name: "Refresh" })).toBeEnabled();
});
