@react.component
let make = () =>
  <footer className="page__footer">
    {React.string("made with ")}
    <span className="page__footer-heart"> {React.string("♥︎")} </span>
    {React.string(" in the eu")}
  </footer>
