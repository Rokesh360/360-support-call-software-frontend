import { Select } from "antd";
import { DISPOSITIONS, FILTERABLE_VIEWS, VIEWS } from "./constants";

export default function OutcomeFilter({ view, value, onChange }) {
  const filterable = FILTERABLE_VIEWS.has(view);

  return (
    <label className="entries-select">
      <span>Outcome</span>
      <Select
        disabled={!filterable}
        onChange={(next) => onChange(next ?? "")}
        options={[
          { value: "", label: "All outcomes" },
          { value: "pending", label: "Pending" },
          ...Object.entries(DISPOSITIONS).map(([val, label]) => ({ value: val, label })),
        ]}
        style={{ minWidth: 180 }}
        value={filterable ? value : VIEWS[view].params.disposition ?? ""}
      />
    </label>
  );
}