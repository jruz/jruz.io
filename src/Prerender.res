let personJsonLd = () => {
  let person = dict{
    "@context": JSON.String("https://schema.org"),
    "@type": JSON.String("Person"),
    "name": JSON.String(Bio.name),
    "alternateName": JSON.String(Bio.handle),
    "jobTitle": JSON.String(Bio.role),
    "url": JSON.String(Bio.url),
    "sameAs": JSON.Array([JSON.String(Links.github.href)]),
  }
  JSON.Object(person)->JSON.stringify->String.replaceAll("<", "\\u003c")
}

let documentTitle = `${Bio.name} — ${Bio.role}`
let markdownUrl = `${Bio.url}index.md`

module Document = {
  @react.component
  let make = () =>
    <html className="page" lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content={Bio.shortDescription} />
        <title> {React.string(documentTitle)} </title>
        <meta property="og:type" content="website" />
        <meta property="og:title" content={Bio.name} />
        <meta property="og:description" content={Bio.shortDescription} />
        <meta property="og:url" content={Bio.url} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={Bio.name} />
        <meta name="twitter:description" content={Bio.shortDescription} />
        <link rel="canonical" href={Bio.url} />
        <link rel="alternate" type_="text/markdown" href={markdownUrl} />
        <script type_="application/ld+json" dangerouslySetInnerHTML={{"__html": personJsonLd()}} />
        <link rel="icon" href="/favicon.svg" type_="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#000000" />
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body className="page">
        <canvas className="page__canvas" id="canvas" ariaHidden=true />
        <div className="page__root" id="root">
          <Index />
        </div>
        <script type_="module" src="/Main.res.mjs" />
      </body>
    </html>
}

@genType
let render = () => {
  let document = ReactDOMServer.renderToStaticMarkup(<Document />)
  `<!doctype html>${document}`
}
