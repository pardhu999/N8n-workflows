const WORKFLOWS = {
  bgv: { path: "ai fraud", formId: "bgvForm", outId: "bgvOutput" },
  cost: { path: "Auto", formId: "costForm", outId: "costOutput" },
  birthday: {
    path: "birthday and aniversieries",
    formId: "birthdayForm",
    outId: "birthdayOutput",
  },
  fraud: { path: "fraud3", formId: "fraudForm", outId: "fraudOutput" },
};

const baseUrlInput = document.getElementById("baseUrl");
const storedBaseUrl = localStorage.getItem("n8n_base_url");
if (storedBaseUrl) {
  baseUrlInput.value = storedBaseUrl;
}

baseUrlInput.addEventListener("change", () => {
  localStorage.setItem("n8n_base_url", baseUrlInput.value.trim());
});

function buildWebhookUrl(pathName) {
  const base = baseUrlInput.value.trim().replace(/\/$/, "");
  if (!base) {
    throw new Error("Please set n8n base URL first.");
  }
  return `${base}/${pathName}`;
}

function setOutput(outputElement, content, isError = false) {
  outputElement.style.color = isError ? "#fca5a5" : "#86efac";
  outputElement.textContent = content;
}

async function handleSubmit(event, workflow) {
  event.preventDefault();

  const form = event.currentTarget;
  const output = document.getElementById(workflow.outId);
  const button = form.querySelector("button[type='submit']");
  const formData = new FormData(form);

  if (![...formData.keys()].length) {
    setOutput(output, "Please choose a file.", true);
    return;
  }

  let url;
  try {
    url = buildWebhookUrl(workflow.path);
  } catch (error) {
    setOutput(output, error.message, true);
    return;
  }

  button.disabled = true;
  setOutput(output, "Running workflow...");

  try {
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    const rawText = await response.text();
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = rawText;
    }

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status} ${response.statusText}\n${JSON.stringify(
          parsed,
          null,
          2
        )}`
      );
    }

    setOutput(output, `Success\n${JSON.stringify(parsed, null, 2)}`);
  } catch (error) {
    setOutput(output, error.message || "Request failed.", true);
  } finally {
    button.disabled = false;
  }
}

Object.values(WORKFLOWS).forEach((workflow) => {
  const form = document.getElementById(workflow.formId);
  form.addEventListener("submit", (event) => handleSubmit(event, workflow));
});
