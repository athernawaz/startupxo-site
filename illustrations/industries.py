"""Small cut-paper pictures for the industry picker on the front page (160 x 120).

The cyan ring is the person who decides, and it shows only in the chosen picture. When it arrives, the work moves:
the class "go" marks the part that moves, and style.css (.picker) says how. Colours: p1 main, p2 mid, p3 light, gap = background.
"""

def ring(x, y):
    return f'<circle class="who" cx="{x}" cy="{y}" r="9"/>'

GROUND = '<path class="p2" d="M14 104h132v4H14z"/>'

PICS = {
    # an umbrella over a house
    "finance": GROUND + '<path class="p3" d="M56 104V80l24-18 24 18v24z"/><path class="p1" d="M73 86h14v18H73z"/>'
               '<g class="go"><path class="p1" d="M28 58a52 44 0 0 1 104 0q-13-9-26 0-13-9-26 0-13-9-26 0-13-9-26 0z"/><path class="p2" d="M54 58c2-24 12-38 26-44 14 6 24 20 26 44q-13-9-26 0-13-9-26 0z"/></g>' + ring(80, 14),
    # a wind turbine: the rotor turns
    "energy": GROUND + '<path class="p3" d="M77 48h6l4 56H73z"/><path class="p2" d="M112 74h3l2 30h-7z"/><g class="p2"><path d="M113 72l-3-20h5zM115 74l17 11-3 4zM112 74l-16 12 2 4z"/></g>'
              '<g class="go p1"><path d="M75 44 77 4q6 4 8 40zM83 41l34 22q-7 3-38-13zM80 50 45 69q0-7 32-28z"/></g>' + ring(80, 46),
    # a lorry: it drives on
    "logistics": GROUND + '<path class="p3" d="M20 30h26v74H20zM114 48h26v56h-26z"/><g class="go"><path class="p1" d="M36 44h54v48H36z"/><path class="p2" d="M93 58h18l13 16v18H93z"/><path class="gap" d="M99 63h10l8 11H99z"/>'
                 '<g class="p1"><circle cx="54" cy="95" r="10"/><circle cx="107" cy="95" r="10"/></g><g class="gap"><circle cx="54" cy="95" r="4"/><circle cx="107" cy="95" r="4"/></g></g>' + ring(63, 24),
    # a valve: the wheel is turned
    "manufacturing": GROUND + '<path class="p2" d="M14 66h132v26H14z"/><path class="p3" d="M44 60h12v38H44zM104 60h12v38h-12zM75 40h10v26H75z"/><path class="p1" d="M56 62h48v34H56z"/>'
                     '<g class="go"><path class="p1" fill-rule="evenodd" d="M80 6a28 28 0 1 0 0 56 28 28 0 0 0 0-56zm0 8a20 20 0 1 1 0 40 20 20 0 0 1 0-40z"/><path class="p1" d="M77 12h6v44h-6z"/><path class="p1" d="M58 31h44v6H58z"/></g>' + ring(80, 34),
    # a flask: the liquid rises
    "life-science": GROUND + '<path class="p3" d="M66 18h28v30l28 50q2 6-5 6H43q-7 0-5-6l28-50z"/><path class="p1" d="M61 12h38v8H61z"/><clipPath id="flask"><path d="M70 20h20v29l27 49q1 2-2 2H45q-3 0-2-2l27-49z"/></clipPath>'
                    '<g clip-path="url(#flask)"><path class="go p1" d="M30 78q12-6 25 0t25 0 25 0 25 0v50H30z"/></g><path class="p2" d="M124 60h14v44h-14zM122 54h18v7h-18z"/>' + ring(80, 86),
    # a padlock: it closes
    "nis2": GROUND + '<path class="p3" d="M18 40h36v64H18zM106 40h36v64h-36z"/><g class="gap"><path d="M24 50h24v5H24zM24 62h24v5H24zM112 50h24v5h-24zM112 62h24v5h-24z"/></g>'
            '<path class="go p2" fill-rule="evenodd" d="M58 60V34a22 22 0 0 1 44 0v26h-9V34a13 13 0 0 0-26 0v26z"/><path class="p1" d="M48 54h64v50H48z"/>' + ring(80, 78),
}

def svg(key):
    return f'<svg viewBox="0 0 160 120" aria-hidden="true" class="pic-{key}">{PICS[key]}</svg>'
