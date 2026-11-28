import { Table as ReactstrapTable } from "reactstrap";

const DataTable = ({ children, columns }) => {
  return (
    <div className="table-scroll">
      <ReactstrapTable className="calls-table">
        <thead>
          <tr>
            {columns.map(({ ariaSort, key, label }) => (
              <th aria-sort={ariaSort} key={key} scope="col">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </ReactstrapTable>
    </div>
  );
}

export default DataTable;
