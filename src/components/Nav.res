module Item = {
  @react.component
  let make = (~link: Links.link) =>
    <li className="nav__item">
      <a className="nav__link link" href=link.href rel="noopener"> {React.string(link.label)} </a>
    </li>
}

module List = {
  @react.component
  let make = (~links: array<Links.link>) =>
    <ul className="nav__list">
      {links->Array.map(link => <Item key=link.href link />)->React.array}
    </ul>
}

module Section = {
  @react.component
  let make = (~title, ~children) =>
    <section className="nav__section">
      <h2 className="nav__title"> {React.string(title)} </h2>
      children
    </section>
}

@react.component
let make = (~children) => <nav className="nav"> children </nav>
