use std/assert

def test-generated-icons-match-approved-assets []: nothing -> nothing {
    let root = (pwd)
    let temporary = (mktemp --directory)
    mkdir ($temporary | path join 'src/static')
    mkdir ($temporary | path join 'scripts/icons-generate')
    cp ($root | path join 'scripts/icons-generate/icon-source.svg') ($temporary | path join 'scripts/icons-generate/icon-source.svg')
    cd $temporary
    ^nu ($root | path join 'scripts/icons-generate.nu')
    cd $root
    for name in [
        'favicon.svg'
        'favicon.ico'
        'apple-touch-icon.png'
        'icon-192.png'
        'icon-512.png'
    ] {
        let generated = (open --raw ($temporary | path join 'src/static' $name))
        let approved = (open --raw ($root | path join 'src/static' $name))
        assert equal $generated $approved
    }
    rm --recursive $temporary
}
