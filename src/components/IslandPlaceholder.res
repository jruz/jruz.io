let rowsStyle = island =>
  ReactDOM.Style.unsafeAddProp({}, "--island-rows", island->Island.rows->Int.toString)

@react.component
let make = (~island) => <div className="island" id={Island.id(island)} style={rowsStyle(island)} />
