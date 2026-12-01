export def main [checkout: string]: nothing -> record<name: string, host: string> {
    let name = if $checkout == "jruz.io" { "jruz" } else { $"($checkout)-jruz" }
    {name: $name, host: $"($name).dev.mini"}
}
