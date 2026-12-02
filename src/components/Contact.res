let reveal = reversed => reversed->String.split("")->Array.toReversed->Array.join("")

let signalUrl = () =>
  reveal("--jSjdsBsGrSF9dd0iFKGo3oOtzyB6IU27Xon408E37xxwHMfHpeLgL4ulCtfxzd/ue#/em.langis//:sptth")

let isTouchDevice = () => Web.window->Web.matchMedia("(pointer: coarse)")->Web.matches

let whatsappUrl = () =>
  isTouchDevice()
    ? reveal("emanresu=epyt&zurj=emanresu?/dnes//:ppastahw")
    : reveal("emanresu=epyt&zurj=emanresu?/dnes/moc.ppastahw.bew//:sptth")

let emailUrl = () => reveal("oi.zurj@ivaj:otliam")

module View = {
  @react.component
  let make = () =>
    <Nav.List
      links=[
        {label: "email", href: emailUrl()},
        {label: "signal", href: signalUrl()},
        {label: "whatsapp", href: whatsappUrl()},
      ]
    />
}

let mount = () => IslandRoot.render(Island.Contact, <View />)
