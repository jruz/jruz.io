type t = Contact

let all = [Contact]

let id = island =>
  switch island {
  | Contact => "island-contact"
  }

let rows = island =>
  switch island {
  | Contact => 2
  }
