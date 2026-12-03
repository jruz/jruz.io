let documentTitle = `${Bio.name} — ${Bio.role}`

module Document = {
  @react.component
  let make = () =>
    <html className="page" lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
          name="description"
          content="I’m Javier Ruz, a software engineer with 15+ years of experience building fast web applications. I work with founders to turn ideas into products."
        />
        <title> {React.string(documentTitle)} </title>
        <link rel="icon" href="/favicon.svg" type_="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#000000" />
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body className="page">
        <canvas className="page__canvas" id="canvas" />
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
