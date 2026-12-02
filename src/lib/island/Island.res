type t = Contact | GetInTouch

let all = [Contact, GetInTouch]

let id = island =>
  switch island {
  | Contact => "island-contact"
  | GetInTouch => "island-get-in-touch"
  }

let rows = island =>
  switch island {
  | Contact => 3
  | GetInTouch => 1
  }
