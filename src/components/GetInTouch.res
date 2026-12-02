module View = {
  @react.component
  let make = (~label) =>
    <a className="get-in-touch__link link" href={Contact.emailUrl()}> {React.string(label)} </a>
}

let mount = () => IslandRoot.render(Island.GetInTouch, <View label=Bio.data.tagline.action />)
