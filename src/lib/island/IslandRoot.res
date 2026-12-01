let render = (island, element) => {
  let id = Island.id(island)
  switch ReactDOM.querySelector("#" ++ id) {
  | Some(root) => ReactDOM.Client.createRoot(root)->ReactDOM.Client.Root.render(element)
  | None => panic("Missing island element " ++ id)
  }
}
