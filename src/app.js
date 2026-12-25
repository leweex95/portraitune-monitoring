const API_BASE = document.querySelector('meta[name="portraitune-api"]').content;
const byId = (id) => document.getElementById(id);

function text(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = value == null ? "" : String(value);
  return node;
}

async function api(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  const contentType = response.headers.get("content-type") || "";
  const value = contentType.includes("application/json") ? await response.json() : null;
  if (!response.ok) {
    throw new Error(value?.message || `Local core returned ${response.status}`);
  }
  return value;
}

function statusPill(status) {
  const label = String(status || "unavailable").replaceAll("_", " ");
  const pill = text("span", `status-pill status-${label.replaceAll(" ", "-")}`, label);
  return pill;
}

function formatValue(value, unit) {
  if (value == null) return "Unavailable";
  const rendered = typeof value === "number" ? value.toLocaleString(undefined, {
    maximumFractionDigits: 4,
  }) : String(value);
  return unit ? `${rendered} ${unit}` : rendered;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "—" : date.toLocaleString();
}

function renderCoverage(coverage) {
  const values = [
    ["Manifests", coverage.manifests],
    ["Samples", coverage.samples],
    ["Development subjects", coverage.development_subjects],
    ["Calibration subjects", coverage.calibration_subjects],
    ["Held-out subjects", coverage.held_out_subjects],
    ["Independent generations", coverage.independent_generations],
    ["Cached executions", coverage.cached_executions],
    ["Fixture generations", coverage.fixture_generations],
    ["Reviewed subjects", coverage.reviewed_subjects],
  ];
  const grid = byId("coverage-grid");
  grid.replaceChildren();
  for (const [label, value] of values) {
    grid.append(text("dt", "", label), text("dd", "", value));
  }
  const status = byId("sufficiency");
  const sufficiency = statusPill(coverage.evidence_sufficiency);
  sufficiency.id = "sufficiency";
  status.replaceWith(sufficiency);
  byId("fixture-warning").hidden = coverage.fixture_generations === 0;
  const missing = byId("missing-evidence");
  missing.replaceChildren();
  if (coverage.missing_evidence.length) {
    for (const item of coverage.missing_evidence) missing.append(text("li", "", item));
  } else {
    missing.append(text("li", "empty", "No missing-evidence flags reported by core."));
  }
}

function renderCalibration(calibration) {
  const status = byId("calibration-status");
  const calibrationStatus = statusPill(calibration.status);
  calibrationStatus.id = "calibration-status";
  status.replaceWith(calibrationStatus);
  byId("calibration-limitation").textContent = calibration.limitation;
  const values = [
    ["Threshold", formatValue(calibration.threshold, null)],
    ["Calibration subjects", calibration.calibration_subjects],
    ["Preserved subjects", calibration.calibration_preserved_subjects],
    ["Drift subjects", calibration.calibration_drift_subjects],
    ["Held-out subjects", calibration.held_out_subjects],
    ["Held-out balanced accuracy", formatValue(calibration.held_out_balanced_accuracy, null)],
    ["False acceptance rate", formatValue(calibration.held_out_false_acceptance_rate, null)],
    ["False rejection rate", formatValue(calibration.held_out_false_rejection_rate, null)],
  ];
  const grid = byId("calibration-grid");
  grid.replaceChildren();
  for (const [label, value] of values) {
    grid.append(text("dt", "", label), text("dd", "", value));
  }
}

function renderManifests(manifests) {
  const container = byId("manifest-list");
  container.replaceChildren(text("h3", "", "Registered manifests"));
  if (!manifests.length) {
    container.append(text("p", "empty", "No benchmark manifests are registered."));
    return;
  }
  const list = document.createElement("ul");
  for (const manifest of manifests) {
    list.append(text(
      "li",
      "",
      `${manifest.benchmark_id} · version ${manifest.version} · ${manifest.sample_count} samples`,
    ));
  }
  container.append(list);
}

function renderMetrics(metrics) {
  const grid = byId("metric-grid");
  grid.replaceChildren();
  for (const metric of metrics) {
    const card = document.createElement("article");
    card.className = "metric-card";
    const heading = document.createElement("div");
    heading.className = "metric-heading";
    heading.append(text("h3", "", metric.name.replaceAll("_", " ")), statusPill(metric.status));
    card.append(
      heading,
      text("p", "metric-value", formatValue(metric.value, metric.unit)),
      text(
        "p",
        "metric-sample",
        `${metric.observations} observations · ${metric.subjects} subjects · denominator ${metric.denominator}`,
      ),
      text("p", "metric-definition", metric.definition),
    );
    if (metric.interval_low != null && metric.interval_high != null) {
      card.append(text(
        "p",
        "metric-interval",
        `Interval (${metric.confidence_level ?? "unspecified"}): ${formatValue(metric.interval_low, metric.unit)} to ${formatValue(metric.interval_high, metric.unit)}`,
      ));
    }
    if (metric.limitation) card.append(text("p", "notice notice-caution", metric.limitation));
    grid.append(card);
  }
}

