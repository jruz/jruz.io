let reversedSignalUrl = "213.zurj/ue#/em.langis//:sptth"

let signalUrl = () => reversedSignalUrl->String.split("")->Array.toReversed->Array.join("")

module View = {
  @react.component
  let make = () => <Nav.List links=[{label: "signal", href: signalUrl()}] />
}

let mount = () => IslandRoot.render(Island.Contact, <View />)
