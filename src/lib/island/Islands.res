let isPresent = island => Web.document->Web.getElementById(Island.id(island))->Option.isSome

let load = async island =>
  switch island {
  | Island.Contact =>
    let mount = await import(Contact.mount)
    mount()
  | Island.GetInTouch =>
    let mount = await import(GetInTouch.mount)
    mount()
  }

let mount = async () => {
  let _ = await Island.all->Array.filter(isPresent)->Array.map(load)->Promise.all
}
