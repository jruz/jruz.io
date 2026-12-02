type tagline = {question: string, action: string}
type bio = {text: string, tagline: tagline}

@module("../data/bios.json") external data: bio = "default"

@react.component
let make = () =>
  <section className="bio" ariaLabel="Bio">
    <p className="bio__text"> {React.string(data.text)} </p>
    <p className="bio__tagline">
      {React.string(data.tagline.question)}
      {React.string(" ")}
      <span className="get-in-touch" id={Island.id(Island.GetInTouch)}>
        {React.string(data.tagline.action)}
      </span>
    </p>
  </section>
