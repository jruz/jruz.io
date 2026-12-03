@react.component
let make = () =>
  <main className="page__content">
    <header className="page__intro">
      <h1 className="page__title"> {React.string(Bio.name)} </h1>
      <p className="page__role"> {React.string(Bio.role)} </p>
      <ProfileBio />
    </header>
    <Nav>
      <Nav.Section title="contact">
        <IslandPlaceholder island=Island.Contact />
      </Nav.Section>
      <Nav.Section title=Links.code.title>
        <Nav.List links=Links.code.links />
      </Nav.Section>
    </Nav>
    <Footer />
  </main>