function renderTable(containerId, columns, rows, emptyMessage) {
  const container = byId(containerId);
  container.replaceChildren();
  if (!rows.length) {
    container.append(text("p", "empty", emptyMessage));
    return;
  }
  const table = document.createElement("table");
  const head = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const column of columns) headerRow.append(text("th", "", column.label));
  head.append(headerRow);
  const body = document.createElement("tbody");
  for (const row of rows) {
    const tr = document.createElement("tr");
    for (const column of columns) {
      const cell = document.createElement("td");
      const value = column.value(row);
      if (value instanceof Node) cell.append(value);
      else cell.textContent = value == null ? "—" : String(value);
      tr.append(cell);
    }
    body.append(tr);
  }
  table.append(head, body);
  container.append(table);
}

function renderProviders(providers) {
  renderTable("provider-list", [
    { label: "Provider / requested model", value: (row) => `${row.provider} · ${row.requested_model}` },
    { label: "Executions", value: (row) => `${row.executions} total · ${row.failures} failed` },
    { label: "Reliability", value: (row) => formatValue(row.reliability, null) },
    { label: "Mean latency", value: (row) => formatValue(row.latency_ms_mean, "ms") },
    { label: "Cost", value: (row) => formatValue(row.cost_usd, "USD") },
    { label: "Evidence", value: (row) => statusPill(row.evidence_status) },
  ], providers, "No provider executions are recorded.");
}

function renderExecutions(executions) {
  renderTable("execution-list", [
    { label: "Created", value: (row) => formatDate(row.created_at) },
    { label: "Operation", value: (row) => row.operation },
    { label: "Provider / model", value: (row) => `${row.provider} · ${row.requested_model}` },
    { label: "State", value: (row) => statusPill(row.status) },
    { label: "Tasks", value: (row) => `${row.completed_count} / ${row.task_count} completed` },
    { label: "Error code", value: (row) => row.error_code || "—" },
  ], executions, "No recent executions are recorded.");
}

function renderExperiments(experiments) {
  const container = byId("experiment-list");
  container.replaceChildren();
  if (!experiments.length) {
    container.append(text("p", "empty", "No experiments are registered."));
    return;
  }
  for (const experiment of experiments) {
    const card = document.createElement("article");
    card.className = "experiment-card";
    const heading = document.createElement("div");
    heading.className = "metric-heading";
    heading.append(text("h3", "", experiment.experiment_id), statusPill(experiment.state));
    card.append(
      heading,
      text(
        "p",
        "",
        `${experiment.champion_configuration_id} → ${experiment.challenger_configuration_id} · ${experiment.benchmark_id}@${experiment.manifest_version}`,
      ),
      text("p", "", experiment.reason),
      text(
        "p",
        "metric-sample",
        `${experiment.paired_calibration_subjects} paired calibration subjects · ${experiment.paired_held_out_subjects} paired held-out subjects`,
      ),
    );
    if (experiment.criteria?.length) {
      const criteria = document.createElement("ul");
      criteria.className = "criteria-list";
      for (const criterion of experiment.criteria) {
        const detail = criterion.difference == null
          ? criterion.status.replaceAll("_", " ")
          : `${criterion.status.replaceAll("_", " ")} · difference ${formatValue(criterion.difference, null)}`;
        criteria.append(text(
          "li",
          "",
          `${criterion.name.replaceAll("_", " ")}: ${detail}`,
        ));
      }
      card.append(criteria);
    } else {
      card.append(text("p", "hint", "No paired evaluation criteria are available."));
    }
    container.append(card);
  }
}

function renderDashboard(dashboard, manifests) {
  renderCoverage(dashboard.coverage);
  renderCalibration(dashboard.calibration);
  renderManifests(manifests);
  renderMetrics(dashboard.metrics);
  renderProviders(dashboard.providers);
  renderExecutions(dashboard.executions);
  renderExperiments(dashboard.experiments);
  renderTable("promotion-list", [
    { label: "Created", value: (row) => formatDate(row.created_at) },
    { label: "Action", value: (row) => row.action },
    { label: "Configuration", value: (row) => row.configuration_id },
    { label: "Previous", value: (row) => row.previous_configuration_id || "—" },
    { label: "Approved by", value: (row) => row.approved_by },
    { label: "Experiment", value: (row) => row.experiment_id },
  ], dashboard.promotion_history, "No promotion or rollback events are recorded.");
}

async function refresh() {
  const button = byId("refresh-button");
  button.disabled = true;
  byId("api-status").textContent = "Loading evaluation dashboard…";
  try {
    const [dashboard, manifestResponse] = await Promise.all([
      api("/evaluation/dashboard"),
      api("/evaluation/manifests"),
    ]);
    renderDashboard(dashboard, manifestResponse.manifests || []);
    byId("api-status").textContent = `Connected · refreshed ${new Date().toLocaleTimeString()}.`;
    byId("api-status").classList.remove("notice-caution");
    byId("announcements").textContent = "Monitoring dashboard refreshed.";
  } catch (error) {
    byId("api-status").textContent = `Dashboard unavailable: ${error.message}`;
    byId("api-status").classList.add("notice-caution");
    byId("announcements").textContent = "Monitoring dashboard refresh failed.";
  } finally {
    button.disabled = false;
  }
}

byId("refresh-button").addEventListener("click", refresh);
refresh();
