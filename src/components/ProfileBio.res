@react.component
let make = () =>
  <section className="bio" ariaLabel="Bio">
    <p className="bio__text"> {React.string(Bio.biography)} </p>
    <p className="bio__tagline">
      {React.string(Bio.tagline.question)}
      {React.string(" ")}
      <span className="get-in-touch" id={Island.id(Island.GetInTouch)}>
        {React.string(Bio.tagline.action)}
      </span>
    </p>
  </section>
