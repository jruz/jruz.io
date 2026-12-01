type link = {
  label: string,
  href: string,
}

type section = {
  title: string,
  links: array<link>,
}

let code = {title: "code", links: [{label: "github", href: "https://github.com/jruz"}]}
