@react.component
let make = () =>
  <main className="page__content">
    <h1 className="page__title"> {React.string("jruz")} </h1>
    <Nav>
      <Nav.Section title=Links.code.title>
        <Nav.List links=Links.code.links />
      </Nav.Section>
      <Nav.Section title="contact">
        <IslandPlaceholder island=Island.Contact />
      </Nav.Section>
    </Nav>
    <Footer />
  </main>
