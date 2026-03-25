const API_BASE = "http://127.0.0.1:8000";

const form = document.getElementById("analyze-form");
const latestResult = document.getElementById("latest-result");
const summary = document.getElementById("summary");
const resultsList = document.getElementById("results-list");
const refreshBtn = document.getElementById("refresh-btn");

async function analyzePost(event) {
  event.preventDefault();

  const payload = {
    platform: document.getElementById("platform").value.trim(),
    user: document.getElementById("user").value.trim() || null,
    text: document.getElementById("text").value.trim(),
  };

  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    latestResult.textContent = `Error: ${response.status}`;
    return;
  }

  const data = await response.json();
  latestResult.textContent = JSON.stringify(data, null, 2);
  document.getElementById("text").value = "";
  await loadResults();
}

function renderResults(data) {
  summary.innerHTML = `
    <strong>Total:</strong> ${data.total}<br>
    <strong>Positive:</strong> ${data.sentiment_counts.positive} |
    <strong>Neutral:</strong> ${data.sentiment_counts.neutral} |
    <strong>Negative:</strong> ${data.sentiment_counts.negative}
  `;

  resultsList.innerHTML = "";
  data.results
    .slice()
    .reverse()
    .forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${item.platform}</strong> ${item.user ? `(${item.user})` : ""}<br>
        ${item.text}<br>
        Sentiment: <strong>${item.sentiment_label}</strong> (polarity: ${item.polarity})
      `;
      resultsList.appendChild(li);
    });
}

async function loadResults() {
  const response = await fetch(`${API_BASE}/results`);
  if (!response.ok) {
    summary.textContent = `Could not load results (${response.status}).`;
    return;
  }
  const data = await response.json();
  renderResults(data);
}

form.addEventListener("submit", analyzePost);
refreshBtn.addEventListener("click", loadResults);

loadResults();
