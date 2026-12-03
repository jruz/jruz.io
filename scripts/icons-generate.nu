# Generate site icons from the Fira Mono vector source.
def main []: nothing -> nothing {
    let source = 'scripts/icons-generate/icon-source.svg'
    let vector = 'src/static/favicon.svg'
    (^usvg --skip-system-fonts --use-font-file $env.FIRA_MONO_FONT $source $vector)
    for icon in [
        {path: 'src/static/apple-touch-icon.png', size: 180}
        {path: 'src/static/icon-192.png', size: 192}
        {path: 'src/static/icon-512.png', size: 512}
    ] {
        (^resvg --width $icon.size --height $icon.size $vector $icon.path)
    }
    let temporary = (mktemp --directory)
    let png = ($temporary | path join 'favicon.png')
    (^resvg --width 32 --height 32 $vector $png)
    (^ffmpeg -v error -i $png -vf format=bgra -frames:v 1 'src/static/favicon.ico' -y)
    rm --recursive $temporary
}
