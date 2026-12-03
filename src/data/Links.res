type link = {
  label: string,
  href: string,
}

type section = {
  title: string,
  links: array<link>,
}

let github = {label: "github", href: "https://github.com/jruz"}
let code = {title: "code", links: [github]}
