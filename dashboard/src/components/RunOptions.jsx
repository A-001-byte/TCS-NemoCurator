import { useEffect } from "react";

export default function RunOptions({ options, onChange, capabilities, disabled = false }) {
  // The optional quality model (PyTorch + transformers) may not be installed on the server: then it cannot be chosen.
  const modelMissing = capabilities?.quality_model_available === false;
  const modelEnabled = options.quality_signal === "model" && !modelMissing;
  const gpuUnavailable = capabilities?.cuda_available === false;

  useEffect(() => {
    if (modelMissing && options.quality_signal === "model") onChange({ ...options, quality_signal: "off", device: "auto" });
  }, [modelMissing, options, onChange]);

  return (
    <div className="run-options">
      <label className="run-option">
        <span>Quality labels</span>
        <select
          value={modelEnabled ? "model" : "off"}
          disabled={disabled}
          onChange={(event) => onChange({
            ...options,
            quality_signal: event.target.value,
            device: event.target.value === "off" ? "auto" : options.device,
          })}
        >
          <option value="off">Off — standard run (default)</option>
          <option value="model" disabled={modelMissing}>
            {modelMissing ? "On — model not installed on this server" : "On — add model labels"}
          </option>
        </select>
      </label>

      <label className="run-option">
        <span>Model device</span>
        <select
          value={options.device}
          disabled={disabled || !modelEnabled}
          onChange={(event) => onChange({ ...options, device: event.target.value })}
        >
          <option value="auto">Auto (default)</option>
          <option value="cpu">CPU</option>
          <option value="cuda" disabled={gpuUnavailable}>GPU (CUDA)</option>
        </select>
      </label>

      <p className="cell-sub run-option-help">
        {modelMissing
          ? "Standard run: regex + spaCy PII. The optional quality model is not installed on this server (pip install -r requirements-ml.txt), so labels stay off."
          : !modelEnabled
          ? "Standard run: regex + spaCy PII, no quality model. Turn on labels to choose a model device."
          : gpuUnavailable
            ? "No CUDA GPU is available to this server. Auto will use the CPU."
            : capabilities?.gpu_name
              ? `GPU available: ${capabilities.gpu_name}. Auto uses it when available.`
              : "Auto checks this server for a CUDA GPU. GPU requires CUDA-enabled PyTorch."}
        {" "}PII always uses regex + spaCy.
      </p>
    </div>
  );
}
