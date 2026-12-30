// src/server/main.js
import path4 from "node:path";
import fs4 from "node:fs";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

// src/server/app.js
import http from "node:http";
import fs2 from "node:fs";
import path2 from "node:path";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";

// src/shared/oeg.json
var oeg_default = { source: "Open Equine Genetics (github.com/9-7-8/open-equine-genetics), made by tools/oeg-data.mjs", names: { format: 1, species: "horse", language: "en", terms: { chestnut: "chestnut", bay: "bay", black: "black", undetermined: "undetermined base colour", palomino: "palomino", buckskin: "buckskin", "smoky-black": "smoky black", cremello: "cremello", perlino: "perlino", "smoky-cream": "smoky cream", "gold-champagne": "gold champagne", "amber-champagne": "amber champagne", "classic-champagne": "classic champagne", "red-dun": "red dun", "bay-dun": "bay dun", grullo: "grullo", "silver-bay": "silver bay", "silver-black": "silver black", mushroom: "mushroom", "red-roan": "red roan", "bay-roan": "bay roan", "blue-roan": "blue roan", "flaxen-chestnut": "flaxen chestnut", pearl: "pearl", "pseudo-double-cream": "pseudo-double cream", snowdrop: "snowdrop", champagne: "champagne", dun: "dun", silver: "silver", roan: "roan", tobiano: "tobiano", sabino: "sabino", "sabino-white": "sabino-white", "frame-overo": "frame overo", "splash-white": "splash white", leopard: "leopard", "fewspot-leopard": "fewspot leopard", "spotted-blanket": "spotted blanket", "snowcap-blanket": "snowcap blanket", "semi-leopard": "semi-leopard", "varnish-roan": "varnish roan", rabicano: "rabicano", brindle: "brindle", sooty: "sooty", pangare: "pangare", lavender: "lavender", manchado: "manchado" }, base: [{ when: [{ present: "agouti.proposed-allele" }, { pigment: "eumelanin", is: "whole" }], to: "undetermined" }, { when: [{ pigment: "eumelanin", is: "absent" }], to: "chestnut" }, { when: [{ pigment: "eumelanin", is: "points" }], to: "bay" }, { when: [{ pigment: "eumelanin", is: "whole" }], to: "black" }], rewrites: [{ when: [{ name: "chestnut" }, { showing: "matp.single-cream" }], to: "palomino" }, { when: [{ name: "bay" }, { showing: "matp.single-cream" }], to: "buckskin" }, { when: [{ name: "black" }, { present: "matp.single-cream" }], to: "smoky-black" }, { when: [{ name: "chestnut" }, { showing: "matp.double-dilute" }], to: "cremello" }, { when: [{ name: "bay" }, { showing: "matp.double-dilute" }], to: "perlino" }, { when: [{ name: "black" }, { showing: "matp.double-dilute" }], to: "smoky-cream" }, { when: [{ name: "chestnut" }, { showing: "champagne.champagne" }], to: "gold-champagne" }, { when: [{ name: "bay" }, { showing: "champagne.champagne" }], to: "amber-champagne" }, { when: [{ name: "black" }, { showing: "champagne.champagne" }], to: "classic-champagne" }, { when: [{ name: "chestnut" }, { showing: "dun.dun" }], to: "red-dun" }, { when: [{ name: "bay" }, { showing: "dun.dun" }], to: "bay-dun" }, { when: [{ name: "black" }, { showing: "dun.dun" }], to: "grullo" }, { when: [{ name: "bay" }, { showing: "silver.silver" }], to: "silver-bay" }, { when: [{ name: "black" }, { showing: "silver.silver" }], to: "silver-black" }, { when: [{ name: "chestnut" }, { showing: "mushroom.mushroom" }], to: "mushroom" }, { when: [{ name: "chestnut" }, { showing: "roan.roan" }], to: "red-roan" }, { when: [{ name: "bay" }, { showing: "roan.roan" }], to: "bay-roan" }, { when: [{ name: "black" }, { showing: "roan.roan" }], to: "blue-roan" }, { when: [{ name: "chestnut" }, { showing: "flaxen.flaxen" }], to: "flaxen-chestnut" }, { when: [{ name: "chestnut" }, { showing: "flaxen.strong-flaxen" }], to: "flaxen-chestnut" }, { when: [{ name: "chestnut" }, { showing: "flaxen.extreme-flaxen" }], to: "flaxen-chestnut" }], additions: [{ when: [{ showing: "matp.classic-pearl" }], add: "pearl" }, { when: [{ showing: "matp.pseudo-double-cream" }], add: "pseudo-double-cream" }, { when: [{ showing: "matp.snowdrop" }], add: "snowdrop" }, { when: [{ unnamed: "champagne.champagne" }], add: "champagne" }, { when: [{ unnamed: "dun.dun" }], add: "dun" }, { when: [{ unnamed: "silver.silver" }], add: "silver" }, { when: [{ unnamed: "mushroom.mushroom" }], add: "mushroom" }, { when: [{ unnamed: "roan.roan" }], add: "roan" }, { when: [{ showing: "sooty.sooty" }], add: "sooty" }, { when: [{ showing: "sooty.heavy-sooty" }], add: "sooty" }, { when: [{ showing: "sooty.extreme-sooty" }], add: "sooty" }, { when: [{ showing: "pangare.mild-pangare" }], add: "pangare" }, { when: [{ showing: "pangare.pangare" }], add: "pangare" }, { when: [{ showing: "pangare.strong-pangare" }], add: "pangare" }, { when: [{ showing: "myo5a.lavender-foal-syndrome" }], add: "lavender" }, { when: [{ showing: "tobiano.tobiano" }], add: "tobiano" }, { when: [{ showing: "kit.sabino" }], add: "sabino" }, { when: [{ showing: "kit.near-white" }], add: "sabino-white" }, { when: [{ showing: "ednrb.frame-overo" }], add: "frame-overo" }, { when: [{ showing: "manchado.manchado" }], add: "manchado" }, { when: [{ showing: "mitf.splash" }], add: "splash-white" }, { when: [{ showing: "mitf.splash-bold" }], add: "splash-white" }, { when: [{ showing: "pax3.splash" }], add: "splash-white" }, { when: [{ showing: "pax3.splash-bold" }], add: "splash-white" }, { when: [{ showing: "leopard.leopard" }], add: "leopard" }, { when: [{ showing: "leopard.fewspot" }], add: "fewspot-leopard" }, { when: [{ showing: "leopard.blanket" }], add: "spotted-blanket" }, { when: [{ showing: "leopard.snowcap" }], add: "snowcap-blanket" }, { when: [{ showing: "leopard.semi-leopard" }], add: "semi-leopard" }, { when: [{ showing: "leopard.varnish-roan" }], add: "varnish-roan" }, { when: [{ showing: "rabicano.rabicano" }], add: "rabicano" }, { when: [{ showing: "rabicano.strong-rabicano" }], add: "rabicano" }, { when: [{ showing: "brindle.brindle" }], add: "brindle" }], overrides: [{ when: [{ present: "kit.dominant-white" }], text: "white" }, { when: [{ present: "ednrb.lethal-white" }], text: "white" }, { when: [{ present: "grey.grey-rapid" }], text: "grey (born {name})" }, { when: [{ present: "grey.grey-fast" }], text: "grey (born {name})" }, { when: [{ present: "grey.grey-slow" }], text: "grey (born {name})" }] }, loci: [{ id: "extension", label: "Extension", coat: true, plain: "E", tokens: ["E", "e", "ea"], groups: { E: ["E"], e: ["e"], ea: ["ea"] }, gene: { format: 3, id: "extension", name: "Extension", symbol: "MC1R", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "E", name: "Extension (E)", wild_type: true, quality: "unverified" }, { id: "e", name: "Red factor (e; c.248C>T, p.Ser83Phe)", wild_type: false, quality: "unverified" }, { id: "ea", name: "Alternate red factor (ea; c.250G>A, p.Asp84Asn)", wild_type: false, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "chestnut", name: "Chestnut", changes_coat: true, acts_on: [{ pigment: "eumelanin", action: "removes" }] }], conditions: [], genotypes: [{ alleles: ["e", "e"], phenotype: "chestnut" }, { alleles: ["E", "e"], phenotype: "wild" }, { alleles: ["E", "E"], phenotype: "wild" }, { alleles: ["ea", "E"], phenotype: "wild" }, { alleles: ["ea", "e"], phenotype: "chestnut" }, { alleles: ["ea", "ea"], phenotype: "chestnut" }], nonviable_genotypes: [] } }, { id: "agouti", label: "Agouti", coat: true, plain: "A", tokens: ["A", "a", "At", "A+"], groups: { A: ["A"], a: ["a"], At: ["At"], "A+": ["A+"] }, gene: { format: 3, id: "agouti", name: "Agouti", symbol: "ASIP", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "A", name: "Agouti / bay", wild_type: true, quality: "unverified" }, { id: "a", name: "Non-agouti / recessive black (c.191_201del)", wild_type: false, quality: "unverified" }, { id: "At", name: "Seal brown, proposed (not a validated allele)", wild_type: false, quality: "unverified" }, { id: "A+", name: "Wild bay, proposed (not a validated allele)", wild_type: false, quality: "unverified" }], phenotypes: [{ id: "bay", name: "Bay", changes_coat: true, acts_on: [{ pigment: "eumelanin", action: "restricts", where: "points" }] }, { id: "black", name: "Black", changes_coat: true }, { id: "masked", name: "Hidden on chestnut", changes_coat: false }, { id: "proposed-allele", name: "Pair with a proposed allele", changes_coat: true, documented: false }], conditions: [], genotypes: [{ alleles: ["a", "a"], phenotype: "black" }, { alleles: ["A", "a"], phenotype: "bay" }, { alleles: ["A", "A"], phenotype: "bay" }, { alleles: ["At", "A"], phenotype: "proposed-allele" }, { alleles: ["At", "a"], phenotype: "proposed-allele" }, { alleles: ["At", "At"], phenotype: "proposed-allele" }, { alleles: ["A+", "A"], phenotype: "proposed-allele" }, { alleles: ["A+", "a"], phenotype: "proposed-allele" }, { alleles: ["A+", "At"], phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], phenotype: "proposed-allele" }], nonviable_genotypes: [], interactions: { depends_on: ["extension"], table: [{ alleles: ["a", "a"], with: { extension: ["e", "e"] }, phenotype: "masked" }, { alleles: ["a", "a"], with: { extension: ["E", "e"] }, phenotype: "black" }, { alleles: ["a", "a"], with: { extension: ["E", "E"] }, phenotype: "black" }, { alleles: ["a", "a"], with: { extension: ["ea", "E"] }, phenotype: "black" }, { alleles: ["a", "a"], with: { extension: ["ea", "e"] }, phenotype: "masked" }, { alleles: ["a", "a"], with: { extension: ["ea", "ea"] }, phenotype: "masked" }, { alleles: ["A", "a"], with: { extension: ["e", "e"] }, phenotype: "masked" }, { alleles: ["A", "a"], with: { extension: ["E", "e"] }, phenotype: "bay" }, { alleles: ["A", "a"], with: { extension: ["E", "E"] }, phenotype: "bay" }, { alleles: ["A", "a"], with: { extension: ["ea", "E"] }, phenotype: "bay" }, { alleles: ["A", "a"], with: { extension: ["ea", "e"] }, phenotype: "masked" }, { alleles: ["A", "a"], with: { extension: ["ea", "ea"] }, phenotype: "masked" }, { alleles: ["A", "A"], with: { extension: ["e", "e"] }, phenotype: "masked" }, { alleles: ["A", "A"], with: { extension: ["E", "e"] }, phenotype: "bay" }, { alleles: ["A", "A"], with: { extension: ["E", "E"] }, phenotype: "bay" }, { alleles: ["A", "A"], with: { extension: ["ea", "E"] }, phenotype: "bay" }, { alleles: ["A", "A"], with: { extension: ["ea", "e"] }, phenotype: "masked" }, { alleles: ["A", "A"], with: { extension: ["ea", "ea"] }, phenotype: "masked" }, { alleles: ["At", "A"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "A"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "A"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["At", "A"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["At", "A"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "A"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }, { alleles: ["At", "a"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "a"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "a"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["At", "a"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["At", "a"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "a"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }, { alleles: ["At", "At"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "At"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "At"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["At", "At"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["At", "At"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["At", "At"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "a"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "a"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "a"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "a"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "a"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "a"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "At"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "At"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "At"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "At"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "At"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "At"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], with: { extension: ["e", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], with: { extension: ["E", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], with: { extension: ["E", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], with: { extension: ["ea", "E"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], with: { extension: ["ea", "e"] }, phenotype: "proposed-allele" }, { alleles: ["A+", "A+"], with: { extension: ["ea", "ea"] }, phenotype: "proposed-allele" }] } } }, { id: "matp", label: "Cream", coat: true, plain: "N", tokens: ["Cr", "prl", "sno", "N"], groups: { Cr: ["Cr"], prl: ["prl"], sno: ["sno"], N: ["N"] }, gene: { format: 3, id: "matp", name: "MATP (cream / pearl)", symbol: "SLC45A2", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Cr", name: "Cream (Cr; c.457G>A)", wild_type: false, quality: "unverified" }, { id: "prl", name: "Pearl (Prl; c.985G>A, p.Ala329Thr)", wild_type: false, quality: "unverified" }, { id: "sno", name: "Snowdrop (C^sno; c.305G>A, p.Arg102Gln, also written c.449G>A, p.Arg150Gln) - candidate", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "pearl-carrier", name: "Pearl carrier", changes_coat: false }, { id: "dilution-carrier", name: "Snowdrop carrier", changes_coat: false }, { id: "single-cream", name: "Single cream", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "strong" }, { pigment: "eumelanin", action: "dilutes", degree: "slight" }] }, { id: "classic-pearl", name: "Pearl", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes" }] }, { id: "pseudo-double-cream", name: "Pseudo-double cream", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes", degree: "strong" }] }, { id: "snowdrop", name: "Snowdrop", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes", degree: "strong" }] }, { id: "sunshine-disputed", name: "Pair with sunshine (disputed)", changes_coat: true, documented: false }, { id: "compound-undocumented", name: "Snowdrop with cream or pearl (not documented)", changes_coat: true, documented: false }, { id: "double-dilute", name: "Double cream", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes", degree: "strong" }] }], conditions: [], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["sno", "N"], phenotype: "dilution-carrier" }, { alleles: ["sno", "sno"], phenotype: "snowdrop" }, { alleles: ["prl", "N"], phenotype: "pearl-carrier" }, { alleles: ["prl", "sno"], phenotype: "compound-undocumented" }, { alleles: ["prl", "prl"], phenotype: "classic-pearl" }, { alleles: ["Cr", "N"], phenotype: "single-cream" }, { alleles: ["Cr", "sno"], phenotype: "compound-undocumented" }, { alleles: ["Cr", "prl"], phenotype: "pseudo-double-cream" }, { alleles: ["Cr", "Cr"], phenotype: "double-dilute" }], nonviable_genotypes: [] } }, { id: "dun", label: "Dun", coat: true, plain: "d2", tokens: ["D", "d1", "d2"], groups: { D: ["D"], d1: ["d1"], d2: ["d2"] }, gene: { format: 3, id: "dun", name: "Dun", symbol: "TBX3", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "D", name: "Dun (D)", wild_type: true, quality: "unverified" }, { id: "d1", name: "Non-dun 1 (nd1; G>T in the 1.6 kb sequence below TBX3)", wild_type: false, quality: "unverified" }, { id: "d2", name: "Non-dun 2 (nd2)", wild_type: false, quality: "unverified" }], phenotypes: [{ id: "non-dun", name: "Non-dun, unmarked", changes_coat: false }, { id: "primitive-marks", name: "Non-dun, may show primitive markings", changes_coat: true, acts_on: [{ pigment: "both", action: "marks" }] }, { id: "dun", name: "Dun", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes", degree: "partial", where: "body" }, { pigment: "both", action: "marks" }] }], conditions: [], genotypes: [{ alleles: ["d2", "d2"], phenotype: "non-dun" }, { alleles: ["d1", "d2"], phenotype: "primitive-marks" }, { alleles: ["d1", "d1"], phenotype: "primitive-marks" }, { alleles: ["D", "d2"], phenotype: "dun" }, { alleles: ["D", "d1"], phenotype: "dun" }, { alleles: ["D", "D"], phenotype: "dun" }], nonviable_genotypes: [] } }, { id: "silver", label: "Silver", coat: true, plain: "z", tokens: ["Z", "z"], groups: { Z: ["Z"], z: ["z"] }, gene: { format: 3, id: "silver", name: "Silver dapple", symbol: "PMEL", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Z", name: "Silver dapple", wild_type: false, quality: "unverified" }, { id: "z", name: "Wild-type (N)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "silver", name: "Silver dapple", changes_coat: true, acts_on: [{ pigment: "eumelanin", action: "dilutes", degree: "partial", where: "body" }, { pigment: "eumelanin", action: "dilutes", degree: "strong", where: "hair_only" }] }], conditions: [{ id: "mcoa-cyst", name: "Ocular cysts (MCOA, one copy)", severity: "informational" }, { id: "mcoa", name: "Multiple congenital ocular anomalies", severity: "impairing" }], genotypes: [{ alleles: ["z", "z"], phenotype: "wild" }, { alleles: ["Z", "z"], phenotype: "silver", conditions: ["mcoa-cyst"] }, { alleles: ["Z", "Z"], phenotype: "silver", conditions: ["mcoa"] }], nonviable_genotypes: [] } }, { id: "champagne", label: "Champagne", coat: true, plain: "c", tokens: ["Ch", "c"], groups: { Ch: ["Ch"], c: ["c"] }, gene: { format: 3, id: "champagne", name: "Champagne", symbol: "SLC36A1", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Ch", name: "Champagne", wild_type: false, quality: "unverified" }, { id: "c", name: "Wild-type (N)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "champagne", name: "Champagne", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes", degree: "strong" }] }], conditions: [], genotypes: [{ alleles: ["c", "c"], phenotype: "wild" }, { alleles: ["Ch", "c"], phenotype: "champagne" }, { alleles: ["Ch", "Ch"], phenotype: "champagne" }], nonviable_genotypes: [] } }, { id: "mushroom", label: "Mushroom", coat: true, plain: "mu", tokens: ["Mu", "mu"], groups: { Mu: ["Mu"], mu: ["mu"] }, gene: { format: 3, id: "mushroom", name: "Mushroom", symbol: "MFSD12", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Mu", name: "Mushroom (Mu; c.600dupC, p.Asp201fs)", wild_type: false, quality: "unverified" }, { id: "mu", name: "Wild-type (N)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "mushroom-carrier", name: "Mushroom carrier", changes_coat: false }, { id: "mushroom", name: "Mushroom", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "partial" }] }], conditions: [], genotypes: [{ alleles: ["mu", "mu"], phenotype: "wild" }, { alleles: ["Mu", "mu"], phenotype: "mushroom-carrier" }, { alleles: ["Mu", "Mu"], phenotype: "mushroom" }], nonviable_genotypes: [] } }, { id: "flaxen", label: "Flaxen", coat: true, plain: "f", tokens: ["Fl2", "Fl1", "f"], groups: { Fl2: ["Fl2"], Fl1: ["Fl1"], f: ["f"] }, gene: { format: 3, id: "flaxen", name: "Flaxen", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Fl2", name: "Flaxen, strong", wild_type: false, quality: "abstracted" }, { id: "Fl1", name: "Flaxen, mild", wild_type: false, quality: "abstracted" }, { id: "f", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "mild-flaxen", name: "Mild flaxen", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "slight", where: "hair_only" }] }, { id: "flaxen", name: "Flaxen", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "partial", where: "hair_only" }] }, { id: "strong-flaxen", name: "Strong flaxen", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "strong", where: "hair_only" }] }, { id: "extreme-flaxen", name: "Extreme flaxen", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "strong", where: "hair_only" }] }], conditions: [], genotypes: [{ alleles: ["f", "f"], phenotype: "wild" }, { alleles: ["Fl1", "f"], phenotype: "mild-flaxen" }, { alleles: ["Fl1", "Fl1"], phenotype: "flaxen" }, { alleles: ["Fl2", "f"], phenotype: "flaxen" }, { alleles: ["Fl2", "Fl1"], phenotype: "strong-flaxen" }, { alleles: ["Fl2", "Fl2"], phenotype: "extreme-flaxen" }], nonviable_genotypes: [], interactions: { depends_on: ["extension"], table: [{ alleles: ["f", "f"], with: { extension: ["e", "e"] }, phenotype: "wild" }, { alleles: ["f", "f"], with: { extension: ["E", "e"] }, phenotype: "wild" }, { alleles: ["f", "f"], with: { extension: ["E", "E"] }, phenotype: "wild" }, { alleles: ["f", "f"], with: { extension: ["ea", "E"] }, phenotype: "wild" }, { alleles: ["f", "f"], with: { extension: ["ea", "e"] }, phenotype: "wild" }, { alleles: ["f", "f"], with: { extension: ["ea", "ea"] }, phenotype: "wild" }, { alleles: ["Fl1", "f"], with: { extension: ["e", "e"] }, phenotype: "mild-flaxen" }, { alleles: ["Fl1", "f"], with: { extension: ["E", "e"] }, phenotype: "wild" }, { alleles: ["Fl1", "f"], with: { extension: ["E", "E"] }, phenotype: "wild" }, { alleles: ["Fl1", "f"], with: { extension: ["ea", "E"] }, phenotype: "wild" }, { alleles: ["Fl1", "f"], with: { extension: ["ea", "e"] }, phenotype: "mild-flaxen" }, { alleles: ["Fl1", "f"], with: { extension: ["ea", "ea"] }, phenotype: "mild-flaxen" }, { alleles: ["Fl1", "Fl1"], with: { extension: ["e", "e"] }, phenotype: "flaxen" }, { alleles: ["Fl1", "Fl1"], with: { extension: ["E", "e"] }, phenotype: "wild" }, { alleles: ["Fl1", "Fl1"], with: { extension: ["E", "E"] }, phenotype: "wild" }, { alleles: ["Fl1", "Fl1"], with: { extension: ["ea", "E"] }, phenotype: "wild" }, { alleles: ["Fl1", "Fl1"], with: { extension: ["ea", "e"] }, phenotype: "flaxen" }, { alleles: ["Fl1", "Fl1"], with: { extension: ["ea", "ea"] }, phenotype: "flaxen" }, { alleles: ["Fl2", "f"], with: { extension: ["e", "e"] }, phenotype: "flaxen" }, { alleles: ["Fl2", "f"], with: { extension: ["E", "e"] }, phenotype: "wild" }, { alleles: ["Fl2", "f"], with: { extension: ["E", "E"] }, phenotype: "wild" }, { alleles: ["Fl2", "f"], with: { extension: ["ea", "E"] }, phenotype: "wild" }, { alleles: ["Fl2", "f"], with: { extension: ["ea", "e"] }, phenotype: "flaxen" }, { alleles: ["Fl2", "f"], with: { extension: ["ea", "ea"] }, phenotype: "flaxen" }, { alleles: ["Fl2", "Fl1"], with: { extension: ["e", "e"] }, phenotype: "strong-flaxen" }, { alleles: ["Fl2", "Fl1"], with: { extension: ["E", "e"] }, phenotype: "wild" }, { alleles: ["Fl2", "Fl1"], with: { extension: ["E", "E"] }, phenotype: "wild" }, { alleles: ["Fl2", "Fl1"], with: { extension: ["ea", "E"] }, phenotype: "wild" }, { alleles: ["Fl2", "Fl1"], with: { extension: ["ea", "e"] }, phenotype: "strong-flaxen" }, { alleles: ["Fl2", "Fl1"], with: { extension: ["ea", "ea"] }, phenotype: "strong-flaxen" }, { alleles: ["Fl2", "Fl2"], with: { extension: ["e", "e"] }, phenotype: "extreme-flaxen" }, { alleles: ["Fl2", "Fl2"], with: { extension: ["E", "e"] }, phenotype: "wild" }, { alleles: ["Fl2", "Fl2"], with: { extension: ["E", "E"] }, phenotype: "wild" }, { alleles: ["Fl2", "Fl2"], with: { extension: ["ea", "E"] }, phenotype: "wild" }, { alleles: ["Fl2", "Fl2"], with: { extension: ["ea", "e"] }, phenotype: "extreme-flaxen" }, { alleles: ["Fl2", "Fl2"], with: { extension: ["ea", "ea"] }, phenotype: "extreme-flaxen" }] } } }, { id: "sooty", label: "Sooty", coat: true, plain: "s", tokens: ["S2", "S1", "s"], groups: { S2: ["S2"], S1: ["S1"], s: ["s"] }, gene: { format: 3, id: "sooty", name: "Sooty", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "S2", name: "Sooty, strong", wild_type: false, quality: "abstracted" }, { id: "S1", name: "Sooty, mild", wild_type: false, quality: "abstracted" }, { id: "s", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "faint-sooty", name: "Faint sooty", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "darkens", degree: "slight", where: "body" }] }, { id: "sooty", name: "Sooty", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "darkens", degree: "partial", where: "body" }] }, { id: "heavy-sooty", name: "Heavy sooty", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "darkens", degree: "strong", where: "body" }] }, { id: "extreme-sooty", name: "Extreme sooty", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "darkens", degree: "strong", where: "body" }] }], conditions: [], genotypes: [{ alleles: ["s", "s"], phenotype: "wild" }, { alleles: ["S1", "s"], phenotype: "faint-sooty" }, { alleles: ["S1", "S1"], phenotype: "sooty" }, { alleles: ["S2", "s"], phenotype: "sooty" }, { alleles: ["S2", "S1"], phenotype: "heavy-sooty" }, { alleles: ["S2", "S2"], phenotype: "extreme-sooty" }], nonviable_genotypes: [] } }, { id: "pangare", label: "Pangare", coat: true, plain: "pa", tokens: ["Pa2", "Pa1", "pa"], groups: { Pa2: ["Pa2"], Pa1: ["Pa1"], pa: ["pa"] }, gene: { format: 3, id: "pangare", name: "Pangare (mealy)", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Pa2", name: "Pangare, strong", wild_type: false, quality: "abstracted" }, { id: "Pa1", name: "Pangare, mild", wild_type: false, quality: "abstracted" }, { id: "pa", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "trace-pangare", name: "Trace pangare", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "slight", where: "body" }] }, { id: "mild-pangare", name: "Mild pangare", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "slight", where: "body" }] }, { id: "pangare", name: "Pangare", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "partial", where: "body" }] }, { id: "strong-pangare", name: "Strong pangare", changes_coat: true, acts_on: [{ pigment: "pheomelanin", action: "dilutes", degree: "strong", where: "body" }] }], conditions: [], genotypes: [{ alleles: ["pa", "pa"], phenotype: "wild" }, { alleles: ["Pa1", "pa"], phenotype: "trace-pangare" }, { alleles: ["Pa1", "Pa1"], phenotype: "mild-pangare" }, { alleles: ["Pa2", "pa"], phenotype: "mild-pangare" }, { alleles: ["Pa2", "Pa1"], phenotype: "pangare" }, { alleles: ["Pa2", "Pa2"], phenotype: "strong-pangare" }], nonviable_genotypes: [] } }, { id: "shade", label: "Shade", coat: true, plain: "Sh", tokens: ["ShD", "Sh", "ShL"], groups: { ShD: ["ShD"], Sh: ["Sh"], ShL: ["ShL"] }, gene: { format: 3, id: "shade", name: "Shade (ASIP/RALY)", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "ShD", name: "Shade, dark haplotype", wild_type: false, quality: "abstracted" }, { id: "Sh", name: "Shade, neutral haplotype", wild_type: true, quality: "abstracted" }, { id: "ShL", name: "Shade, light haplotype", wild_type: false, quality: "abstracted" }], phenotypes: [{ id: "lightest", name: "Restricting (ShL/ShL)", changes_coat: false }, { id: "light", name: "Light-leaning (ShL/Sh)", changes_coat: false }, { id: "neutral", name: "Neutral (Sh/Sh, ShL/ShD)", changes_coat: false }, { id: "dark", name: "Dark-leaning (Sh/ShD)", changes_coat: false }, { id: "darkest", name: "Expanding (ShD/ShD)", changes_coat: false }], conditions: [], genotypes: [{ alleles: ["ShL", "ShL"], phenotype: "lightest" }, { alleles: ["Sh", "ShL"], phenotype: "light" }, { alleles: ["Sh", "Sh"], phenotype: "neutral" }, { alleles: ["ShD", "ShL"], phenotype: "neutral" }, { alleles: ["ShD", "Sh"], phenotype: "dark" }, { alleles: ["ShD", "ShD"], phenotype: "darkest" }], nonviable_genotypes: [] } }, { id: "grey", label: "Grey", coat: true, plain: "N", tokens: ["G3", "G2", "N"], groups: { G3: ["G3"], G2: ["G2"], N: ["N"] }, gene: { format: 3, id: "grey", name: "Grey", symbol: "STX17", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "G3", name: "Fast grey, three copies of the sequence", wild_type: false, quality: "unverified" }, { id: "G2", name: "Slow grey, two copies of the sequence", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type (G1)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "grey-slow", name: "Slow grey (G2 without G3)", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "whole", onset: "progressive" }], masks: { what: "coat_colour", onset: "progressive" } }, { id: "grey-fast", name: "Fast grey (one G3)", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "whole", onset: "progressive" }], masks: { what: "coat_colour", onset: "progressive" } }, { id: "grey-rapid", name: "Fastest grey (G3/G3)", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "whole", onset: "progressive" }], masks: { what: "coat_colour", onset: "progressive" } }], conditions: [{ id: "melanoma-risk-2", name: "Melanoma risk (raised)", severity: "informational" }, { id: "melanoma-risk-3", name: "Melanoma risk (highest)", severity: "informational" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["G2", "N"], phenotype: "grey-slow" }, { alleles: ["G2", "G2"], phenotype: "grey-slow" }, { alleles: ["G3", "N"], phenotype: "grey-fast", conditions: ["melanoma-risk-2"] }, { alleles: ["G3", "G2"], phenotype: "grey-fast", conditions: ["melanoma-risk-2"] }, { alleles: ["G3", "G3"], phenotype: "grey-rapid", conditions: ["melanoma-risk-3"] }], nonviable_genotypes: [] } }, { id: "roan", label: "Roan", coat: true, plain: "rn", tokens: ["Rn", "rn"], groups: { Rn: ["Rn"], rn: ["rn"] }, gene: { format: 3, id: "roan", name: "Roan (KIT region)", symbol: "KIT", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Rn", name: "Roan", wild_type: false, quality: "unverified" }, { id: "rn", name: "Wild-type (N)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "roan", name: "Roan", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "interspersed", where: "body" }] }], conditions: [], genotypes: [{ alleles: ["rn", "rn"], phenotype: "wild" }, { alleles: ["Rn", "rn"], phenotype: "roan" }, { alleles: ["Rn", "Rn"], phenotype: "roan" }], nonviable_genotypes: [] } }, { id: "rabicano", label: "Rabicano", coat: true, plain: "rb", tokens: ["Rb", "rb"], groups: { Rb: ["Rb"], rb: ["rb"] }, gene: { format: 3, id: "rabicano", name: "Rabicano", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "Rb", name: "Rabicano", wild_type: false, quality: "abstracted" }, { id: "rb", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "rabicano", name: "Rabicano", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "interspersed" }] }, { id: "strong-rabicano", name: "Strong rabicano", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "interspersed" }] }], conditions: [], genotypes: [{ alleles: ["rb", "rb"], phenotype: "wild" }, { alleles: ["Rb", "rb"], phenotype: "rabicano" }, { alleles: ["Rb", "Rb"], phenotype: "strong-rabicano" }], nonviable_genotypes: [] } }, { id: "tobiano", label: "Tobiano", coat: true, plain: "to", tokens: ["To", "to"], groups: { To: ["To"], to: ["to"] }, gene: { format: 3, id: "tobiano", name: "Tobiano", symbol: "KIT", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "To", name: "Tobiano (TO)", wild_type: false, quality: "unverified" }, { id: "to", name: "Wild-type (N)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "tobiano", name: "Tobiano", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }], conditions: [], genotypes: [{ alleles: ["to", "to"], phenotype: "wild" }, { alleles: ["To", "to"], phenotype: "tobiano" }, { alleles: ["To", "To"], phenotype: "tobiano" }], nonviable_genotypes: [] } }, { id: "ednrb", label: "Frame", coat: true, plain: "N", tokens: ["O", "N"], groups: { O: ["O"], N: ["N"] }, gene: { format: 3, id: "ednrb", name: "EDNRB (frame overo)", symbol: "EDNRB", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "O", name: "Frame overo (O; p.Ile118Lys)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "frame-overo", name: "Frame overo", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "lethal-white", name: "Lethal white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "whole" }], masks: { what: "coat_colour", onset: "birth", complete: false } }], conditions: [{ id: "overo-lethal-white", name: "Overo lethal white syndrome", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["O", "N"], phenotype: "frame-overo" }, { alleles: ["O", "O"], phenotype: "lethal-white", conditions: ["overo-lethal-white"] }], nonviable_genotypes: [] } }, { id: "kit", label: "KIT white", coat: true, plain: "N", tokens: ["W4", "W39", "W10", "W5", "W15", "W19", "SB1", "W20", "N"], groups: { W5: ["W22", "W5", "W8", "W12", "W18", "W21", "W26", "W28", "W31", "W33"], W4: ["W4", "W2", "W9", "W11", "W14", "W17", "W24", "W13", "W23", "W1", "W3", "W7", "W16", "W25", "W27", "W30"], W39: ["W39", "W37"], W10: ["W10", "W6", "W38"], W15: ["W15"], W19: ["W19"], SB1: ["SB1"], W20: ["W20", "W35", "W32", "W34"], N: ["N"] }, gene: { format: 3, id: "kit", name: "KIT (white spotting)", symbol: "KIT", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "W4", name: "Dominant white W4 (missense; Camarillo White)", wild_type: false, quality: "unverified" }, { id: "W39", name: "White spotting W39 (nonsense; candidate)", wild_type: false, quality: "unverified" }, { id: "W10", name: "White spotting W10 (small deletion)", wild_type: false, quality: "unverified" }, { id: "W5", name: "White spotting W5 (small deletion)", wild_type: false, quality: "unverified" }, { id: "W15", name: "White spotting W15 (missense)", wild_type: false, quality: "unverified" }, { id: "W19", name: "White spotting W19 (missense)", wild_type: false, quality: "unverified" }, { id: "SB1", name: "Sabino 1 (SB1; splice-site)", wild_type: false, quality: "unverified" }, { id: "W20", name: "White booster W20 (c.2045G>A, p.Arg682His)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "minimal-white", name: "Little or no white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "sabino", name: "Sabino", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "sabino-like", name: "Sabino-like white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "sabino-to-white", name: "Sabino-like to all white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "boosted-white", name: "Boosted white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "near-white", name: "Sabino-white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }], masks: { what: "coat_colour", onset: "birth", complete: false } }, { id: "dominant-white", name: "All white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "whole" }], masks: { what: "coat_colour", onset: "birth" } }, { id: "homozygote-observed", name: "Two copies, observed", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "homozygote-not-observed", name: "Two copies, never observed", changes_coat: true, documented: false }, { id: "compound-undocumented", name: "Two different variants (not documented)", changes_coat: true, documented: false }, { id: "almost-white", name: "Nearly all white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }], masks: { what: "coat_colour", onset: "birth", complete: false } }, { id: "invalid-allele", name: "Pair with an invalid allele", changes_coat: true, documented: false }, { id: "combined-copy-undocumented", name: "Pair with a copy carrying several variants (not documented)", changes_coat: true, documented: false }], conditions: [], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["W20", "N"], phenotype: "minimal-white" }, { alleles: ["W20", "W20"], phenotype: "homozygote-observed" }, { alleles: ["SB1", "N"], phenotype: "sabino" }, { alleles: ["SB1", "W20"], phenotype: "boosted-white" }, { alleles: ["SB1", "SB1"], phenotype: "near-white" }, { alleles: ["W19", "N"], phenotype: "sabino-like" }, { alleles: ["W19", "W20"], phenotype: "boosted-white" }, { alleles: ["W19", "SB1"], phenotype: "compound-undocumented" }, { alleles: ["W19", "W19"], phenotype: "homozygote-observed" }, { alleles: ["W15", "N"], phenotype: "sabino-to-white" }, { alleles: ["W15", "W20"], phenotype: "boosted-white" }, { alleles: ["W15", "SB1"], phenotype: "compound-undocumented" }, { alleles: ["W15", "W19"], phenotype: "compound-undocumented" }, { alleles: ["W15", "W15"], phenotype: "homozygote-observed" }, { alleles: ["W5", "N"], phenotype: "sabino-like" }, { alleles: ["W5", "W20"], phenotype: "boosted-white" }, { alleles: ["W5", "SB1"], phenotype: "compound-undocumented" }, { alleles: ["W5", "W19"], phenotype: "compound-undocumented" }, { alleles: ["W5", "W15"], phenotype: "compound-undocumented" }, { alleles: ["W10", "N"], phenotype: "sabino-to-white" }, { alleles: ["W10", "W20"], phenotype: "boosted-white" }, { alleles: ["W10", "SB1"], phenotype: "compound-undocumented" }, { alleles: ["W10", "W19"], phenotype: "compound-undocumented" }, { alleles: ["W10", "W15"], phenotype: "compound-undocumented" }, { alleles: ["W10", "W5"], phenotype: "compound-undocumented" }, { alleles: ["W39", "N"], phenotype: "almost-white" }, { alleles: ["W39", "W20"], phenotype: "boosted-white" }, { alleles: ["W39", "SB1"], phenotype: "compound-undocumented" }, { alleles: ["W39", "W19"], phenotype: "compound-undocumented" }, { alleles: ["W39", "W15"], phenotype: "compound-undocumented" }, { alleles: ["W39", "W5"], phenotype: "compound-undocumented" }, { alleles: ["W39", "W10"], phenotype: "compound-undocumented" }, { alleles: ["W4", "N"], phenotype: "dominant-white" }, { alleles: ["W4", "W20"], phenotype: "dominant-white" }, { alleles: ["W4", "SB1"], phenotype: "compound-undocumented" }, { alleles: ["W4", "W19"], phenotype: "compound-undocumented" }, { alleles: ["W4", "W15"], phenotype: "compound-undocumented" }, { alleles: ["W4", "W5"], phenotype: "compound-undocumented" }, { alleles: ["W4", "W10"], phenotype: "compound-undocumented" }, { alleles: ["W4", "W39"], phenotype: "compound-undocumented" }, { alleles: ["W4", "W4"], phenotype: "homozygote-not-observed", suspected_nonviable: true }, { alleles: ["W39", "W39"], phenotype: "homozygote-not-observed", suspected_nonviable: true }, { alleles: ["W10", "W10"], phenotype: "homozygote-not-observed", suspected_nonviable: true }, { alleles: ["W5", "W5"], phenotype: "homozygote-not-observed", suspected_nonviable: true }], nonviable_genotypes: [] } }, { id: "mitf", label: "Splash (MITF)", coat: true, plain: "N", tokens: ["SW3", "SW1", "N"], groups: { SW3: ["SW3", "SW5", "SW9", "SW6", "SW7", "SW8"], SW1: ["SW1"], N: ["N"] }, gene: { format: 3, id: "mitf", name: "MITF (splash white)", symbol: "MITF", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "SW3", name: "Splash white 3", wild_type: false, quality: "unverified" }, { id: "SW1", name: "Splash white 1", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "splash", name: "Splash white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "splash-bold", name: "Bold splash white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "splash-undocumented", name: "Splash white, pair not documented", changes_coat: true, documented: false }, { id: "splash-homozygote-undetected", name: "Two copies, never detected", changes_coat: true, documented: false }], conditions: [], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["SW1", "N"], phenotype: "splash" }, { alleles: ["SW1", "SW1"], phenotype: "splash-bold" }, { alleles: ["SW3", "N"], phenotype: "splash" }, { alleles: ["SW3", "SW1"], phenotype: "splash-undocumented" }, { alleles: ["SW3", "SW3"], phenotype: "splash-homozygote-undetected", suspected_nonviable: true }], nonviable_genotypes: [] } }, { id: "pax3", label: "Splash (PAX3)", coat: true, plain: "N", tokens: ["SW2", "SW4", "SW10", "N"], groups: { SW2: ["SW2"], SW4: ["SW4"], SW10: ["SW10"], N: ["N"] }, gene: { format: 3, id: "pax3", name: "PAX3 (splash white)", symbol: "PAX3", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "SW2", name: "Splash white 2 (c.209G>A, p.Cys70Tyr)", wild_type: false, quality: "unverified" }, { id: "SW4", name: "Splash white 4 (p.Pro32Arg)", wild_type: false, quality: "unverified" }, { id: "SW10", name: "Splash white 10 (c.927C>T, stop-gain; Pura Raza Espanola)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "splash", name: "Splash white", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "splash-bold", name: "Two copies of SW2", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "splash-undocumented", name: "SW2 with SW4, not detected", changes_coat: true, documented: false }, { id: "splash-homozygote-undetected", name: "Two copies of SW4, never detected", changes_coat: true, documented: false }], conditions: [], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["SW10", "N"], phenotype: "splash" }, { alleles: ["SW4", "N"], phenotype: "splash" }, { alleles: ["SW4", "SW10"], phenotype: "splash-undocumented" }, { alleles: ["SW2", "N"], phenotype: "splash" }, { alleles: ["SW2", "SW10"], phenotype: "splash-undocumented" }, { alleles: ["SW2", "SW4"], phenotype: "splash-undocumented" }, { alleles: ["SW2", "SW2"], phenotype: "splash-bold" }, { alleles: ["SW4", "SW4"], phenotype: "splash-homozygote-undetected", suspected_nonviable: true }, { alleles: ["SW10", "SW10"], phenotype: "splash-homozygote-undetected", suspected_nonviable: true }], nonviable_genotypes: [] } }, { id: "markings", label: "Markings", coat: true, plain: "m", tokens: ["M2", "M1", "m"], groups: { M2: ["M2"], M1: ["M1"], m: ["m"] }, gene: { format: 3, id: "markings", name: "Markings", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "M2", name: "Markings, strong", wild_type: false, quality: "abstracted" }, { id: "M1", name: "Markings, mild", wild_type: false, quality: "abstracted" }, { id: "m", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "minimal-markings", name: "Minimal markings", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "markings", name: "White markings", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "bold-markings", name: "Bold markings", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "broad-markings", name: "Broad markings", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }], conditions: [], genotypes: [{ alleles: ["m", "m"], phenotype: "wild" }, { alleles: ["M1", "m"], phenotype: "minimal-markings" }, { alleles: ["M1", "M1"], phenotype: "markings" }, { alleles: ["M2", "m"], phenotype: "markings" }, { alleles: ["M2", "M1"], phenotype: "bold-markings" }, { alleles: ["M2", "M2"], phenotype: "broad-markings" }], nonviable_genotypes: [] } }, { id: "manchado", label: "Manchado", coat: true, plain: "Ma", tokens: ["ma", "Ma"], groups: { ma: ["ma"], Ma: ["Ma"] }, gene: { format: 3, id: "manchado", name: "Manchado", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "ma", name: "Manchado", wild_type: false, quality: "abstracted" }, { id: "Ma", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "manchado-carrier", name: "Manchado carrier", changes_coat: false }, { id: "manchado", name: "Manchado", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }], conditions: [], genotypes: [{ alleles: ["Ma", "Ma"], phenotype: "wild" }, { alleles: ["ma", "Ma"], phenotype: "manchado-carrier" }, { alleles: ["ma", "ma"], phenotype: "manchado" }], nonviable_genotypes: [] } }, { id: "leopard", label: "Leopard", coat: true, plain: "lp", tokens: ["LP", "lp"], groups: { LP: ["LP"], lp: ["lp"] }, gene: { format: 3, id: "leopard", name: "Leopard complex (appaloosa)", symbol: "TRPM1", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "LP", name: "Leopard complex", wild_type: false, quality: "unverified" }, { id: "lp", name: "Wild-type (N)", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "mottled", name: "Mottled (LP characteristics)", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "interspersed" }] }, { id: "varnish-roan", name: "Varnish roan", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "interspersed" }] }, { id: "leopard", name: "Leopard", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "spots" }] }, { id: "fewspot", name: "Fewspot leopard", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "spots" }] }, { id: "blanket", name: "Spotted blanket", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "spots" }] }, { id: "snowcap", name: "Snowcap blanket", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "patches" }] }, { id: "semi-leopard", name: "Semi-leopard", changes_coat: true, acts_on: [{ pigment: "both", action: "depigments", extent: "spots" }] }], conditions: [{ id: "csnb", name: "Congenital stationary night blindness", severity: "informational" }, { id: "uveitis-risk", name: "Equine recurrent uveitis risk", severity: "informational" }], genotypes: [{ alleles: ["lp", "lp"], phenotype: "wild" }, { alleles: ["LP", "lp"], phenotype: "varnish-roan" }, { alleles: ["LP", "LP"], phenotype: "varnish-roan", conditions: ["csnb", "uveitis-risk"] }], nonviable_genotypes: [], interactions: { depends_on: ["patn1", "patn2"], table: [{ alleles: ["lp", "lp"], with: { patn1: ["n", "n"], patn2: ["n", "n"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["n", "n"], patn2: ["PATN2", "n"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["n", "n"], patn2: ["PATN2", "PATN2"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["PATN1", "n"], patn2: ["n", "n"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["PATN1", "n"], patn2: ["PATN2", "n"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["PATN1", "n"], patn2: ["PATN2", "PATN2"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["PATN1", "PATN1"], patn2: ["n", "n"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["PATN1", "PATN1"], patn2: ["PATN2", "n"] }, phenotype: "wild" }, { alleles: ["lp", "lp"], with: { patn1: ["PATN1", "PATN1"], patn2: ["PATN2", "PATN2"] }, phenotype: "wild" }, { alleles: ["LP", "lp"], with: { patn1: ["n", "n"], patn2: ["n", "n"] }, phenotype: "mottled" }, { alleles: ["LP", "lp"], with: { patn1: ["n", "n"], patn2: ["PATN2", "n"] }, phenotype: "blanket" }, { alleles: ["LP", "lp"], with: { patn1: ["n", "n"], patn2: ["PATN2", "PATN2"] }, phenotype: "blanket" }, { alleles: ["LP", "lp"], with: { patn1: ["PATN1", "n"], patn2: ["n", "n"] }, phenotype: "leopard" }, { alleles: ["LP", "lp"], with: { patn1: ["PATN1", "n"], patn2: ["PATN2", "n"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "lp"], with: { patn1: ["PATN1", "n"], patn2: ["PATN2", "PATN2"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "lp"], with: { patn1: ["PATN1", "PATN1"], patn2: ["n", "n"] }, phenotype: "leopard" }, { alleles: ["LP", "lp"], with: { patn1: ["PATN1", "PATN1"], patn2: ["PATN2", "n"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "lp"], with: { patn1: ["PATN1", "PATN1"], patn2: ["PATN2", "PATN2"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "LP"], with: { patn1: ["n", "n"], patn2: ["n", "n"] }, phenotype: "varnish-roan" }, { alleles: ["LP", "LP"], with: { patn1: ["n", "n"], patn2: ["PATN2", "n"] }, phenotype: "snowcap" }, { alleles: ["LP", "LP"], with: { patn1: ["n", "n"], patn2: ["PATN2", "PATN2"] }, phenotype: "snowcap" }, { alleles: ["LP", "LP"], with: { patn1: ["PATN1", "n"], patn2: ["n", "n"] }, phenotype: "fewspot" }, { alleles: ["LP", "LP"], with: { patn1: ["PATN1", "n"], patn2: ["PATN2", "n"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "LP"], with: { patn1: ["PATN1", "n"], patn2: ["PATN2", "PATN2"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "LP"], with: { patn1: ["PATN1", "PATN1"], patn2: ["n", "n"] }, phenotype: "fewspot" }, { alleles: ["LP", "LP"], with: { patn1: ["PATN1", "PATN1"], patn2: ["PATN2", "n"] }, phenotype: "semi-leopard" }, { alleles: ["LP", "LP"], with: { patn1: ["PATN1", "PATN1"], patn2: ["PATN2", "PATN2"] }, phenotype: "semi-leopard" }] } } }, { id: "patn1", label: "PATN1", coat: true, plain: "n", tokens: ["PATN1", "n"], groups: { PATN1: ["PATN1"], n: ["n"] }, gene: { format: 3, id: "patn1", name: "PATN1 (leopard pattern)", symbol: "RFWD3", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "PATN1", name: "Leopard pattern-1", wild_type: false, quality: "unverified" }, { id: "n", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }], conditions: [], genotypes: [{ alleles: ["n", "n"], phenotype: "wild" }, { alleles: ["PATN1", "n"], phenotype: "wild" }, { alleles: ["PATN1", "PATN1"], phenotype: "wild" }], nonviable_genotypes: [] } }, { id: "patn2", label: "PATN2", coat: true, plain: "n", tokens: ["PATN2", "n"], groups: { PATN2: ["PATN2"], n: ["n"] }, gene: { format: 3, id: "patn2", name: "PATN2 (a second leopard-complex modifier, not published)", symbol: null, evidence: "abstracted", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "PATN2", name: "Leopard pattern-2", wild_type: false, quality: "abstracted" }, { id: "n", name: "Wild-type", wild_type: true, quality: "abstracted" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }], conditions: [], genotypes: [{ alleles: ["n", "n"], phenotype: "wild" }, { alleles: ["PATN2", "n"], phenotype: "wild" }, { alleles: ["PATN2", "PATN2"], phenotype: "wild" }], nonviable_genotypes: [] } }, { id: "brindle", label: "Brindle", coat: true, plain: "n", tokens: ["Brn", "n"], groups: { Brn: ["Brn"], n: ["n"] }, gene: { format: 3, id: "brindle", name: "Brindle (MBTPS2)", symbol: "MBTPS2", evidence: "published", inheritance: "x_linked", affects_coat: true, alleles: [{ id: "Brn", name: "Brindle 1 (BR1)", wild_type: false, quality: "unverified" }, { id: "n", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "sparse-mane-tail", name: "Sparse mane and tail", changes_coat: false }, { id: "brindle", name: "Brindle", changes_coat: true, acts_on: [{ pigment: "both", action: "marks" }] }], conditions: [], genotypes: [{ alleles: ["n", null], phenotype: "wild" }, { alleles: ["n", "n"], phenotype: "wild" }, { alleles: ["Brn", null], phenotype: "sparse-mane-tail" }, { alleles: ["Brn", "n"], phenotype: "brindle" }, { alleles: ["Brn", "Brn"], phenotype: "sparse-mane-tail" }], nonviable_genotypes: [] } }, { id: "gbe1", label: "GBED", coat: false, plain: "N", tokens: ["gbed", "N"], groups: { gbed: ["gbed"], N: ["N"] }, gene: { format: 3, id: "gbe1", name: "GBE1 (GBED)", symbol: "GBE1", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "gbed", name: "GBED (G; c.102C>A, p.Tyr34Ter)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "gbe1-carrier", name: "GBE1 (GBED) carrier", changes_coat: false }, { id: "gbed", name: "Glycogen branching enzyme deficiency", changes_coat: false }], conditions: [{ id: "gbed", name: "Glycogen branching enzyme deficiency", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["gbed", "N"], phenotype: "gbe1-carrier" }, { alleles: ["gbed", "gbed"], phenotype: "gbed", conditions: ["gbed"] }], nonviable_genotypes: [] } }, { id: "prkdc", label: "SCID", coat: false, plain: "N", tokens: ["scid", "N"], groups: { scid: ["scid"], N: ["N"] }, gene: { format: 3, id: "prkdc", name: "PRKDC (SCID)", symbol: "PRKDC", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "scid", name: "SCID (five base-pair deletion, frameshift)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "prkdc-carrier", name: "PRKDC (SCID) carrier", changes_coat: false }, { id: "scid", name: "SCID (no immune system)", changes_coat: false }], conditions: [{ id: "scid", name: "SCID (no immune system)", severity: "lethal_in_early_life" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["scid", "N"], phenotype: "prkdc-carrier" }, { alleles: ["scid", "scid"], phenotype: "scid", conditions: ["scid"] }], nonviable_genotypes: [] } }, { id: "myo5a", label: "Lavender foal", coat: false, plain: "N", tokens: ["lfs", "N"], groups: { lfs: ["lfs"], N: ["N"] }, gene: { format: 3, id: "myo5a", name: "MYO5A (lavender foal)", symbol: "MYO5A", evidence: "published", inheritance: "autosomal", affects_coat: true, alleles: [{ id: "lfs", name: "Lavender foal (LFS; g.138235715del, c.4249del)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "myo5a-carrier", name: "MYO5A (lavender foal) carrier", changes_coat: false }, { id: "lavender-foal-syndrome", name: "Lavender foal syndrome", changes_coat: true, acts_on: [{ pigment: "both", action: "dilutes" }] }], conditions: [{ id: "lavender-foal-syndrome", name: "Lavender foal syndrome", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["lfs", "N"], phenotype: "myo5a-carrier" }, { alleles: ["lfs", "lfs"], phenotype: "lavender-foal-syndrome", conditions: ["lavender-foal-syndrome"] }], nonviable_genotypes: [] } }, { id: "plod1", label: "Fragile foal", coat: false, plain: "N", tokens: ["ffs", "N"], groups: { ffs: ["ffs"], N: ["N"] }, gene: { format: 3, id: "plod1", name: "PLOD1", symbol: "PLOD1", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "ffs", name: "Fragile foal (FFS; c.2032G>A, p.Gly678Arg)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "plod1-carrier", name: "PLOD1 carrier", changes_coat: false }, { id: "fragile-foal-syndrome", name: "Fragile foal syndrome", changes_coat: false }], conditions: [{ id: "fragile-foal-syndrome", name: "Fragile foal syndrome", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["ffs", "N"], phenotype: "plod1-carrier" }, { alleles: ["ffs", "ffs"], phenotype: "fragile-foal-syndrome", conditions: ["fragile-foal-syndrome"] }], nonviable_genotypes: [] } }, { id: "st14", label: "Naked foal", coat: false, plain: "N", tokens: ["nfs", "N"], groups: { nfs: ["nfs"], N: ["N"] }, gene: { format: 3, id: "st14", name: "ST14", symbol: "ST14", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "nfs", name: "Naked foal (NFS; c.388G>T, p.Glu130*)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "st14-carrier", name: "ST14 carrier", changes_coat: false }, { id: "naked-foal-syndrome", name: "Naked foal syndrome", changes_coat: false }], conditions: [{ id: "naked-foal-syndrome", name: "Naked foal syndrome", severity: "lethal_in_early_life" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["nfs", "N"], phenotype: "st14-carrier" }, { alleles: ["nfs", "nfs"], phenotype: "naked-foal-syndrome", conditions: ["naked-foal-syndrome"] }], nonviable_genotypes: [] } }, { id: "lama3", label: "JEB (LAMA3)", coat: false, plain: "N", tokens: ["jeb", "N"], groups: { jeb: ["jeb"], N: ["N"] }, gene: { format: 3, id: "lama3", name: "LAMA3", symbol: "LAMA3", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "jeb", name: "Junctional epidermolysis bullosa 2 (JEB2, J2)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "lama3-carrier", name: "LAMA3 carrier", changes_coat: false }, { id: "junctional-epidermolysis-bullosa-lama3", name: "Junctional epidermolysis bullosa (LAMA3)", changes_coat: false }], conditions: [{ id: "junctional-epidermolysis-bullosa-lama3", name: "Junctional epidermolysis bullosa (LAMA3)", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["jeb", "N"], phenotype: "lama3-carrier" }, { alleles: ["jeb", "jeb"], phenotype: "junctional-epidermolysis-bullosa-lama3", conditions: ["junctional-epidermolysis-bullosa-lama3"] }], nonviable_genotypes: [] } }, { id: "lamc2", label: "JEB (LAMC2)", coat: false, plain: "N", tokens: ["jeb", "N"], groups: { jeb: ["jeb"], N: ["N"] }, gene: { format: 3, id: "lamc2", name: "LAMC2", symbol: "LAMC2", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "jeb", name: "Junctional epidermolysis bullosa 1 (JEB1, J)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "lamc2-carrier", name: "LAMC2 carrier", changes_coat: false }, { id: "junctional-epidermolysis-bullosa-lamc2", name: "Junctional epidermolysis bullosa (LAMC2)", changes_coat: false }], conditions: [{ id: "junctional-epidermolysis-bullosa-lamc2", name: "Junctional epidermolysis bullosa (LAMC2)", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["jeb", "N"], phenotype: "lamc2-carrier" }, { alleles: ["jeb", "jeb"], phenotype: "junctional-epidermolysis-bullosa-lamc2", conditions: ["junctional-epidermolysis-bullosa-lamc2"] }], nonviable_genotypes: [] } }, { id: "b3galnt2", label: "Hydrocephalus", coat: false, plain: "N", tokens: ["hcp", "N"], groups: { hcp: ["hcp"], N: ["N"] }, gene: { format: 3, id: "b3galnt2", name: "B3GALNT2 (Friesian hydrocephalus)", symbol: "B3GALNT2", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "hcp", name: "Hydrocephalus (HCP; c.1423C>T, p.Gln475*)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "b3galnt2-carrier", name: "B3GALNT2 (hydrocephalus) carrier", changes_coat: false }, { id: "friesian-hydrocephalus", name: "Friesian hydrocephalus", changes_coat: false }], conditions: [{ id: "friesian-hydrocephalus", name: "Friesian hydrocephalus", severity: "lethal_at_birth" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["hcp", "N"], phenotype: "b3galnt2-carrier" }, { alleles: ["hcp", "hcp"], phenotype: "friesian-hydrocephalus", conditions: ["friesian-hydrocephalus"] }], nonviable_genotypes: [] } }, { id: "slc5a3", label: "FIS", coat: false, plain: "N", tokens: ["fis", "N"], groups: { fis: ["fis"], N: ["N"] }, gene: { format: 3, id: "slc5a3", name: "SLC5A3", symbol: "SLC5A3", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "fis", name: "Foal immunodeficiency syndrome (FIS)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "slc5a3-carrier", name: "SLC5A3 carrier", changes_coat: false }, { id: "foal-immunodeficiency-syndrome", name: "Foal immunodeficiency syndrome", changes_coat: false }], conditions: [{ id: "foal-immunodeficiency-syndrome", name: "Foal immunodeficiency syndrome", severity: "lethal_in_early_life" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["fis", "N"], phenotype: "slc5a3-carrier" }, { alleles: ["fis", "fis"], phenotype: "foal-immunodeficiency-syndrome", conditions: ["foal-immunodeficiency-syndrome"] }], nonviable_genotypes: [] } }, { id: "rapgef5", label: "EFIH", coat: false, plain: "N", tokens: ["efih", "N"], groups: { efih: ["efih"], N: ["N"] }, gene: { format: 3, id: "rapgef5", name: "RAPGEF5", symbol: "RAPGEF5", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "efih", name: "EFIH (c.2624C>A, p.Ser875*)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "rapgef5-carrier", name: "RAPGEF5 carrier", changes_coat: false }, { id: "efih", name: "Hypoparathyroidism (EFIH)", changes_coat: false }], conditions: [{ id: "efih", name: "Hypoparathyroidism (EFIH)", severity: "lethal_in_early_life" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["efih", "N"], phenotype: "rapgef5-carrier" }, { alleles: ["efih", "efih"], phenotype: "efih", conditions: ["efih"] }], nonviable_genotypes: [] } }, { id: "met", label: "MET", coat: false, plain: "N", tokens: ["met", "N"], groups: { met: ["met"], N: ["N"] }, gene: { format: 3, id: "met", name: "MET", symbol: "MET", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "met", name: "Embryonic lethal (14 bp deletion, frameshift)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "met-carrier", name: "MET carrier", changes_coat: false }, { id: "met-embryonic-lethal", name: "Embryonic lethal (MET)", changes_coat: false }], conditions: [], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["met", "N"], phenotype: "met-carrier" }, { alleles: ["met", "met"], phenotype: "met-embryonic-lethal", suspected_nonviable: true }], nonviable_genotypes: [] } }, { id: "ppib", label: "HERDA", coat: false, plain: "N", tokens: ["herda", "N"], groups: { herda: ["herda"], N: ["N"] }, gene: { format: 3, id: "ppib", name: "PPIB (HERDA)", symbol: "PPIB", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "herda", name: "HERDA (HR; c.115G>A)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "ppib-carrier", name: "PPIB (HERDA) carrier", changes_coat: false }, { id: "herda", name: "HERDA (fragile skin)", changes_coat: false }], conditions: [{ id: "herda", name: "HERDA (fragile skin)", severity: "impairing" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["herda", "N"], phenotype: "ppib-carrier" }, { alleles: ["herda", "herda"], phenotype: "herda", conditions: ["herda"] }], nonviable_genotypes: [] } }, { id: "toe1", label: "Cerebellar abiotrophy", coat: false, plain: "N", tokens: ["ca", "N"], groups: { ca: ["ca"], N: ["N"] }, gene: { format: 3, id: "toe1", name: "TOE1 (cerebellar abiotrophy)", symbol: "TOE1", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "ca", name: "Cerebellar abiotrophy (CA; TOE1 g.2171G>A, R95H)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "toe1-carrier", name: "TOE1 (cerebellar abiotrophy) carrier", changes_coat: false }, { id: "cerebellar-abiotrophy", name: "Cerebellar abiotrophy", changes_coat: false }], conditions: [{ id: "cerebellar-abiotrophy", name: "Cerebellar abiotrophy", severity: "impairing" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["ca", "N"], phenotype: "toe1-carrier" }, { alleles: ["ca", "ca"], phenotype: "cerebellar-abiotrophy", conditions: ["cerebellar-abiotrophy"] }], nonviable_genotypes: [] } }, { id: "ryr1", label: "MH", coat: false, plain: "N", tokens: ["MH", "N"], groups: { MH: ["MH"], N: ["N"] }, gene: { format: 3, id: "ryr1", name: "RYR1", symbol: "RYR1", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "MH", name: "Malignant hyperthermia", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "malignant-hyperthermia", name: "Malignant hyperthermia", changes_coat: false }, { id: "malignant-hyperthermia-severe", name: "Two copies (not documented)", changes_coat: false, documented: false }], conditions: [{ id: "malignant-hyperthermia", name: "Malignant hyperthermia", severity: "impairing" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["MH", "N"], phenotype: "malignant-hyperthermia", conditions: ["malignant-hyperthermia"] }, { alleles: ["MH", "MH"], phenotype: "malignant-hyperthermia-severe" }], nonviable_genotypes: [] } }, { id: "scn4a", label: "HYPP", coat: false, plain: "N", tokens: ["H", "N"], groups: { H: ["H"], N: ["N"] }, gene: { format: 3, id: "scn4a", name: "SCN4A (HYPP)", symbol: "SCN4A", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "H", name: "HYPP", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "hypp", name: "HYPP (periodic paralysis)", changes_coat: false }, { id: "hypp-two-copies", name: "HYPP (two copies)", changes_coat: false }], conditions: [{ id: "hypp", name: "HYPP (periodic paralysis)", severity: "impairing" }, { id: "hypp-two-copies", name: "HYPP (two copies)", severity: "impairing" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["H", "N"], phenotype: "hypp", conditions: ["hypp"] }, { alleles: ["H", "H"], phenotype: "hypp-two-copies", conditions: ["hypp-two-copies"] }], nonviable_genotypes: [] } }, { id: "gys1", label: "PSSM1", coat: false, plain: "N", tokens: ["P", "N"], groups: { P: ["P"], N: ["N"] }, gene: { format: 3, id: "gys1", name: "GYS1 (PSSM1)", symbol: "GYS1", evidence: "published", inheritance: "autosomal", affects_coat: false, alleles: [{ id: "P", name: "PSSM1 (c.925G>A, p.Arg309His)", wild_type: false, quality: "unverified" }, { id: "N", name: "Wild-type", wild_type: true, quality: "unverified" }], phenotypes: [{ id: "wild", name: "Wild type", changes_coat: false }, { id: "pssm1", name: "PSSM1 (tying-up)", changes_coat: false }, { id: "pssm1-severe", name: "PSSM1 (two copies)", changes_coat: false }], conditions: [{ id: "pssm1", name: "PSSM1 (tying-up)", severity: "impairing" }, { id: "pssm1-severe", name: "PSSM1 (two copies)", severity: "impairing" }], genotypes: [{ alleles: ["N", "N"], phenotype: "wild" }, { alleles: ["P", "N"], phenotype: "pssm1", conditions: ["pssm1"] }, { alleles: ["P", "P"], phenotype: "pssm1-severe", conditions: ["pssm1-severe"] }], nonviable_genotypes: [] } }] };

// src/shared/oeg.js
var ABSENT = "absent";
var HIDDEN = "present_not_showing";
var SHOWING = "showing";
var key = (p) => p.map((a) => a ?? "").sort().join("|");
var same = (x, y) => key(x) === key(y);
var REGIONS = { whole: ["body", "legs", "hair"], body: ["body"], points: ["legs", "hair"], hair_only: ["hair"], absent: [] };
var meets = (a, b) => REGIONS[a].some((r) => REGIONS[b].includes(r));
var both = (p) => p === "both" ? ["eumelanin", "pheomelanin"] : [p];
function gene(raw) {
  const rows = /* @__PURE__ */ new Map(), phen = new Map(raw.phenotypes.map((p) => [p.id, p])), cond = new Map((raw.conditions || []).map((c) => [c.id, c]));
  for (const r of raw.genotypes) rows.set(key(r.alleles), [r, true]);
  for (const r of raw.nonviable_genotypes || []) if (!rows.has(key(r.alleles))) rows.set(key(r.alleles), [r, false]);
  const ph = raw.alleles.find((a) => a.placeholder)?.id, inter = raw.interactions, memo = /* @__PURE__ */ new Map();
  const pair = (a, b) => raw.format >= 3 && ph ? [a === ph ? null : a, b === ph ? null : b] : [a, b];
  function outcome(a, b, context) {
    const p = pair(a, b), k = key(p), hit = rows.get(k);
    if (!hit) return null;
    const [row, viable] = hit;
    let id = row.phenotype ?? null;
    if (viable && inter && context && inter.depends_on.every((l) => context[l])) {
      const m = k + "#" + inter.depends_on.map((l) => key(context[l])).join("#");
      if (memo.has(m)) id = memo.get(m);
      else {
        for (const e of inter.table) if (same(e.alleles, row.alleles) && Object.entries(e.with).every(([l, q]) => context[l] && same(q, context[l]))) {
          id = e.phenotype;
          break;
        }
        memo.set(m, id);
      }
    }
    return { alleles: row.alleles, phenotype: id ? phen.get(id) || null : null, conditions: (row.conditions || []).map((c) => cond.get(c)).filter(Boolean), viable };
  }
  function cross(dam, sire) {
    const out = [];
    for (const x of pair(dam[0], dam[1])) for (const y of pair(sire[0], sire[1])) {
      const o = out.find((o2) => same(o2.alleles, [x, y]));
      if (o) {
        o.probability += 0.25;
        continue;
      }
      const r = outcome(x, y);
      out.push({ alleles: r ? r.alleles : [x, y], probability: 0.25, outcome: r });
    }
    return out;
  }
  const wild = raw.alleles.find((a) => a.wild_type).id;
  return {
    id: raw.id,
    raw,
    wild,
    affects_coat: raw.affects_coat,
    inheritance: raw.inheritance,
    phenotype: (id) => phen.get(id),
    pair,
    outcome,
    cross,
    alleles: raw.alleles.map((a) => a.id),
    phenotypes: raw.phenotypes,
    conditions: raw.conditions || []
  };
}
function database(raws, names3) {
  const genes = new Map(raws.map((r) => [r.id, gene(r)]));
  function evaluate(genotype, newborn = false) {
    const loci = Object.keys(genotype).filter((l) => genes.has(l)).sort(), out = {}, phen = {};
    for (const l of loci) {
      const o = genes.get(l).outcome(genotype[l][0], genotype[l][1], genotype);
      out[l] = o;
      if (o && o.phenotype) phen[l] = o.phenotype;
    }
    let eu = "whole", redGone = false;
    for (const l of loci) for (const a of phen[l]?.acts_on || []) if (a.action === "removes") {
      if (a.pigment !== "pheomelanin") eu = "absent";
      if (a.pigment !== "eumelanin") redGone = true;
    }
    for (const l of loci) for (const a of phen[l]?.acts_on || []) if (a.action === "restricts" && a.pigment !== "pheomelanin" && eu !== "absent") eu = a.where;
    const pheo = redGone ? "absent" : eu === "absent" ? "whole" : eu === "whole" ? "absent" : "body", where = { eumelanin: eu, pheomelanin: pheo };
    const maskers = loci.filter((l) => phen[l]?.masks).map((l) => [l, phen[l]]), rows = {};
    for (const l of loci) {
      const o = out[l];
      if (!o) continue;
      const g = genes.get(l), p = o.phenotype, r = { ...o, state: ABSENT, hidden_by: [], carried: p };
      let shows2 = false;
      if (!p) r.state = ABSENT;
      else if (!p.changes_coat) {
        const plain = g.outcome(genotype[l][0], genotype[l][1]), it = g.raw.interactions;
        if (it && plain && plain.phenotype && plain.phenotype.id !== p.id && plain.phenotype.changes_coat) {
          r.carried = plain.phenotype;
          r.state = HIDDEN;
          r.hidden_by = it.depends_on.filter((d) => phen[d]).map((d) => d + "." + phen[d].id);
        } else r.state = ABSENT;
      } else {
        shows2 = true;
        if (p.acts_on?.length) {
          shows2 = false;
          for (const a of p.acts_on) {
            const pg = both(a.pigment);
            if (a.action === "removes") shows2 = true;
            else if (a.action === "restricts") shows2 = shows2 || pg.some((x) => x === "eumelanin" && where[x] !== "absent");
            else if (pg.some((x) => meets(a.where || "whole", where[x]))) shows2 = true;
          }
          if (!shows2) {
            const mine = new Set(p.acts_on.flatMap((a) => both(a.pigment)));
            for (const m of loci) if (phen[m] && m !== l && phen[m].acts_on?.some((a) => (a.action === "removes" || a.action === "restricts") && (a.pigment === "both" || mine.has(a.pigment)))) r.hidden_by.push(m + "." + phen[m].id);
          }
        }
        r.state = shows2 ? SHOWING : HIDDEN;
      }
      if (r.state !== ABSENT) for (const [ml, mp] of maskers) {
        const mask = mp.masks;
        if (ml === l || newborn && mask.onset === "progressive") continue;
        if (!(mask.what === "coat_colour" ? g.affects_coat : mask.what.includes(l))) continue;
        if (mask.onset === "progressive" && p && p.masks && p.masks.onset === "birth") continue;
        r.hidden_by.push(ml + "." + mp.id);
        if (mask.complete !== false) r.state = HIDDEN;
      }
      rows[l] = { o: r, shows: shows2 };
    }
    return { rows, pigment: { eumelanin: eu, pheomelanin: pheo } };
  }
  const outcomes = (genotype, newborn = false) => {
    const { rows } = evaluate(genotype, newborn), o = {};
    for (const l in genotype) if (genes.has(l)) o[l] = rows[l] ? rows[l].o : null;
    return o;
  };
  function colourName(genotype, ev = evaluate(genotype)) {
    if (!names3) return null;
    const { rows, pigment } = ev, named = [];
    let term = null;
    const split = (ref) => {
      const i = ref.indexOf(".");
      return [ref.slice(0, i), ref.slice(i + 1)];
    };
    const showing = (ref) => {
      const [l, p] = split(ref), r = rows[l];
      return !!r && r.shows && r.o.phenotype?.id === p;
    };
    const present = (ref) => {
      const [l, p] = split(ref), r = rows[l];
      return !!r && (r.o.phenotype?.id === p || r.o.carried?.id === p);
    };
    const holds = (i) => "showing" in i ? showing(i.showing) : "present" in i ? present(i.present) : "unnamed" in i ? showing(i.unnamed) && !named.includes(i.unnamed) : "pigment" in i ? pigment[i.pigment] === i.is : "name" in i ? term === i.name : false;
    const refs = (rule) => rule.when.filter((i) => "showing" in i || "present" in i).map((i) => i.showing || i.present);
    for (const rule of names3.base) if (rule.when.every(holds)) {
      term = rule.to;
      named.push(...refs(rule));
      break;
    }
    if (term === null) return null;
    for (const rule of names3.rewrites) if (rule.when.every(holds)) {
      term = rule.to;
      named.push(...refs(rule));
    }
    const added = [];
    for (const rule of names3.additions) if (!added.includes(rule.add) && rule.when.every(holds)) added.push(rule.add);
    const text = [term, ...added].map((t) => names3.terms[t]).join(" ");
    for (const rule of names3.overrides) if (rule.when.every(holds)) return rule.text.replace("{name}", text);
    return text;
  }
  return { genes, gene: (id) => genes.get(id), evaluate, outcomes, pigmentState: (g) => evaluate(g).pigment, colourName };
}

// src/shared/engine.js
var DB = database(oeg_default.loci.map((L) => L.gene), oeg_default.names);
var LOCI = oeg_default.loci.map((L) => ({ id: L.id, name: L.label, al: L.tokens, plain: L.plain, coat: L.coat, x: L.gene.inheritance === "x_linked", groups: L.groups, G: DB.gene(L.id) }));
var NL = LOCI.length;
var COAT = LOCI.filter((L) => L.coat).length;
var ID = Object.fromEntries(LOCI.map((L, l) => [L.id, l]));
LOCI.forEach((L) => {
  L.always = L.id === "extension" || L.id === "agouti";
  L.p = L.al.indexOf(L.plain);
});
var tok = (L, i) => i < 0 ? null : L.al[i];
var norm = (i, j) => j < 0 || i >= 0 && i <= j ? [i, j] : [j, i];
var pk = (p) => p[0] + "," + p[1];
for (const L of LOCI) {
  L.info = /* @__PURE__ */ new Map();
  const rows = [...L.G.raw.genotypes, ...L.G.raw.nonviable_genotypes || []];
  for (let i = 0; i < L.al.length; i++) for (let j = L.x ? -1 : i; j < L.al.length; j++) {
    if (j >= 0 && j < i) continue;
    const p = norm(i, j), o = L.G.outcome(tok(L, p[0]), tok(L, p[1]));
    const row = o && rows.find((r) => r.alleles === o.alleles), lethal = o?.conditions.find((c) => c.severity.startsWith("lethal"));
    const lost = !o || !o.viable || !!row?.suspected_nonviable || !!lethal;
    L.info.set(pk(p), {
      lost,
      lostName: lost ? lethal ? lethal.name : `Two ${L.al[i]} copies, thought not to survive` : null,
      sick: o ? o.conditions.filter((c) => c.severity !== "informational").map((c) => c.name) : []
    });
  }
}
var info = (l, p) => LOCI[l].info.get(pk(p));
var plainPair = (l, male) => LOCI[l].x && male ? [LOCI[l].p, -1] : [LOCI[l].p, LOCI[l].p];
var plainHorse = (male) => LOCI.map((_, l) => plainPair(l, male));
var isPlain = (l, p) => p[0] === LOCI[l].p && (p[1] === LOCI[l].p || p[1] < 0);
var toOEG = (g) => Object.fromEntries(LOCI.map((L, l) => [L.id, [tok(L, g[l][0]), tok(L, g[l][1])]]));
var geno = (l, p) => LOCI[l].al[p[0]] + "/" + (p[1] < 0 ? "Y" : LOCI[l].al[p[1]]);
var encode = (g) => g.map((p) => (p[0] < 0 ? "-" : p[0].toString(36)) + (p[1] < 0 ? "-" : p[1].toString(36))).join("");
function decode(s) {
  if (typeof s !== "string" || s.length !== 2 * NL) throw Error("bad code");
  const g = [];
  for (let l = 0; l < NL; l++) {
    const c = (k) => s[2 * l + k] === "-" ? -1 : /^[0-9a-z]$/.test(s[2 * l + k]) ? parseInt(s[2 * l + k], 36) : NaN, p = norm(c(0), c(1));
    if (!(p[0] >= 0 && p[0] < LOCI[l].al.length && p[1] < LOCI[l].al.length && (p[1] >= 0 || LOCI[l].x))) throw Error("bad code");
    g.push(p);
  }
  return g;
}
var names = /* @__PURE__ */ new Map();
function coatName(g) {
  const k = encode(g);
  let n = names.get(k);
  if (n === void 0) {
    if (names.size > 2e5) names.clear();
    n = DB.colourName(toOEG(g));
    names.set(k, n);
  }
  return n;
}
var seenName = (g, adult) => {
  const n = coatName(g);
  return adult && /^grey \(/.test(n) ? "grey" : n;
};
var shows = (g, newborn = false) => {
  const { rows, pigment } = DB.evaluate(toOEG(g), newborn), out = { pigment };
  for (const l in rows) out[l] = [rows[l].o.phenotype?.id, rows[l].o.state, rows[l].shows];
  return out;
};
var lostTo = (g) => {
  for (let l = 0; l < NL; l++) {
    const i = info(l, g[l]);
    if (i.lost) return i.lostName;
  }
  return null;
};
function vetIssues(g) {
  const out = [];
  for (let l = 0; l < NL; l++) {
    if (l >= COAT) {
      if (!isPlain(l, g[l])) out.push("carries " + LOCI[l].name);
    } else out.push(...info(l, g[l]).sick.map((s) => s[0].toLowerCase() + s.slice(1)));
  }
  return out;
}
var matches = (g, goal, hard) => coatName(g) === goal && !lostTo(g) && (!hard || !vetIssues(g).length);
function mulberry(s) {
  return () => {
    s |= 0;
    s = s + 1831565813 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function foalPairs(l, a, b, sex) {
  const out = /* @__PURE__ */ new Map(), X = LOCI[l].x, s = X ? sex === "M" ? [-1] : [b[0] < 0 ? b[1] : b[0]] : b;
  for (const x of a) for (const y of s) {
    const q = norm(x, y), k = pk(q), o = out.get(k), p = 1 / (2 * s.length);
    if (o) o[1] += p;
    else out.set(k, [q, p]);
  }
  return [...out.values()];
}
var canCome = (a, b, g, sex) => g.every((p, l) => foalPairs(l, a[l], b[l], sex).some(([q]) => q[0] === p[0] && q[1] === p[1]));
var NAMED = /* @__PURE__ */ new Set();
var PRESENT = /* @__PURE__ */ new Set();
for (const part of ["base", "rewrites", "additions", "overrides"]) for (const r of oeg_default.names[part]) for (const w of r.when) {
  const ref = w.showing || w.present || w.unnamed;
  if (ref) NAMED.add(ref);
  if (w.present) PRESENT.add(w.present);
}
var matters = (l, p) => !!p && (NAMED.has(LOCI[l].id + "." + p.id) || !!p.acts_on?.some((a) => a.action === "removes" || a.action === "restricts"));
var RELEVANT = new Set(LOCI.slice(0, COAT).map((L, l) => l).filter((l) => LOCI[l].G.phenotypes.some((p) => matters(l, p)) || [...LOCI[l].info.values()].some((i) => i.lost || i.sick.length)));
var DEPENDS = LOCI.map((L) => LOCI.map((_, d) => d).filter((d) => LOCI[d].G.raw.interactions?.depends_on.includes(L.id)));
var UNITS = (() => {
  const up = LOCI.slice(0, COAT).map((_, l) => l), find = (l) => up[l] === l ? l : up[l] = find(up[l]);
  for (let l = 0; l < COAT; l++) for (const d of LOCI[l].G.raw.interactions?.depends_on || []) if (ID[d] < COAT) up[find(l)] = find(ID[d]);
  const m = /* @__PURE__ */ new Map();
  for (let l = 0; l < COAT; l++) {
    const r = find(l);
    if (!m.has(r)) m.set(r, []);
    m.get(r).push(l);
  }
  return [...m.values()];
})();

// src/shared/bank.json
var bank_default = {
  easy: [
    { g: "0011330011111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0100330201111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0000332201111122222211221111001188223322111111111-01111111111111111111111111111111", "M0001332201111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0100330201111122222211221111111188223322111111111111011111111111111111111111111111", "F0101332211111122222211221111110188223322111111111101111111111111111111111111111111", "M0000332201111122222211221111001188223322111111111-01011111111111111111111111111111", "M0001332201111122222211221111111188223322111111111-11111101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F1101230011111122222211221111011188223322111111111111111111111111111111111111111111", "F1101220211111122222211221111001188223322111111111111111111111111111111111111111111", "M0011220211111122222211221111001188223322111111111-11111111111111111111111111111101", "M1111230011111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F1101230011111122222211221111011188223322111111111111111111111111111111111111111111", "F1101220211111122222211221111001188223322111111111111111111111111111111111101110111", "M0011220211111122222211221111001188223322111111111-11111111111111111111011111111101", "M1111230011111122222211221111011188223322111111111-11111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1101330211111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0100330211111122222211221111111188223322111111111101111101111111111111111111111111", "F0001332211111122222211221111011188223322111111111111111101111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0100330211111122222211221111111188223322111111111111110111111111111111111111111111", "F0001332211111122222211221111011188223322111111111101111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011032201111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322111111111111111101111111111111111111111111", "F0100332211111122222211221111110188223322111111111111111111111111111111111111111111", "M1101332201111122222211221111011188223322111111111-11111101111111111111111111111111", "M0100032211111122222211221111111188223322111111111-11111101111111111111111111111111"], s: ["F0001332211111122222211221111111188223322111111111101110101111111111111111111111111", "F0100332211111122222211221111110188223322111111111111011111111111111111111111111111", "M1101332201111122222211221111011188223322111111111-11111101111111111111111111111111", "M0100032211111122222211221111111188223322111111111-11111101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1101030011111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0100030211111122222211221111011188223322111111111111111101111111111111111111111111", "F0001332211111122222211221111110188223322111111111111110111111111111111111111111111", "M0000032211111122222211221111001188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11111101111111111111111111111111"], s: ["F0100030211111122222211221111011188223322111111111111011111111111111111111111111111", "F0001332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0000032211111122222211221111001188223322111111111-01010101111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111330201111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0111332211111122222211221111011188223322111111111101011111111111111111111111111111", "F0100330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0100332201111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0111332211111122222211221111011188223322111111111101011101111111111111111111111111", "F0100330211111122222211221111111188223322111111111111110111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-01111101111111111111111111111111", "M0100332201111122222211221111011188223322111111111-11111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1101332211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0100332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211220111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211220111111188223322111111111-11111111111111111111011111111101"], s: ["F0100332211011122222211221111111188223322111111111111111111111111111111111101111111", "F0111332211111122222211220111111188223322111111111111111111011111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211220111111188223322111111111-11111111111111111111011101111101"], r: 2, f: 2, fs: 2 },
    { g: "1101030201111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0101332201111122222211221111111188223322111111111111110111111111111111111111111111", "F0011030211111122222211221111111188223322111111111111111111111111111111111111111111", "M1101332201111122222211221111111188223322111111111-11010111111111111111111111111111", "M0001032211111122222211221111011188223322111111111-11011111111111111111111111111111"], s: ["F0101332201111122222211221111111188223322111111111111111111111111111111111111111111", "F0011030211111122222211221111111188223322111111111111111111111111111111111111111111", "M1101332201111122222211221111111188223322111111111-11011101111111111111111111111111", "M0001032211111122222211221111011188223322111111111-11010101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0000002201111122222211221111000188223322111111111111111111111111111111111111111111", p: ["F0000332201111122222211221111111188223322111111111111111111111111111111111111111111", "F0001032211111122222211221111011188223322111111111111110111111111111111111111111111", "M0001332211111122222211221111000188223322111111111-11111111111111111111111111111111", "M0011032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332201111122222211221111111188223322111111111111011101111111111111111111111111", "F0001032211111122222211221111011188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111000188223322111111111-01011111111111111111111111111111", "M0011032211111122222211221111111188223322111111111-01010101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0011030211111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0011330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100032211111122222211221111111188223322111111111111111111111111111111111111111111", "M1100330211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0011330211111122222211221111111188223322111111111111011101111111111111111111111111", "F0100032211111122222211221111111188223322111111111101111101111111111111111111111111", "M1100330211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011330211111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322111111111111111101111111111111111111111111", "F0101330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111101111111111111111111111111", "M0000332211111122222211221111110188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211221111111188223322111111111101011111111111111111111111111111", "F0101330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111110188223322111111111-01010101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111122222211220011111188223322111111111-11111111111111111111111111111111", p: ["F0101132211111122222211220111111188223322111111111111111101111111111111111111111111", "F0100332211111122222211220011111188223322111111111111111111111111111111111111111111", "M0001332211111122222211220011111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101132211111122222211220111111188223322111111111111110101111101111111011111111111", "F0100332211111122222211220011111188223322111111111111111111111111111111011111111111", "M0001332211111122222211220011111188223322111111111-11111111110111110111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0001000211111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0100032211111122222211221111111188223322111111111111110111111111111111111111111111", "F1101330211111122222211221111111188223322111111111111110111111111111111111111111111", "M0101030211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0100032211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101330211111122222211221111111188223322111111111111011101111111111111111111111111", "M0101030211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0100332211111122222211221111011188223322111111111-11010111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111122022211221111111188223322111111111111111111111111111111111111111111", p: ["F1101332211111122022211220011111188223322111111111111111111111111111111011111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11111111111111111101111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122022211220011111188223322111111111111111111111111111111011111111111", "F1101332211111122222211221111111188223322111111111101111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11111111111111111101111101111111", "M0101332211111122222211221111111188223322111111111-11110111011111110111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101330211111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0101330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11011111111111111111111111111111"], s: ["F0101330211111122222211221111111188223322111111111111110101111111111111111111111111", "F0001332211111122222211221111011188223322111111111111111101111111111111111111111111", "M0001332211111122222211221111111188223322111111111-01110111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11010111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111000001111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0100030211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101330211111122222211221111011188223322111111111111111101111111111111111111111111", "M0101332201111122222211221111111188223322111111111-11111101111111111111111111111111", "M1100032211111122222211221111111188223322111111111-11110111111111111111111111111111"], s: ["F0100030211111122222211221111111188223322111111111101011101111111111111111111111111", "F0101330211111122222211221111011188223322111111111111110101111111111111111111111111", "M0101332201111122222211221111111188223322111111111-01011111111111111111111111111111", "M1100032211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111030011111122222211221111000188223322111111111111111111111111111111111111111111", p: ["F0001332211111122222211221111110188223322111111111101111111111111111111111111111111", "F0001330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000002211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101330211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0001332211111122222211221111110188223322111111111101111111111111111111111111111111", "F0001330211111122222211221111111188223322111111111101111111111111111111111111111111", "M0000002211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0101330211111122222211221111011188223322111111111-01110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211110122122211221111111188223322111111111-11111111111111111111111111111111", p: ["F0101332211111122122211221111111188223322111111111111111111111111111111111111111111", "F1101332211110022122211221111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0001332211110122122211221111111188223322111111111-11111111111111110111111111011101"], s: ["F0101332211111122122211221111111188223322111111111111111111111111111111111111111111", "F1101332211110022122211221111111188223322111111111111111111111111111111111111111101", "M0001332211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0001332211110122122211221111111188223322111111111-11111111111111110111111111011101"], r: 2, f: 2, fs: 2 },
    { g: "0100332211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F1111032211111122222211221111111188123322110011111111111111111111111111111111111111", "F0011032211111122222211221111111188123322110011111111111111111111111111110111111111", "M1101002211111122222211221111111188113322110111111-11111111111111111111111111111111", "M0100002211111122222211221111111188113322110111111-11111111111111111111111111111111"], s: ["F1111032211111122222211221111111188123322110011111111111111111111111111011111111111", "F0011032211111122222211221111111188123322110011111111111111011111111111110111111111", "M1101002211111122222211221111111188113322110111111-11111111111111110111111111011111", "M0100002211111122222211221111111188113322110111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011032201111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0000332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0100032211111122222211221111111188223322111111111111111111111111111111111111111111", "M1101032201111122222211221111011188223322111111111-11111111111111111111111111111111", "M0101332201111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332211111122222211221111111188223322111111111111011101111111111111111111111111", "F0100032211111122222211221111111188223322111111111111111101111111111111111111111111", "M1101032201111122222211221111011188223322111111111-01011111111111111111111111111111", "M0101332201111122222211221111111188223322111111111-11010101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111332211111122222211221111111188223322111111110111111111111111111111111111111111", p: ["F0000331211111122222211221111111188223322111111110111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111101111111111111111111", "M0101331211111122222211221111111188223322111111110-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000331211111122222211221111111188223322111111110111111101111111111111111111111111", "F0000332211111122222211221111111188223322111111111101111111111101111111111111111111", "M0101331211111122222211221111111188223322111111110-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111011111110111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211110122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0011332211110122222211221111111188223322111111111111110111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111110111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111"], s: ["F0011332211110122222211221111111188223322111111111111110111111101111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111011111111111110111", "M0111332211111122222211221111111188223322110111111-11111111111111110111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101032211111122222211221111000188223322111111111111111111111111111111111111111111", p: ["F0111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111011188223322111111111111011111111111111111111111111111", "M0001032211111122222211221111110188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0111332211111122222211221111111188223322111111111111110101111111111111111111111111", "F0001332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0001032211111122222211221111110188223322111111111-11111101111111111111111111111111", "M0111332211111122222211221111011188223322111111111-11111101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111002201111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0101032211111122222211221111011188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111101011111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332201111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0101032211111122222211221111011188223322111111111111111101111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111101111111111111111111111111", "M0101032211111122222211221111111188223322111111111-01110101111111111111111111111111", "M0100332201111122222211221111011188223322111111111-01011101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111002211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F1101032211111122222211121111111188223322111111111111111111111111111111111111111111", "F1101032211111122222211221111111188223322111111111111111111111111111111111111111111", "M0111332211111122222211221111001188223322111111111-11111101111111111111110111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101032211111122222211121111111188223322111111111111011111111111111101111111110111", "F1101032211111122222211221111111188223322111111111111111111110111111111110111111111", "M0111332211111122222211221111001188223322111111111-11110101111111111111110111111111", "M0011332211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111330011111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F1100332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001000211111122222211221111111188223322111111111111110111111111111111111111111111", "M1100030211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1100332211111122222211221111111188223322111111111111011111111111111111111111111111", "F0001000211111122222211221111111188223322111111111111111101111111111111111111111111", "M1100030211111122222211221111011188223322111111111-11011111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111000011111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F1101330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001032201111122222211221111111188223322111111111111111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11110111111111111111111111111111"], s: ["F1101330211111122222211221111111188223322111111111101111101111111111111111111111111", "F0001032201111122222211221111111188223322111111111111011111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-01010111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11011101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101330211111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0100002211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0101330211111122222211221111111188223322111111111-11111101111111111111111111111111"], s: ["F0100002211111122222211221111111188223322111111111111111101111111111111111111111111", "F0001332211111122222211221111111188223322111111111101111101111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11010111111111111111111111111111", "M0101330211111122222211221111111188223322111111111-01011111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F1100332211111122222211221111111188223322111111111111111111111111111111111111110111", "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1100332211111122222211221111111188223322111111111111111111111111111111011101110111", "F1100332211111122222211221111111188223322111111111111111101111111111111111111111111", "M0011332211111122222211221111011188223322111111111-11111111111111111111011111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332200111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332201111122222211221111111188223322111111111111111111111111111111111111111111", "M1111332200111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111110188223322111111111-11011101111111111111111111111111"], s: ["F0100332211111122222211221111111188223322111111111111110111111111111111111111111111", "F0001332201111122222211221111111188223322111111111101011111111111111111111111111111", "M1111332200111122222211221111111188223322111111111-11110101111111111111111111111111", "M0001332211111122222211221111110188223322111111111-01110101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011330000111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F1101032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100330211111122222211221111011188223322111111111111111111111111111111111111111111", "M0000332201111122222211221111011188223322111111111-01111111111111111111111111111111", "M0101032211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F1101032211111122222211221111111188223322111111111101111111111111111111111111111111", "F0100330211111122222211221111011188223322111111111111011111111111111111111111111111", "M0000332201111122222211221111011188223322111111111-11110111111111111111111111111111", "M0101032211111122222211221111011188223322111111111-11011111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111332201111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111101011111111111111111111111111111", "F0100332201111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211221111110188223322111111111-01111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111111110101111111111111111111111111", "F0100332201111122222211221111111188223322111111111101111111111111111111111111111111", "M0100332211111122222211221111110188223322111111111-11011101111111111111111111111111", "M1101332211111122222211221111111188223322111111111-01110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101332211011122222200221111111188223322111111111111111111111111111111111111111111", p: ["F1111332211111122222201221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222201221111111188223322111111111111111111111111111101111111111111", "M0000332211001122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-01111111111111111111111111111111"], s: ["F1111332211111122222201221111111188223322111111111101011111111111011111111111111111", "F1111332211111122222201221111111188223322111111111111111111111111011101111111111111", "M0000332211001122222211221111111188223322111111111-11111111111111011111111111110111", "M0101332211111122222211221111111188223322111111111-01111111111111111111111101111111"], r: 2, f: 2, fs: 2 },
    { g: "1101330201111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011332201111122222211221111011188223322111111111111111111111111111111111111111111", "M0100332211111122222211221111001188223322111111111-11111101111111111111111111111111", "M0000330211111122222211221111111188223322111111111-11111101111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0011332201111122222211221111011188223322111111111111011111111111111111111111111111", "M0100332211111122222211221111001188223322111111111-11111101111111111111111111111111", "M0000330211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111122012211221111111188223322111111111111111111111111111111111111111111", p: ["F0111332211111122122211221111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0111332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0001332211111122022211221111111188223322111111111-11111111110111111111111111111111"], s: ["F0111332211111122122211221111111188223322111111111111011111111111111111111111111111", "F0111332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0111332211111122222211221111011188223322111111111-11111111111111111111111111111101", "M0001332211111122022211221111111188223322111111111-11111111110111111111111111111101"], r: 2, f: 2, fs: 2 },
    { g: "0011032201111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0100032211111122222211221111111188223322111111111111110111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111110111111111111111111111111111", "M1100332201111122222211221111011188223322111111111-11011111111111111111111111111111", "M1111332201111122222211221111111188223322111111111-11110111111111111111111111111111"], s: ["F0100032211111122222211221111111188223322111111111101111101111111111111111111111111", "F0101332211111122222211221111111188223322111111111111110101111111111111111111111111", "M1100332201111122222211221111011188223322111111111-01110111111111111111111111111111", "M1111332201111122222211221111111188223322111111111-11111101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111002211111122222211220111111188223322111111111-11111111111111111111111111111111", p: ["F0101032211111122222211221111111188223322111111111111111111111101011111111111111111", "F1101032211111122222211220111111188223322111111111111111101111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111032211111122222211221111111188223322111111111-11110111111111111111111111111111"], s: ["F0101032211111122222211221111111188223322111111111111111111110101011111110111111111", "F1101032211111122222211220111111188223322111111111111111101111111111111111101111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111110111", "M1111032211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111032201111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0001032201111122222211221111011188223322111111111111111111111111111111111111111111", "F0100032211111122222211221111110188223322111111111101111111111111111111111111111111", "M0101032211111122222211221111001188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-01111111111111111111111111111111"], s: ["F0001032201111122222211221111011188223322111111111111011101111111111111111111111111", "F0100032211111122222211221111110188223322111111111111111111111111111111111111111111", "M0101032211111122222211221111001188223322111111111-11110101111111111111111111111111", "M0001332211111122222211221111011188223322111111111-01110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1100030201111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0111330211111122222211221111111188223322111111111101111111111111111111111111111111", "F0011332201111122222211221111111188223322111111111101111111111111111111111111111111", "M0011032211111122222211221111111188223322111111111-01110111111111111111111111111111", "M0100332211111122222211221111010188223322111111111-11111111111111111111111111111111"], s: ["F0111330211111122222211221111111188223322111111111111010111111111111111111111111111", "F0011332201111122222211221111111188223322111111111111110111111111111111111111111111", "M0011032211111122222211221111111188223322111111111-01111101111111111111111111111111", "M0100332211111122222211221111010188223322111111111-11011111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111000001111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0101032201111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0101030001111122222211221111001188223322111111111-11111111111111111111111111111111"], s: ["F0101032201111122222211221111111188223322111111111101110101111111111111111111111111", "F0100332211111122222211221111110188223322111111111111011111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-01110101111111111111111111111111", "M0101030001111122222211221111001188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0000332211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211220011010188223322111111111111110111111111111111111111111111", "F0101332211111122222211220011010188223322111111111111111111111111111111111111111111", "M0101332211111122222211220111000188223322111111111-11010111111111111111111111111111", "M1111332211111122222211220111000188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211220011010188223322111111111111110111110111011101111111111111", "F0101332211111122222211220011010188223322111111111111111111111111110111011111111111", "M0101332211111122222211220111000188223322111111111-11010111111111011101111111111111", "M1111332211111122222211220111000188223322111111111-11111111110111111101111101111101"], r: 2, f: 3, fs: 3 },
    { g: "0101002201111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0011330211111122222211221111110188223322111111111111111111111111111111111111111111", "F0101032211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001030211111122222211221111110188223322111111111-11111111111111111111111111111111", "M0101330201111122222211221111111188223322111111111-01111111111111111111111111111111"], s: ["F0011330211111122222211221111110188223322111111111101111111111111111111111111111111", "F0101032211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001030211111122222211221111110188223322111111111-11110111111111111111111111111111", "M0101330201111122222211221111111188223322111111111-01111101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011032211111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111111111101111111111111111111111111", "F0000032211111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211221111011188223322111111111-01111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-01111101111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111111011101111111111111111111111111", "F0000032211111122222211221111111188223322111111111111110101111111111111111111111111", "M0100332211111122222211221111011188223322111111111-11111101111111111111111111111111", "M0111332211111122222211221111111188223322111111111-01110101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0000332211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211220011010188223322111111111111011111111111111111111111111111", "F0001332211111122222211220111000188223322111111111111111111111111111111111111111111", "M1101332211111122222211220011010188223322111111111-11111111111111111111111111111101", "M1101332211111122222211220111000188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211220011010188223322111111111111011111111111111111111111110111", "F0001332211111122222211220111000188223322111111111111111111111111011111111111111111", "M1101332211111122222211220011010188223322111111111-11111111111111011111111111111101", "M1101332211111122222211220111000188223322111111111-11110111111101111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111330201111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F1101332201111122222211221111011188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "M1100002211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101330211111122222211221111011188223322111111111-01111111111111111111111111111111"], s: ["F1101332201111122222211221111011188223322111111111111110111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111011111111111111111111111111111", "M1100002211111122222211221111111188223322111111111-11011111111111111111111111111111", "M1101330211111122222211221111011188223322111111111-11011101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101332211111122222211220111110188223322111111111-11111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111110188223322111111111111111111111111111101111111110111", "M0001332211111122222211220111111188223322111111111-11111111111111111111110111111111", "M0101332211111122222211221111111188223322111111111-11111101111111111111111111011111"], s: ["F1101332211111122222211221111111188223322111111111111111111011111111111111111110111", "F1101332211111122222211221111110188223322111111111111110111111101111101110111110111", "M0001332211111122222211220111111188223322111111111-11110111111111111111110111111111", "M0101332211111122222211221111111188223322111111111-11111101111111111111111111011111"], r: 2, f: 2, fs: 2 },
    { g: "0111030000111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0000332201111122222211221111111188223322111111111101111111111111111111111111111111", "M0111032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100030211111122222211221111111188223322111111111-11011111111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332201111122222211221111111188223322111111111101011111111111111111111111111111", "M0111032211111122222211221111111188223322111111111-11111101111111111111111111111111", "M1100030211111122222211221111111188223322111111111-01111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111030000111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F1100332201111122222211221111111188223322111111111111111101111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111101111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101330211111122222211221111110188223322111111111-11111111111111111111111111111111"], s: ["F1100332201111122222211221111111188223322111111111111111101111111111111111111111111", "F0101332211111122222211221111111188223322111111111111110101111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0101330211111122222211221111110188223322111111111-11010101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332201111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322111111111111110111111111111111111111111111", "F0101332201111122222211221111111188223322111111111111110111111111111111111111111111", "M0001332211111122222211221111000188223322111111111-11111111111111111111111111111111", "M1101330211111122222211221111011188223322111111111-11110111111111111111111111111111"], s: ["F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332201111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111000188223322111111111-01011111111111111111111111111111", "M1101330211111122222211221111011188223322111111111-01110101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211021111111188223322110111111-11011111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111011111111111111111"], s: ["F0111332211111122222211221111111188223322111111111111111101111111111111111111110101", "F0100332211111122222211221111111188223322111111111101111111111111111111111111111111", "M0011332211111122222211021111111188223322110111111-01011111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111011111111111111101"], r: 2, f: 2, fs: 2 },
    { g: "0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F1100332211111122221111220011111188223322110111111111111111111111111111111111111111", "F0000332211111122221211220111111188223322110011111111111111111111111111111101111111", "M0111332211111122221211220111111188223322110011111-11111111111111111111111111111111", "M1100332211111122221111220011111188223322110111111-11111111110111111111111111111111"], s: ["F1100332211111122221111220011111188223322110111111111111111111111111111011111111111", "F0000332211111122221211220111111188223322110011111111111111111101111111111101111111", "M0111332211111122221211220111111188223322110011111-01111111111111111111011111111111", "M1100332211111122221111220011111188223322110111111-11011111110111110111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111122222211221111111128223322110111111-11111111111111111111111111111111", p: ["F0100332211111122222211221111111128223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111128223322111111111111111111111111111111111111111101", "M0001332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0100332211111122222211221111111128223322111111111111111111111111111111110111011111", "F0101332211111122222211221111111128223322111111111111111111111111111111111111111101", "M0001332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111101011101111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111030200111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0001330211111122222211221111110188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111111188223322111111111111111101111111111111111111111111", "M0001332201111122222211221111111188223322111111111-11111101111111111111111111111111", "M1100032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001330211111122222211221111110188223322111111111101011111111111111111111111111111", "F1100332211111122222211221111111188223322111111111101011111111111111111111111111111", "M0001332201111122222211221111111188223322111111111-01111101111111111111111111111111", "M1100032211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111330201111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0000330201111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332201111122222211221111111188223322111111111111111111111111111111111111111111", "M1100032211111122222211221111011188223322111111111-11011111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000330201111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332201111122222211221111111188223322111111111101010111111111111111111111111111", "M1100032211111122222211221111011188223322111111111-11011101111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101232211011122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0001332211011122222211221111111188223322111111111111111111111111111111111111111111", "F1101232211111122222211221111111188223322111111111111111111111111111111011111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001332211011122222211221111111188223322111111111111111111111111111111111111111111", "F1101232211111122222211221111111188223322111111111111111111111111111111011111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111002200111122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0101332201111122222211221111011188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0100030211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111101111111111111111111111111"], s: ["F0101332201111122222211221111011188223322111111111101011111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111101111111111111111111111111", "M0100030211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0000032211111122222211221111111188223322111111111-01111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1111332201111122222211221111111188223322110011111111111111111111111111111111111111", p: ["F1101332201111122222211221111111188223322111111111111111111111111111111111111110111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0101332211111122222211221111111188223322110011111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111011111111111111111"], s: ["F1101332201111122222211221111111188223322111111111111111111111111111111111111110111", "F1101332211111122222211221111111188223322111111111111111111111111110111111111111111", "M0101332211111122222211221111111188223322110011111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111010111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111332201111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332201111122222211221111111188223322111111111111111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111111110111111111111111111111111111", "F0000332201111122222211221111111188223322111111111101110111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-01010101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101330001111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F1101330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111110188223322111111111101111111111111111111111111111111", "M0001330211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0111332201111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101330211111122222211221111111188223322111111111111111101111111111111111111111111", "F0001332211111122222211221111110188223322111111111101011111111111111111111111111111", "M0001330211111122222211221111111188223322111111111-11011101111111111111111111111111", "M0111332201111122222211221111111188223322111111111-01111101111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111330201111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F1101332200111122222211221111011188223322111111111111111111111111111111111111111111", "F0100330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332201111122222211221111011188223322111111111-11111111111111111111111111111111", "M0100332201111122222211221111111188223322111111111-01111111111111111111111111111111"], s: ["F1101332200111122222211221111011188223322111111111111110111111111111111111111111111", "F0100330211111122222211221111111188223322111111111101111101111111111111111111111111", "M0011332201111122222211221111011188223322111111111-01010111111111111111111111111111", "M0100332201111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111102222211221111111188223322110111111111111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111101111111111111111101111111111111", "M0001332211111102222211221111111188223322110111111-11111111111111111111111111111111", "M0011332211111102222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322110111111111111111111111110111111111111101", "F0101332211111122222211221111111188223322111111111101111111111111010101011111111111", "M0001332211111102222211221111111188223322110111111-11111111111111111111111111111111", "M0011332211111102222211221111111188223322111111111-11111111111111011111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111330201111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0000330201111122222211221111011188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0101332201111122222211221111011188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-01111111111111111111111111111111"], s: ["F0000330201111122222211221111011188223322111111111111010101111111111111111111111111", "F0101332211111122222211221111111188223322111111111101111111111111111111111111111111", "M0101332201111122222211221111011188223322111111111-11111101111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011332211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0001030011111122222211221111111188222322111111111111111111111111111111111111111111", "F0111030011111122222211221111111188222322111111111111111111111111111111111111111111", "M1111000211111122222211221111111188222322111111111-11111101111111111111111111111111", "M0011000211111122222211221111111188222322111111111-11111111111111111111111111111111"], s: ["F0001030011111122222211221111111188222322111111111111010111110111111111111111111111", "F0111030011111122222211221111111188222322111111111111111111111111111111011111110111", "M1111000211111122222211221111111188222322111111111-11111101110111111111111111010111", "M0011000211111122222211221111111188222322111111111-11111111111111111111110111111111"], r: 2, f: 3, fs: 3 },
    { g: "0101222211111122222211221111111188223322001111111111111111111111111111111111111111", p: ["F0000232211111122222211221111111188223322011111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0000332211111122222211221111111188223322001111111-11111111111111111111111111111111", "M1100232211111122222211221111111188223322111111111-11111111011111111111111111111111"], s: ["F0000232211111122222211221111111188223322011111111111110101110111111111111111111111", "F1101332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0000332211111122222211221111111188223322001111111-11111111111111110111111111110111", "M1100232211111122222211221111111188223322111111111-11111111011111111111111111111101"], r: 2, f: 2, fs: 2 },
    { g: "1101030200111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0100332201111122222211221111111188223322111111111111110111111111111111111111111111", "F0001330201111122222211221111111188223322111111111111011111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0100332201111122222211221111111188223322111111111101111101111111111111111111111111", "F0001330201111122222211221111111188223322111111111111111101111111111111111111111111", "M0111332211111122222211221111111188223322111111111-01110111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0001332211111122222211221111110188223322110011111-11111111111111111111111111111111", p: ["F0001332211111122222211221111110188223322111111111111111111111111111111110111111111", "F0101332211111122222211221111111188223322111111111111111111111111110111111111111111", "M0000332211111122222211221111110188223322110111111-11111111011111111111111111111101", "M0011332211111122222211221111111188223322110011111-11111111010111111111111111111111"], s: ["F0001332211111122222211221111110188223322111111111111111111111111111111110111011111", "F0101332211111122222211221111111188223322111111111111111111111111110111111111111111", "M0000332211111122222211221111110188223322110111111-11110101011111111111111111111101", "M0011332211111122222211221111111188223322110011111-11111111010111111111111101111111"], r: 2, f: 2, fs: 2 },
    { g: "1100030211111122222211221111000188223322111111111111111111111111111111111111111111", p: ["F0111332211111122222211221111111188223322111111111101111101111111111111111111111111", "F0001032211111122222211221111011188223322111111111111111111111111111111111111111111", "M1111332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M0011000211111122222211221111111188223322111111111-11111101111111111111111111111111"], s: ["F0111332211111122222211221111111188223322111111111111110111111111111111111111111111", "F0001032211111122222211221111011188223322111111111111011111111111111111111111111111", "M1111332211111122222211221111110188223322111111111-01010111111111111111111111111111", "M0011000211111122222211221111111188223322111111111-11010101111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1100032211111122222211221111000188223322111111111111111111111111111111111111111111", p: ["F0100332211111122222211221111011188223322111111111111111101111111111111111111111111", "F0111332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M0001032211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0100332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0111332211111122222211221111011188223322111111111101110111111111111111111111111111", "M0001332211111122222211221111110188223322111111111-01010111111111111111111111111111", "M0001032211111122222211221111011188223322111111111-11011111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111330001111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332201111122222211221111111188223322111111111111111101111111111111111111111111", "M1100330211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111111011101111111111111111111111111", "F0000332201111122222211221111111188223322111111111111110111111111111111111111111111", "M1100330211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-01110111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111332201111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100332201111122222211221111111188223322111111111-11110111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111101111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100332201111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111102222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0111332211111122022211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111102222211221111111188223322111111111-11111111111111111111111111111101", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0111332211111122022211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111102222211221111111188223322111111111-11111111011111111111111111111101", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0100332211011122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0111332211001122222211220111111188223322110111111111111111110111111111111111111111", "F0101332211001122222211220111111188223322110111111111111111111111111111111111111111", "M0100332211011122222211220011111188223322110011111-11110111111111011111111111111111", "M1101332211011122222211220011111188223322110011111-01111111111111111111111111111111"], s: ["F0111332211001122222211220111111188223322110111111101111111110111111111111111111111", "F0101332211001122222211220111111188223322110111111111111111111111111111111111111111", "M0100332211011122222211220011111188223322110011111-11010111111111011111111111111111", "M1101332211011122222211220011111188223322110011111-01011111111111111111111101111111"], r: 2, f: 2, fs: 2 },
    { g: "0111030200111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0001330201111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0000030201111122222211221111111188223322111111111-01111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001330201111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0000030201111122222211221111111188223322111111111-01111101111111111111111111111111", "M0001332211111122222211221111111188223322111111111-01010111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0011332211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0111332211111122221211221111000188223322111111111111110111111111111111111111111111", "F0111332211111122221211221111000188223322111111111111111111111111111111111111111111", "M1111332211111122221111221111010188223322111111111-11111111111111111111111111111111", "M0011332211111122221111221111010188223322111111111-11111111111111111111111111111111"], s: ["F0111332211111122221211221111000188223322111111111111110111111111111111111111111111", "F0111332211111122221211221111000188223322111111111111111111111111111111111111111111", "M1111332211111122221111221111010188223322111111111-11111111111111111111111111111111", "M0011332211111122221111221111010188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1111002211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0101332211111122222211221111111188123322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111002211111122222211221111111188123322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211221111111188123322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111002211111122222211221111111188123322111111111-11111111111101111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101332201011122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1111332201111122222211221111111188223322111111111111110111111111111111111111111111", "M0001332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0111332211111122222211221111111188223322111111111111111111111111111111011111111111", "F1111332201111122222211221111111188223322111111111111110111111111111111111111111111", "M0001332211011122222211221111111188223322111111111-11111111111101111111111111111111", "M0000332211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101332211111111222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101332211111112222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111112222211221111111188223322111111111111111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111112222211221111111188223322111111111101111111111111111111111111111111", "F1100332211111112222211221111111188223322111111111111111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11111111010111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111101111111110111111111111101"], r: 2, f: 2, fs: 2 },
    { g: "1100332211111122220211221111111188223322111111111111111111111111111111111111111111", p: ["F0000332211111122220211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122220211221111111188223322111111111111111101111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111011111111111111111"], s: ["F0000332211111122220211221111111188223322111111111111111111011111111111111111111101", "F0001332211111122220211221111111188223322111111111111111101111111111111111111111101", "M0101332211111122222211221111111188223322111111111-11111111111111111101111111111101", "M1101332211111122222211221111111188223322111111111-11111111111111011101111111010111"], r: 2, f: 2, fs: 2 },
    { g: "1111332211111111222211221111110188223322111111111111111111111111111111111111111111", p: ["F0101332211111112222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111112222211121111110188223322111111111111111111111101111101111111111111", "M1101332211111122222211221111110188223322111111111-11111111111111111111110111111111", "M0011332211111112222211221111110188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111112222211221111111188223322111111111111111111111111110111111111111111", "F1100332211111112222211121111110188223322111111111111111111111101111101111111111111", "M1101332211111122222211221111110188223322111111111-11110111111111111111110111111111", "M0011332211111112222211221111110188223322111111111-11111111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "1101330201111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F0100032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011032211111122222211221111110188223322111111111111110111111111111111111111111111", "M0000330201111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11011111111111111111111111111111"], s: ["F0100032211111122222211221111111188223322111111111101111101111111111111111111111111", "F0011032211111122222211221111110188223322111111111101010111111111111111111111111111", "M0000330201111122222211221111111188223322111111111-01111101111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0011332211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0011332211111122222211220011001188123322111111111111111111111111111111111111111111", "F0111332211111122222211220111011188113322111111111111111111111111111111111111111111", "M1111332211111122222211220111011188113322111111111-11111111111111111111111111111111", "M1111332211111122222211220011001188123322111111111-11110111111111111111111111111111"], s: ["F0011332211111122222211220011001188123322111111111111111111111111111101111111111111", "F0111332211111122222211220111011188113322111111111111111111111111111111111111011111", "M1111332211111122222211220111011188113322111111111-11111111111111111111111111111111", "M1111332211111122222211220011001188123322111111111-11110111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1111332211111112222211220111111188223322111111111111111111111111111111111111111111", p: ["F0001332211111122222211220111111188223322111111111111111111111111111111111111111111", "F1111332211111112222211221111111188223322111111111111111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11011111111111111111111111111111"], s: ["F0001332211111122222211220111111188223322111111111101111111111111110111111111111111", "F1111332211111112222211221111111188223322111111111111111111111111111111111111011111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 2, f: 2, fs: 2 },
    { g: "0011030011111122222211221111110188223322111111111111111111111111111111111111111111", p: ["F1101032211111122222211221111111188223322111111111101111101111111111111111111111111", "F0000332211111122222211221111110188223322111111111111111101111111111111111111111111", "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0000330211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101032211111122222211221111111188223322111111111101111111111111111111111111111111", "F0000332211111122222211221111110188223322111111111111011111111111111111111111111111", "M0011332211111122222211221111011188223322111111111-11011101111111111111111111111111", "M0000330211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1100030200111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0000032211111122222211221111111188223322111111111111011111111111111111111111111111", "F0101330201111122222211221111111188223322111111111111011111111111111111111111111111", "M0100332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001330011111122222211221111011188223322111111111-11011111111111111111111111111111"], s: ["F0000032211111122222211221111111188223322111111111111110101111111111111111111111111", "F0101330201111122222211221111111188223322111111111101111111111111111111111111111111", "M0100332201111122222211221111111188223322111111111-11011101111111111111111111111111", "M0001330011111122222211221111011188223322111111111-11011111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "0111330211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0100330211111122222211221111111188223322111111111111111111111111111111111111111101", "F0011332211111122222211221111111188223322110111111111111111111111111111111101111111", "M1111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0100330211111122222211221111111188223322111111111111111111111111111101111111111101", "F0011332211111122222211221111111188223322110111111111011111110111111111111101111111", "M1111332211111122222211221111111188223322111111111-11111101111101111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111110101011111111111"], r: 2, f: 2, fs: 2 },
    { g: "0111112211011122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F1111332211111122222211021111111188223322111111111111111111111111111111111111111111", "F1100132211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000112211011122222211121111111188223322111111111-11111111111111111111111111110111", "M0001132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332211111122222211021111111188223322111111111111111111111111111101111111111111", "F1100132211111122222211221111111188223322111111111111110111111111111111111111011111", "M0000112211011122222211121111111188223322111111111-01111111111111111111111111110111", "M0001132211111122222211221111111188223322111111111-11111111111111110111110101111111"], r: 2, f: 2, fs: 2 },
    { g: "0011032200111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F1100332211111122222211221111110188223322111111111111111111111111111111111111111111", "F0001332201111122222211221111111188223322111111111111110111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0100032201111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1100332211111122222211221111110188223322111111111101110111111111111111111111111111", "F0001332201111122222211221111111188223322111111111101111101111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11110101111111111111111111111111", "M0100032201111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1111332211111122222211221111110188223322111111111-11111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0001332211111122222211221111110188223322111111111111111111111111111111110111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111110188223322111111111-11111111111111111111111101111111"], s: ["F0101332211111122222211221111111188223322111111111101110111111111111111111111111111", "F0001332211111122222211221111110188223322111111111111111111110111111111110111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111110188223322111111111-11111111111111111111111101111111"], r: 2, f: 2, fs: 2 },
    { g: "1111032200111122222211221111010188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111111110101111111111111111111111111", "F0000032201111122222211221111111188223322111111111111110111111111111111111111111111", "M0000332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0000032201111122222211221111111188223322111111111111110101111111111111111111111111", "M0000332211111122222211221111110188223322111111111-01111111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-01111111111111111111111111111111"], r: 2, f: 3, fs: 3 },
    { g: "1111332211111122222211221111111188223322110111110111111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322110111110011111111111101111111111111111111", "F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "M0101332211111122222211221111111188223322111111110-01111111111111111111111111111111", "M1101332211111122222211221111111188223322111111110-11111111111111111111111111011111"], s: ["F0011332211111122222211221111111188223322110111110011111111111101111111111111011111", "F0001332211111122222211221111111188223322110111111111111111111111111111111111111101", "M0101332211111122222211221111111188223322111111110-01111111111111111111111111111111", "M1101332211111122222211221111111188223322111111110-11111111111111111111111111011111"], r: 2, f: 2, fs: 2 }
  ],
  medium: [
    { g: "0100132211111122222211221111111188223322110111111-11111111111111111111111111111111", p: ["F0000110211011122222211221111001188223322110011111111111111111111111111111111111111", "F0100110211001122222211221111001188223322110111111111111111111111111111011111111111", "F0101110011011122222211221111001188223322110011111111111111111111111111111111111111", "F0100130011001122222211221111001188223322110111111111111111111111111111111111111111", "M1111130011001122222211221111001188223322110011111-11111111110111111111111101111111", "M1101130011001122222211221111001188223322110011111-11111111111111111111011111111111", "M0100110011001122222211221111011188223322110011111-11111101111111111111111111011101", "M1101110011001122222211221111011188223322110011111-01111111111111111111111111111111"], s: ["F0000110211011122222211221111001188223322110011111111111111111111111101011111111111", "F0100110211001122222211221111001188223322110111111111111101111111111111011111011111", "F0101110011011122222211221111001188223322110011111111111111111111111111111111111111", "F0100130011001122222211221111001188223322110111111111111111111111111111111111111111", "M1111130011001122222211221111001188223322110011111-11111111010111111111111101111111", "M1101130011001122222211221111001188223322110011111-11111111111101111111011111111111", "M0100110011001122222211221111011188223322110011111-11111101111111110111111111011101", "M1101110011001122222211221111011188223322110011111-01111111010111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0011111111111122222211221111011188223322111111111-11111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111011111111111110111111111111111", "F1101331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111111111111111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0111132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111132211111122222211221111111188223322111111111-01110111110111111111111111111111", "M0101331211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111111011111111111110111111111111101", "F1101331211111122222211221111111188223322111111111111111111110111111111111111111111", "F0111332211111122222211221111111188223322110111111111111111111101111111111111111111", "F1111332211111122222211221111111188223322110111111111110111111111111111110111111111", "M1100332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0111132211111122222211221111111188223322111111111-11110111011111110101111111111111", "M0111132211111122222211221111111188223322111111111-01110101110111111111111101011111", "M0101331211111122222211221111111188223322111111111-01011111111111111111111111111101"], r: 3, f: 3, fs: 3 },
    { g: "1111332211011122222211220100011188223322111111111111111111111111111111111111111111", p: ["F0001332211011122222211221111111188223322111111111111111111111111111111111111110111", "F0101332211011122222211221111111188223322111111111111111111111111111101111111111111", "F1101332211111122222211220111111188223322111111111111110111111111111111111111111111", "F1100332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0100332211111122222211221101111188223322111111111-01111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111011111111111111111", "M0111332211111122222211221101111188223322111111111-11111111111111111111111111111111"], s: ["F0001332211011122222211221111111188223322111111111111111111111111111111111111110111", "F0101332211011122222211221111111188223322111111111111111111111111111101111101111111", "F1101332211111122222211220111111188223322111111111111110111111111111111111111111111", "F1100332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0100332211111122222211221101111188223322111111111-01111111011101111111111111111111", "M0001332211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111011111111111111111", "M0111332211111122222211221101111188223322111111111-11111101111111110111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111012211111112222211221111010188223322111111111-11111111111111111111111111111111", p: ["F1101132211111122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111011188223322111111111111011111111111111111111111111111", "F0100332211111112222211221111111188223322111111111111111111111111111111111101111111", "F0011332211111122222211221111110188223322111111111111111111111111111111111111011111", "M1111332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000132211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0011032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101132211111122222211221111111188223322111111111111111111111101111111111111110111", "F1111332211111122222211221111011188223322111111111101011111111111111111011111110111", "F0100332211111112222211221111111188223322111111111111111111111101111111111101111111", "F0011332211111122222211221111110188223322111111111111111111111111110111111111011111", "M1111332211111122222211221111011188223322111111111-11111111111111111111111111111101", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000132211111122222211221111111188223322111111111-01110111111111110111111111111111", "M0011032211111122222211221111111188223322111111111-11111111011111111111111111111101"], r: 3, f: 3, fs: 3 },
    { g: "0000232211111122222211221111111188223322110111111111111111111111111111111111111111", p: ["F0000222211111122220211220011110188223322110011111111111111111111111111111111111111", "F0001222211111122220011220111110188223322110011111111111111111111111111111111110111", "F0011232211111122220011220011110188223322110011111111111111111111111111111111111111", "F0101222211111122220211220011110188223322110111111111111111111111111111111111111111", "M1111232211111122220011220011110188223322110011111-11111111111111111111111111111111", "M1101222211111122220011220011110188223322110111111-11111111111111111101110111111111", "M0001222211111122220011220111110188223322110011111-11111111111111111111111111111111", "M0100222211111122220011220111110188223322110011111-11111111111111111111111111111111"], s: ["F0000222211111122220211220011110188223322110011111111110111111111111111111111111111", "F0001222211111122220011220111110188223322110011111111110111011111110111111111110111", "F0011232211111122220011220011110188223322110011111111111111111111111111111111111111", "F0101222211111122220211220011110188223322110111111111111111111111011111111111111111", "M1111232211111122220011220011110188223322110011111-11111111111111111111111111111111", "M1101222211111122220011220011110188223322110111111-11111111110111111101010101011111", "M0001222211111122220011220111110188223322110011111-11111101111101111111111111111111", "M0100222211111122220011220111110188223322110011111-11111111111111110111110111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111332201111122110011220111111188223322111111111-11111111111111111111111111111111", p: ["F0011332211111122122211221111111108223322111111111111111111011111111111111111111111", "F0000332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122122211221111111188223322111111111111111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122220211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122122211221111111108223322111111111111111111011111111111110101111111", "F0000332211111122222211220111111188223322111111111111110111111111111111110111110111", "F0000332211111122222211221111111188223322111111111111111111110111111111111111011111", "F0000332211111122122211221111111188223322111111111111010111111111111111111111110111", "M0101332211111122222211221111111188223322111111111-11111111111111111101111111111111", "M0101332201111122222211221111111188223322111111111-01111111111111111111011101111101", "M0101332211111122220211221111111188223322111111111-11111111111111111111011111111111", "M0100332211111122220211221111111188223322111111111-01111111111111111101111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111222211011122222201121111111188223322111111111111111111111111111111111111111111", p: ["F0001332211111122222201221111111188223322111111111111111111111111111101111111111111", "F1100332211111122222211221111111188223322111111111111111111111111111111111111011111", "F0001332211111122222211221111111188222322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000332211011122222211221111111188223322111111111-11111111111111111111111111110111", "M0111232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011232211111122222211121111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222201221111111188223322111111111-11111101111111111111111111111111"], s: ["F0001332211111122222201221111111188223322111111111111111111111111111101111111111111", "F1100332211111122222211221111111188223322111111111111111111111111111111111111011111", "F0001332211111122222211221111111188222322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111011111111111111101111111111111", "M0000332211011122222211221111111188223322111111111-11111111011111111111111111110111", "M0111232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011232211111122222211121111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222201221111111188223322111111111-11111101110111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0000332211011122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0111331200001122222211220011001188223322111111111111111111111111111111111111111111", "F1101331101001122222211220011001188223322111111111111111111011111111111111111111111", "F1101331101001122222211220011001188223322111111111111111111110111111111111111111111", "F1100331200001122222211220011001188223322111111111111111111111111111111111111111111", "M0000331100001122222211220111001188223322111111111-11111111111111111111111111111111", "M0111331100011122222211220011011188223322111111111-11111111111111111111111111111111", "M0000331100001122222211220111001188223322111111111-11111111111111111111111111111111", "M0111331100011122222211220011011188223322111111111-11111111111111111111111111111111"], s: ["F0111331200001122222211220011001188223322111111111111110101111111111111111101111111", "F1101331101001122222211220011001188223322111111111111111111011111111111011111011111", "F1101331101001122222211220011001188223322111111111111111111110111111111111111111101", "F1100331200001122222211220011001188223322111111111111011111111111111111111111111111", "M0000331100001122222211220111001188223322111111111-11111111111101111111111111111111", "M0111331100011122222211220011011188223322111111111-11111111011111111111111111110111", "M0000331100001122222211220111001188223322111111111-11111111111101111111111111111111", "M0111331100011122222211220011011188223322111111111-11111111110111111111111101111111"], r: 3, f: 4, fs: 4 },
    { g: "0011022211011122222211221111011188223322110011111111111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1101332211111122222211221111011188223322111111111111111111111111111111011111111111", "F1101232211111122222211221111111188223322111111111111111111111101111111111111111111", "M0111332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11011111111101111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111032211111122222211221111111188223322111111111-11110111111111111111111111011111"], s: ["F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1101332211111122222211221111011188223322111111111111111111111111110111011111111111", "F1101232211111122222211221111111188223322111111111111011111111101111101111111111111", "M0111332211011122222211221111111188223322111111111-11111111111111111101111111011101", "M0111332211111122222211221111111188223322111111111-01011111111101111101111111111111", "M0011332211111122222211221111111188223322111111111-11111101111111111111011111111111", "M0111032211111122222211221111111188223322111111111-11110101111111111111111111011111"], r: 3, f: 3, fs: 3 },
    { g: "0000332211011122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101032200001122222211001111110188223322111111111111111101111111111111111111111111", "F0100002200001122222211021111110188223322111111111111111111111111111111111111111111", "F0011002201001122222211001111110188223322111111111111111111111111111111111111111111", "F0000002200011122222211001111110188223322111111111111111111111111111111111111111111", "M0001002200011122222211001111110188223322111111111-11111111111111111111111111111111", "M0001002200001122222211021111110188223322111111111-11111111111111111111110111111111", "M1101032200001122222211001111110188223322111111111-11111111011111111111111111111111", "M0001002201001122222211001111110188223322111111111-11111111111111111111111111110111"], s: ["F0101032200001122222211001111110188223322111111111111111101011111111111111111111111", "F0100002200001122222211021111110188223322111111111111111111111111111111111111111111", "F0011002201001122222211001111110188223322111111111111111111111111111111111111111111", "F0000002200011122222211001111110188223322111111111111111111111111111111111101111111", "M0001002200011122222211001111110188223322111111111-11111111111111111111111111111111", "M0001002200001122222211021111110188223322111111111-11111111111101111111110111111111", "M1101032200001122222211001111110188223322111111111-11111111011111111111111111111111", "M0001002201001122222211001111110188223322111111111-11111111111111110111111101110111"], r: 3, f: 4, fs: 4 },
    { g: "1111332211111122222211220111110188223322110011111-11111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322110111111101111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322110111111111111101111111111111111111111111", "M0001330211111122222211221111111188223322111111111-11111111111111111111111111111101", "M0101331211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001332211111122222211221111111188223322110111111101111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322110111111111111101111111111111111111111111", "M0001330211111122222211221111111188223322111111111-11111111111111111111111111111101", "M0101331211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111111101111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0000332211111122002211221111111188223322111111111111111111111111111111111111111111", p: ["F1111331200111122002211221111111188220022110011111111111111111111111111111111111111", "F0000331200111122002211221111111188220022110011111111111111111111111111111111111111", "F0111331100111122002211221111111188220022110111111111111111111111111111110111111111", "F0111331101111122002211221111111188220022110011111111111111111111111111111111111111", "M1111331100111122002211221111111188220022110111111-11111111111111111111111111111111", "M0111331100111122022211221111111188220322110011111-11111111111111111111111111111101", "M1101331100111122022211221111111188220322110011111-11011111111111111111111111111111", "M0001331101111122002211221111111188220022110011111-11111111111111111111110111111111"], s: ["F1111331200111122002211221111111188220022110011111111111111011111111111111111111111", "F0000331200111122002211221111111188220022110011111111111111111111111111111111111111", "F0111331100111122002211221111111188220022110111111111111111111111111101110111111111", "F0111331101111122002211221111111188220022110011111111111111111111111111111111111111", "M1111331100111122002211221111111188220022110111111-11111111111111011111111111111111", "M0111331100111122022211221111111188220322110011111-11111111111111111111111111110101", "M1101331100111122022211221111111188220322110011111-11011111111111111111011111011111", "M0001331101111122002211221111111188220022110011111-11111111111111111111110111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111332201111111222211220011111188223322110011111-11111111111111111111111111111111", p: ["F0111332211111122222211220111111188223322111111111111111111111111111111110111111111", "F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0101332211111122222211220111111188223322111111111111111111111101111111111111111101", "M0101332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111112222211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111112222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0111332211111122222211220111111188223322111111111111111111110111111111110111111111", "F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322110111111111111111110111111111011111111111", "F0101332211111122222211220111111188223322111111111111111111111101111111111111111101", "M0101332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111112222211221111111188223322111111111-11111111111111111111111111111101", "M0111332211111122222211221111111188223322111111111-11111101111111111101011111111111", "M0001332211111112222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011130211111112222211021111111188223322110011111-11111111111111111111111111111111", p: ["F0101331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0111332211111102222211221111111188223322111111111101111111111111111111111111111111", "F0101332211111112222211221111111188223322111111111111111111111111111111111111011111", "F1111332211111112222211221111111188223322111111111111111111111111111111111111111111", "M1101132211111122222211021111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M1100330211111122222211221111111188223322111111111-11111111111111111111111111110111", "M1101332211111122222211221111111108223322110111111-11111111111111111111111111111111"], s: ["F0101331211111122222211221111111188223322111111111101111111111111111111111111111111", "F0111332211111102222211221111111188223322111111111101011111111111111111111111111111", "F0101332211111112222211221111111188223322111111111111111111111111111111111111011111", "F1111332211111112222211221111111188223322111111111111010111111111111111111111111111", "M1101132211111122222211021111111188223322111111111-11111111110111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111011111111111", "M1100330211111122222211221111111188223322111111111-01111111111111111111111111110111", "M1101332211111122222211221111111108223322110111111-11111101111101111111110111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111222211111122222211221111010188223322111111110-11111111111111111111111111111111", p: ["F0101332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100232211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100232211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211221111111188223322111111110-11111111111111111111111111111111", "M1111332211111122222211221111111188223322111111110-11111111111111111111111111111111", "M0101332211111122222211221111110188223322111111111-11111111111111111111111101011101", "M0100332211111122222211221111111188223322111111111-11111111111111011111111111111111"], s: ["F0101332211111122222211221111011188223322111111111111111111011111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111110111111111111111", "F0100232211111122222211221111111188223322111111111111111111111111011101111111110111", "F1100232211111122222211221111111188223322111111111101111111111111111111111111111111", "M0011332211111122222211221111111188223322111111110-11111111111111111111111111111101", "M1111332211111122222211221111111188223322111111110-11111111111101111111111111111111", "M0101332211111122222211221111110188223322111111111-11111111111111011111111101011101", "M0100332211111122222211221111111188223322111111111-11111111111111011111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011032211111122222212020111011188223322111111111-11111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111111011111111111111111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222212021111111188223322111111111111111111111111111111111111111111", "F1101332211111122222212221111111188223322111111111111111111111111111111111111110111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211220111111188223322111111111-11111111011111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111111111111111111011111111111111111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111111101", "F0011332211111122222212021111111188223322111111111111111111111101111111111111111111", "F1101332211111122222212221111111188223322111111111111111111111111111111111111110111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111011111", "M0101032211111122222211221111111188223322111111111-01111111111111111111111101111111", "M0001332211111122222211220111111188223322111111111-11111111011111111111110111111111", "M0001332211111122222211221111011188223322111111111-11111111111111110111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0111032211111122222211020011111188013322111111111111111111111111111111111111111111", p: ["F1111332211111122222211221111111188023322111111111111111111111111111111111111111111", "F0001032211111122222211221111111188223322111111111111111111111101111111111111111111", "F0001332211111122222211220111111188223322111111111101111111111111111111111111111111", "F1100332211111122222211020111111188223322111111111111111111111111111111111111011111", "M0000332211111122222211221111111188123322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0000332211111122222211221111111188223322110111111-11111111111111011111111111111101", "M1100032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332211111122222211221111111188023322111111111111111111111111111111111111111111", "F0001032211111122222211221111111188223322111111111111111111111101110111110111111111", "F0001332211111122222211220111111188223322111111111101110111111101011111111111111111", "F1100332211111122222211020111111188223322111111111111111111111111111111111111011111", "M0000332211111122222211221111111188123322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-01110111111111111111111111111111", "M0000332211111122222211221111111188223322110111111-11111111111111011111111111111101", "M1100032211111122222211221111111188223322111111111-11111101111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011332211111122222211220101111188223322110011110111111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0001332211111122222211221101111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111011101111111111111011111", "M1101332211111122222211221111111188223322111111110-11111111111101111111111111011111", "M0011332211111122222211221111111188223322111111110-11111111111111111111111111111111", "M0111332211111122222211220111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11011111111111111111111111111111"], s: ["F0011332211111122222211221111111188223322110111111111111101111111111111111111111111", "F0001332211111122222211221101111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111011101111111111111011111", "M1101332211111122222211221111111188223322111111110-11111111111101111111111101011111", "M0011332211111122222211221111111188223322111111110-11111111111111111111111111111111", "M0111332211111122222211220111111188223322111111111-01111111111101111111011111111111", "M0111332211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0011331211011122222211221111011188223322110011111111111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211011122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "M1111332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0001331211111122222211021111111188223322111111111-11111111111111111111111111111111", "M0011331211111122222211221111111188223322111111111-11111111111111111111111101111111", "M0011332211111122222211021111011188223322111111111-11111101111111011111111111111111"], s: ["F0001332211111122222211221111111188223322111111111111111111111101111111111111111111", "F0001332211011122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111011111", "M1111332211111122222211221111011188223322111111111-11111111110111111111111111110111", "M0001331211111122222211021111111188223322111111111-11111111111111111101111111111111", "M0011331211111122222211221111111188223322111111111-11110111111111110111011101111111", "M0011332211111122222211021111011188223322111111111-11111101111111011111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111332211111122000211221111110188223322110011111111111111111111111111111111111111", p: ["F1111332211111122220211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322110111111111111111111111111111111111111101", "F0101332211111122222211221111110188223322111111111111111111111111111111110111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "M0000332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M1101332211111122122211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122022211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122022211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332211111122220211221111111188223322111111111101111111111111110111111111111111", "F0101332211111122222211221111111188223322110111111101111111111111111111111111110101", "F0101332211111122222211221111110188223322111111111111111111111111111111110111111111", "F0011332211111122222211221111111188223322110111111111111111110101111111111111111101", "M0000332211111122222211221111110188223322111111111-11111111111111110111111111111111", "M1101332211111122122211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122022211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122022211221111111188223322111111111-11111111110111111111111101111101"], r: 3, f: 4, fs: 4 },
    { g: "1111012211011122222211020111011188223322111111111-11111111111111111111111111111111", p: ["F0101032211111122222211221111111188223322111111111111111111111111110111011111111111", "F0001132211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0001332211111122222211220111111188223322111111111111111111111111111111111111111111", "M0000332211011122222211001111111188223322111111111-11111111110111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100332211111122222211220111111188223322111111111-11111111111111111111111111111111", "M1100132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101032211111122222211221111111188223322111111111111011111110111110111011111111111", "F0001132211111122222211221111111188223322111111111111111111111111011111111111111111", "F0001332211111122222211221111011188223322111111111111111111111111011111111111111111", "F0001332211111122222211220111111188223322111111111111111111111111111111011111110111", "M0000332211011122222211001111111188223322111111111-11111111110101111111111111111111", "M0101332211111122222211221111111188223322111111111-11111101111111111111111111111111", "M1100332211111122222211220111111188223322111111111-11111111011111111111110111111111", "M1100132211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0111332201111122222211220111011128223322111111111111111111111111111111111111111111", p: ["F0011332211111122222211221111111128223322111111111111111111111111111111111111111111", "F0101332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0111332211111122222211220111111188223322111111111111111111110111111111111111111111", "F0100332201111122222211221111111188223322111111111111111111111111111111110111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111011111111111", "M0100332211111122222211221111111188223322111111111-11111111111101111111110111111101", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211221111111128223322111111111111010111110111111111111111111111", "F0101332211111122222211221111011188223322111111111111110111111111111111111111111111", "F0111332211111122222211220111111188223322111111111111111111110111111101111111111111", "F0100332201111122222211221111111188223322111111111111111111110111111111110111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111011111111111011111111111", "M0100332211111122222211221111111188223322111111111-11111111111101111101110111111101", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111032211011122222211221111011168223322111111111111111111111111111111111111111111", p: ["F0000332211111122222211221111011188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111168223322111111111111110111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111111101111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211011122222211021111111188223322111111111-11111111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11111111111111111111110111111111", "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332211111122222211221111011188223322111111111111111111110111011111111101111111", "F1101332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0000332211111122222211221111111168223322111111111101110111111111111111111111011111", "F0011332211111122222211221111111188223322111111111101111111111101111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211011122222211021111111188223322111111111-11111111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11111111111111011101110111111111", "M1100332211111122222211221111111188223322111111111-11111111011111110111011111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111332201011122222211221111110188223322001111111-11111111111111111111111111111111", p: ["F0100332211111122222211021111111188223322111111111111111111111111111111111111111111", "F0000332201111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322011111111111111111111111111111111111111111", "F0001332211111122222211221111110188223322111111111111111111011101111111111111111111", "M1101332211111122222211221111111188223322111111111-01111111111101111111111111111111", "M0001332211111122222211221111111188223322011111111-11111111111111111111111111111111", "M0011332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11111111111111111111011111111111"], s: ["F0100332211111122222211021111111188223322111111111111111111011111111111111111111111", "F0000332201111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322011111111111111111111101110111111111111111", "F0001332211111122222211221111110188223322111111111111111101011101111111111111111111", "M1101332211111122222211221111111188223322111111111-01111111111101110111111111111111", "M0001332211111122222211221111111188223322011111111-11111111111111111111111111111111", "M0011332201111122222211221111111188223322111111111-11111111111111111111111111011111", "M1111332211011122222211221111111188223322111111111-11111111111111111111011111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111030211111122222211221101011188223322111111111111111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322111111111111111111111111111111110111011111", "F1111332211111122222211221111011108223322111111111111111111111111111111111111111111", "F0001032211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001132211111122222211221111111188223322111111111-11110111111111111111011101111111", "M1100332211111122222211221101111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211221111111188223322111111111111111111111111011111110111011101", "F1111332211111122222211221111011108223322111111111111011111111111111111111111111111", "F0001032211111122222211221111111188223322111111111101111111111111111111111111111111", "F1100330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001132211111122222211221111111188223322111111111-11110111111111111111011101110101", "M1100332211111122222211221101111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0011132211111122222211221111111188223322111111111-11111111111111110101111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011332211011122222211220111111188223322000111111-11111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322011111111111111111111111111111111111111111", "F1111332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0111332211011122222211021111111188223322111111111-11111111111111111111111101111111"], s: ["F0101332211111122222211221111111188223322111111111111110111111111110111111111111111", "F1101332211111122222211221111111188223322011111111111111111111111111111111111111111", "F1111332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0111332211011122222211021111111188223322111111111-11111111111111111111111101111111"], r: 3, f: 3, fs: 3 },
    { g: "1111330211110022222211220111011188223322111111111111111111111111111111111111111111", p: ["F0001330211111122222211221111111188223322111111111111111111111111111111111101111111", "F1100332211111122222211221111011188223322111111111111110111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0111332211111122222211220111111188223322111111111-11111111111111111111111111011111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211110122222211221111111188223322111111111-11011111111111111111111111111111", "M0101332211110122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001330211111122222211221111111188223322111111111111111111111111110111111101111111", "F1100332211111122222211221111011188223322111111111111110111111111111101111111111111", "F0011332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0001330211111122222211221111111188223322111111111111111111111111111111111111111111", "M0111332211111122222211220111111188223322111111111-01111111111111111111111111011111", "M0111332211111122222211221111111188223322111111111-11111111111101111111111111111111", "M1101332211110122222211221111111188223322111111111-11011111111111111101111111111111", "M0101332211110122222211221111111188223322111111111-11111111111111111111011111111111"], r: 3, f: 4, fs: 4 },
    { g: "0011221211011122022211221111111188223322111111111-11111111111111111111111111111111", p: ["F0111331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000232211111122222211221111111188223322111111111111111111111111111111111111111111", "F1111232211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101332211011122222211221111111188223322111111111111111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111101111111111111", "M0001332211111122022211221111111188223322111111111-11111111111111111111111111111111", "M1111332211111122022211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0111331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000232211111122222211221111111188223322111111111111111111010111110111111111111111", "F1111232211111122222211221111111188223322111111111111111111110111111111111111111111", "F1101332211011122222211221111111188223322111111111111111111111101111111011111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111110111", "M1101332211111122222211221111111188223322111111111-11111111111111111101110111111111", "M0001332211111122022211221111111188223322111111111-11111111111111011111111111111111", "M1111332211111122022211221111111188223322111111111-11111111111111110111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", p: ["F0000222211001122122211220011001188223322111111111111111111111111111101111111111111", "F0100222211001122112211220111001188223322111111111111111111111111111111111111111111", "F0011222211001122122211220011001188223322111111111111111111111111111111111111111111", "F0011232211011122112211220011001188223322111111111111111111011111111111111111111111", "M1101232211011122112211220011001188223322111111111-11111111111111111111111111111111", "M0100222211001122112211220111001188223322111111111-11111111111111111111011111110111", "M0000222211001122112211220011011188223322111111111-11111111111111111111111111111111", "M1101222211001122112211220011011188223322111111111-11111111011111111111111111111111"], s: ["F0000222211001122122211220011001188223322111111111111111111111111111101110111111111", "F0100222211001122112211220111001188223322111111111111011111111111011111111111111111", "F0011222211001122122211220011001188223322111111111111111111111101111111111111111111", "F0011232211011122112211220011001188223322111111111111111111011111111111111111110111", "M1101232211011122112211220011001188223322111111111-11111101111111110111111111111111", "M0100222211001122112211220111001188223322111111111-11111111111111111111010111110111", "M0000222211001122112211220011011188223322111111111-11111111111111111111111111111111", "M1101222211001122112211220011011188223322111111111-11111111011111010111111111111101"], r: 3, f: 6, fs: 6 },
    { g: "1111032211111122222211021111010188223322001111111-11111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322111111111111111111111111110111111111111111", "F0001332211111122222211221111111188223322011111111111111111111111111111111111111111", "F0001332211111122222211221111011188223322111111111111111101111111111111111111111111", "F0101332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0111332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0011032211111122222211021111111188223322111111111-11111111111101111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111110188223322111111111-01111111111111111111111111111111"], s: ["F0011332211111122222211221111111188223322111111111111111111111111110111111111111111", "F0001332211111122222211221111111188223322011111111111111111111111011111111111111111", "F0001332211111122222211221111011188223322111111111111111101111111110111111111111111", "F0101332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0111332211111122222211221111011188223322111111111-11011111111111111111111111111111", "M0011032211111122222211021111111188223322111111111-11111111110101111111011111111111", "M0000332211111122222211221111111188223322111111111-11110111111111111111111111111101", "M0101332211111122222211221111110188223322111111111-01111111111111111111111111011111"], r: 3, f: 4, fs: 4 },
    { g: "1111222211111100220211220111111188223322111111111111111111111111111111111111111111", p: ["F0011332211111102222211221111111188223322111111111101111111110111111111111111111111", "F0000332211111122220211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211220111111188223322111111111-11111111111111111111111111111111", "M0111232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111102222211221111111188223322111111111-11111111111111111111111111111111", "M1101232211111122222211221111111188223322111111111-11111111110111111111111111111111"], s: ["F0011332211111102222211221111111188223322111111111101111111110111111111111111111101", "F0000332211111122220211221111111188223322111111111111111111111111011111111101011111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211220111111188223322111111111-11111111111111111111111111111111", "M0111232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111102222211221111111188223322111111111-11111111111111111111011111111111", "M1101232211111122222211221111111188223322111111111-11011111110111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111332211110022222211021111011188223322110111110-11111111111111111111111111111111", p: ["F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0001332211110122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211021111111188223322111111110-01111111111111111111111111111111", "M0111332211111122222211221111111188223322111111110-11111111111111111111111111111101", "M0101332211110122222211221111111188223322111111111-11011111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0100332211111122222211221111111188223322110111111111110111111111111111111111111111", "F0100332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0001332211110122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111101111111111111111111111111111111", "M0011332211111122222211021111111188223322111111110-01111101011101111111111111111111", "M0111332211111122222211221111111188223322111111110-11111111111111111111110111110101", "M0101332211110122222211221111111188223322111111111-11010111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111011111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111220211001122222211221111001188223322111111111111111111111111111111111111111111", p: ["F0111330211111122222211221111111188223322111111111111111111111111111111111101111111", "F0100332211111122222211221111111188223322111111111111111111110101111111111111111111", "F0100232211111122222211221111111188223322111111111111111111111111110111111111111111", "F0111332211011122222211221111111188223322111111111111111111111111111111111111110111", "M0100232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M1100332211011122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0111330211111122222211221111111188223322111111111111111111111111111111110101111111", "F0100332211111122222211221111111188223322111111111111111111110101111111111111111111", "F0100232211111122222211221111111188223322111111111111111111111111110101111111111111", "F0111332211011122222211221111111188223322111111111111111111111111111111111111110111", "M0100232211111122222211221111111188223322111111111-01110111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111101111111111111111111111111", "M0101332211111122222211221111011188223322111111111-01111111111101111111111111111111", "M1100332211011122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0011111211111122222211221111011188223322111111111111111111111111111111111111111111", p: ["F1101232211111122222211221111111188223322111111111111111111110111111111111111111111", "F0000332211111122222211021111111188223322111111111111111111111111111111111111111111", "F1111331211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101232211111122222211221111111188223322111111111111111111111101111111111111111111", "M0100332211111122222211221111111188223312111111111-11111111111111111111111111011111", "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0111132211111122222211021111111188223322111111111-11111111111111111111111111111111", "M1111132211111122222211221111111188223322111111111-11110111111111111111111111111111"], s: ["F1101232211111122222211221111111188223322111111111111111111110111111101111101111111", "F0000332211111122222211021111111188223322111111111111111111111111111111011111111111", "F1111331211111122222211221111111188223322111111111111011111111101111111111111111101", "F1101232211111122222211221111111188223322111111111111111111111101110111011111111111", "M0100332211111122222211221111111188223312111111111-11111111111111111111111111011111", "M0011332211111122222211221111011188223322111111111-11111111111111111111110111010111", "M0111132211111122222211021111111188223322111111111-11011111111111111111111111111111", "M1111132211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111232211111111222201221111011188223322111111111111111111111111111111111111111111", p: ["F1111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222201221111111188223322111111111111111111110111111111111111111101", "F0000332211111122222212221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111111111111111111101111111", "M0001332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0111232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111112222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111112222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332211111122222211221111111188223322111111111111111111111111111111111111110111", "F0100332211111122222201221111111188223322111111111111111101110111111111110111111101", "F0000332211111122222212221111111188223322111111111111011111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111111111111111111101111111", "M0001332211111122222211221111011188223322111111111-11110111111101111111111111111111", "M0111232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111112222211221111111188223322111111111-01111111111111111111111101110111", "M0101332211111112222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0111112211001122222211221111011188223322111111111111111111111111111111111111111111", p: ["F0001332211111122222211221111011188223322111111111111111111111111111101110111111111", "F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0000132211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111111101111111111111", "M0000332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0001132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001332211111122222211221111011188223322111111111111111111111111111101010111111111", "F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0000132211111122222211221111111188223322111111111111011111111111011111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111110101111111111111", "M0000332211011122222211221111111188223322111111111-11111111111111110111111111111111", "M0100332211011122222211221111111188223322111111111-11111111111111111111011111111111", "M0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0001132211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111000101111122222211221111011188223300111111111111111111111111111111111111111111", p: ["F0011032211111122222211221111111188223302111111111111111111111111111111110111111111", "F0011330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000031211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101330211111122222211221111111188223322111111111111110111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223302111111111-11111111111101111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0011032211111122222211221111111188223302111111111111111101111111011111110111011111", "F0011330211111122222211221111111188223322111111111111110111111101111111111111111111", "F0000031211111122222211221111111188223322111111111111111111110111111111111111111111", "F1101330211111122222211221111111188223322111111111111110111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0100332201111122222211221111111188223322111111111-01111111111111111111111111111111", "M0011332211111122222211221111111188223302111111111-11111111111101111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111110111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111222211111102222211221111001188223322110111111111111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0111232211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111102222211221111111188223322111111111111111111111111011111111111111111", "M0011232211111122222211221111111108223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M1111332211111122222211221111111188223322110111111-11111111111111011111011111111111"], s: ["F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0111232211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111111188223322111111111101111111111111111111111111111111", "F0011332211111102222211221111111188223322111111111111011111111111011111111111110111", "M0011232211111122222211221111111108223322111111111-11111111110111111111111111111111", "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111011188223322111111111-11111111111101110111111111111111", "M1111332211111122222211221111111188223322110111111-01111111111111010111011111111101"], r: 3, f: 3, fs: 3 },
    { g: "0111112201111122222211220111011188223322111111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0100332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "M1111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001132211111122222211121111111188223322111111111-11111111111111111111011111111111", "M0001332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111111111111111111111111110111110111", "F0100332211111122222211221111011188223322111111111111111111111111111111011111111111", "F0100332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111110111111111011111", "M1111332211111122222211221111111188223322111111111-11111111111111111111111111111101", "M0001132211111122222211121111111188223322111111111-11111111111111111111011111110111", "M0001332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000132211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111230211011122222211221111111188223322110011111111111111111111111111111111111111", p: ["F0111232211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111110111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011330211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0111232211111122222211221111111188223322111111111111110111111111111111111101111111", "F0000332211011122222211221111111188223322111111111111111111111111110111111111111101", "F0001332211111122222211221111111188223322111111111111111111111111110111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000332211111122222211221111111188223322110111111-11111111110111011101011111111111", "M0001332211111122222211221111111188223322110111111-11111111111101110111111101111111", "M0001332211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0011330211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 5, fs: 5 },
    { g: "1111110211111122222211220111110188223322111111111-11111111111111111111111111111111", p: ["F0101332211111122222211220111111188223322111111111101111111111111111111111111111111", "F1101332211111122222211221111110188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111110188223322111111111111111111111111111111111111111111", "F1100232211111122222211221111111188223322111111111111111111111111111111011111111111", "M0101330211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111132211111122222211221111111188223322111111111-11111111111111111111111111110111", "M0101132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211220111111188223322111111111101111111111111111111111111111111", "F1101332211111122222211221111110188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111110188223322111111111111111111111111011111111111111111", "F1100232211111122222211221111111188223322111111111111111111110111111111011111111111", "M0101330211111122222211221111111188223322111111111-11111111110111111101111101111111", "M1111132211111122222211221111111188223322111111111-11111111110111111111111101010101", "M0101132211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1101332201011122221111220111111188223322111111111111111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111101", "F0000332211011122222211221111111108223322111111111111111111111111111111111111111111", "F1101332201111122222211221111111188223322111111111111111111111111111111110111111111", "M1100332211111122221211221111111188223322111111111-11111111111101111111111111111111", "M0000332211111122221211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211120111111188223322111111111-11111111111111111111110111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111111011111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111101", "F0000332211011122222211221111111108223322111111111111111111111111111111111111111111", "F1101332201111122222211221111111188223322111111111101011111111111111111110111111111", "M1100332211111122221211221111111188223322111111111-11111111111101110111111111111111", "M0000332211111122221211221111111188223322111111111-11010111111111111111111111111111", "M0111332211111122222211120111111188223322111111111-01111111111111111111110111111111", "M0001332211111122222211221111111188223322111111111-01011111111111110111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111032211010022222211021111011188223322111111111-11111111111111111111111111111111", p: ["F1111332211110122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111110111111111111101111111", "F0101332211111122222211021111111188223322111111111111111111110111111111111111111111", "F0100332211110122222211221111111188223322111111111111111111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332211110122222211221111111188223322111111111111110111111111110111111111111111", "F0101332211111122222211221111111188223322111111111111111111110111111111111101111111", "F0101332211111122222211021111111188223322111111111101111111110111111111111111111111", "F0100332211110122222211221111111188223322111111111111111111111111110111011111111111", "M1111332211011122222211221111111188223322111111111-01011111111111111111111111111111", "M0101332211111122222211221111011188223322111111111-11111101011111111111111111110111", "M0011332211111122222211221111111188223322111111111-11111111111111011111110101111111", "M0100032211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 5, fs: 5 },
    { g: "0000332211111122222211221111111144223322111111111-11111111111111111111111111111111", p: ["F0001222201111122222211221100111144113322111111111111111111111111111111111111111111", "F1111222201111122222211221100111144113322111111111111111111111111111111111111111111", "F0111222201111122222211221100111144113322111111111111111111111111111111111111011111", "F0000222200111122222211221101111148113322111111111111111111111111111111111111111111", "M1101222200111122222211221101111144123322111111111-11111111111111111111111111111111", "M1101232200111122222211221100111144113322111111111-11111111111111111111111111111111", "M0101232200111122222211221100111148113322111111111-11111111111111111111111111111111", "M1100222200111122222211221100111144123322111111111-11111111111111111111111111111111"], s: ["F0001222201111122222211221100111144113322111111111111111101111101111111111111111111", "F1111222201111122222211221100111144113322111111111111111111111111111111111111111111", "F0111222201111122222211221100111144113322111111111111111111111111111111111111011111", "F0000222200111122222211221101111148113322111111111111111111111111111111111111111101", "M1101222200111122222211221101111144123322111111111-11111111111111111111111111111111", "M1101232200111122222211221100111144113322111111111-11111111111111111111111111111111", "M0101232200111122222211221100111148113322111111111-11111111111111111111111111111111", "M1100222200111122222211221100111144123322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0111332211011122222211021111011118223322110111111111111111111111111111111111111111", p: ["F1111332211111122222211021111111118223322111111111111111111011111111111111111011111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111110111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0000332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111110101111111110111111101"], s: ["F1111332211111122222211021111111118223322111111111111011111011111111111111111011111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111011111", "F0000332211111122222211221111011188223322111111111111111111111111111101111111111111", "F0001332211111122222211221111111188223322111111111111011111111111111111011111110111", "M0000332211111122222211221111111188223322111111111-11111111110111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0000332211011122222211221111111188223322111111111-11111111111111111111111111110111", "M0100332211111122222211221111111188223322111111111-11111111110101111111110111111101"], r: 3, f: 3, fs: 3 },
    { g: "1111332211011122222212221111011188223322001111111111111111111111111111111111111111", p: ["F0101332211111122222211221111111188223322111111111111111111111111111111111111111101", "F0000332211111122222211221111111188223322111111111111111101111111111111111111111111", "F1101332211111122222212221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0000332211111122222211221111111188223322011111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322011111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0100332211011122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211221111111188223322111111111111111111111111111111111111111101", "F0000332211111122222211221111111188223322111111111111110101011111110111111111111111", "F1101332211111122222212221111111188223322111111111111111111111111111111111111111101", "F0100332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0000332211111122222211221111111188223322011111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322011111111-11111111011111111111111111011111", "M0100332211111122222211221111111188223322111111111-01110111111111111111110111111111", "M0100332211011122222211221111111188223322111111111-11111111111101111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111002211111111222211220111110188223322110011111111111111111111111111111111111111", p: ["F0100032211111112222211221111111188223322111111111111110111111111111111111111111111", "F0101332211111112222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211221111110188223322111111111-11111111111111111101111111111111", "M0000332211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0100032211111122222211121111111188223322110111111-11111111111111111111111111111111", "M1101032211111122222211220111111108223322111111111-11111111111111111111111111111111"], s: ["F0100032211111112222211221111111188223322111111111111110111111111111111111111111111", "F0101332211111112222211221111111188223322111111111111111111111111011111111111111111", "F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111011111111111111111", "M0100332211111122222211221111110188223322111111111-11111111111101111101111111111111", "M0000332211111122222211221111111188223322111111111-11110111111111111111011111111111", "M0100032211111122222211121111111188223322110111111-11111111011111011111111111111111", "M1101032211111122222211220111111108223322111111111-11111111111111111111011111111111"], r: 3, f: 3, fs: 3 },
    { g: "0000332211111122222211221111111188223322110011111111111111111111111111111111111111", p: ["F0001332211011122221111221100110188223322110011111111111111111111111111111111111111", "F0001332211001122221111221101110188223322110011111111111111110111111111111111111111", "F0111332211001122221111221101110188223322110011111111111101111111111111111111111111", "F0011332211001122221111221100110188223322110111111111111111111111111111111111111111", "M0101332211011122221111221100110188223322110011111-11111111111111111111111111111111", "M0100332211001122221211221100110188223322110011111-11111111111111111111111111111111", "M0011332211001122221211221100110188223322110011111-11111111111111111111111111111111", "M1100332211001122221111221100110188223322110111111-11011111110111111111111111111111"], s: ["F0001332211011122221111221100110188223322110011111111111111111111111111111111111111", "F0001332211001122221111221101110188223322110011111111111111110111111111110101111111", "F0111332211001122221111221101110188223322110011111111111101111111011111111111011111", "F0011332211001122221111221100110188223322110111111111011111111111111111111111111111", "M0101332211011122221111221100110188223322110011111-11111111111111111111111111111111", "M0100332211001122221211221100110188223322110011111-11111111111111111111111111111111", "M0011332211001122221211221100110188223322110011111-11110111111111111111111111111111", "M1100332211001122221111221100110188223322110111111-11011111110111111111111111011101"], r: 3, f: 4, fs: 4 },
    { g: "0011002211111112222211221111011188223322010011111-11111111111111111111111111111111", p: ["F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1111032211111122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011032211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0011032211111122222211221111111188223322011111111-11111111111111111111111111111111", "M0100032211111112222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0001332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1111032211111122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011032211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0011032211111122222211221111111188223322011111111-11111111111111111111111111111111", "M0100032211111112222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111011188223322111111111-11111111111111111111111111011111"], r: 3, f: 3, fs: 3 },
    { g: "0111221211111122222211220111011188223322111111111-11111111111111111111111111111111", p: ["F0101332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0001331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000232211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001232211111122222211221111111188223322111111111111111111010111111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111101111111111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211220111111188223322111111111111111111111101111111111111111111", "F0001331211111122222211221111111188223322111111111111111111111111111111111111110111", "F0000232211111122222211221111111188223322111111111111110111111111111111111111111111", "F0001232211111122222211221111111188223322111111111111111111010111111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111101111101111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111101111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011330201111122222211221111110188221222111111111111111111111111111111111111111111", p: ["F0101332211111122222211121111111188221322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188221322111111111111111111111111111111111111111111", "F0111332211111122222211221111111188222322111111111111111111111111111111111111111111", "F0011332211111122222211021111111188222322111111111111111111110111111111111111111111", "M1111330211111122222211221111111188223322111111111-11011111111111111111111111111111", "M0011332211111122222211221111110188223322111111111-11110111111111111111111111111111", "M1111332201111122222211221111111188223322111111111-11111111111111111111111101111111", "M0111332201111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0101332211111122222211121111111188221322111111111111111111111111111111111111011111", "F1111332211111122222211221111111188221322111111111111111111111111111111111111111111", "F0111332211111122222211221111111188222322111111111101111111111111111111111111111111", "F0011332211111122222211021111111188222322111111111111110111110111111111111111111101", "M1111330211111122222211221111111188223322111111111-01011111111101111111111111111111", "M0011332211111122222211221111110188223322111111111-11010111111111111111111111111111", "M1111332201111122222211221111111188223322111111111-11111111110111111111111101111111", "M0111332201111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011012211111122222211220111111188223322110011111111111111111111111111111111111111", p: ["F0011332211111122222211220111111108223322111111111111111111011111111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0101332201111122222211221111111188223322111111111111111111011111111111111111111111", "M1111132211111122222211221111111188223322111111111-11111111111111111101111111111111", "M1111332211111122222211221111111188223322110111111-11111111011111110111111111111111", "M0011032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211220111111108223322111111111111111111011111110111110111111111", "F0000332211111122222211221111111188223322111111111111111111111111111101111111111111", "F0000332211111122222211221111111188223322110111111111111111011111111111111111111111", "F0101332201111122222211221111111188223322111111111111111111011111111111111111111111", "M1111132211111122222211221111111188223322111111111-11111111111111111101111111111111", "M1111332211111122222211221111111188223322110111111-11111111011111010101111111011111", "M0011032211111122222211221111111188223322111111111-11111111111101111111111111111111", "M1111132211111122222211221111111188223322111111111-11111111111111111111111111110111"], r: 3, f: 4, fs: 4 },
    { g: "1111002211111102222211221111110188223302110011111-11111111111111111111111111111111", p: ["F0101332211111122222211221111111188223302111111111111111111111111011111111111111101", "F0001032211111122222211221111111188223312111111111111111111111111111111011111111111", "F1111332211111122222211221111110188223322111111111101111111111111111111111111111111", "F1100332211111122222211221111111188223322110111111111111111111111011111111111111111", "M0100332211111102222211221111111188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111110188223322111111111-11111111111111111111111111111111", "M0001032211111102222211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111101111111111111"], s: ["F0101332211111122222211221111111188223302111111111111111111111111011111111101111101", "F0001032211111122222211221111111188223312111111111111111111111111111111011111111111", "F1111332211111122222211221111110188223322111111111101111111111111111111111111111111", "F1100332211111122222211221111111188223322110111111101111111111111011101111111111111", "M0100332211111102222211221111111188223322111111111-01111111111111111111111111111111", "M1100332211111122222211221111110188223322111111111-11111111111111011111111111111111", "M0001032211111102222211221111111188223322111111111-11011111111111110111111111111111", "M0111332211111122222211221111111188223322110111111-11111111111101111101111111110111"], r: 3, f: 4, fs: 4 },
    { g: "1111002211111122222211221111011128223322000011111-11111111111111111111111111111111", p: ["F0101032211111122222211221111111128223322111111111111111111111111011111111111111111", "F0101332211111122222211221111111188223322011111111101111111011111111111111111110111", "F0101032211111122222211221111111188223322110111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001032211111122222211221111111188223322011111111-11111111111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11111111111111111111011111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0011032211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0101032211111122222211221111111128223322111111111111111111111111011111111111111111", "F0101332211111122222211221111111188223322011111111101111111011111111111111111110111", "F0101032211111122222211221111111188223322110111111111011111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111111101011111111111111111", "M0001032211111122222211221111111188223322011111111-11111111111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11011111111111111111011111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0011032211111122222211221111011188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111022201111122222211221111011188223322111111111-11111111111111111111111111111111", p: ["F1111332201111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211220111111188223322111111111111111111011111111111111111111111", "F0001332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111110111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332201111122222211221111111188223322111111111111111101111111111111111111111111", "F0101332211111122222211220111111188223322111111111111111111011111111111111111111111", "F0001332211111122222211221111011188223322111111111111111111111111111111111111011111", "F0101332211111122222211221111111188223322111111111111111111110111111111011111110111", "M0011032211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0001232211111122222211221111111188223322111111111-01111111111111111111110101111111", "M0001332211111122222211221111111188223322111111111-11111111110111111111111111111111", "M0001332211111122222211221111111188223322111111111-11011111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1101032211011122222211221111110188223322111111111-11111111111111111111111111111111", p: ["F0000332211111122222211221111110188223322111111111111111111111111111111111111111111", "F0111032211111122222211221111111188223322111111111111011111111111111111111111111111", "F0101332211011122222211221111111188223322111111111111111111111101111111111111111111", "F0001332211111122222211221111111188223322011111111111111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322011111111-11111111111111111111111101111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332211111122222211221111110188223322111111111111111111110111111111111111111111", "F0111032211111122222211221111111188223322111111111111011111111111111111111111111111", "F0101332211011122222211221111111188223322111111111111111111111101110111111111111111", "F0001332211111122222211221111111188223322011111111111111111111111111111111111011111", "M0100332211111122222211221111111188223322111111111-11111111011101110111111111111111", "M0001332211111122222211221111111188223322011111111-11111111111111111111111101110111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111110111", "M0000332211111122222211221111111188223322111111111-11111111011111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0111000211011122222211220111001188223322111111111-11111111111111111111111111111111", p: ["F0001032211111122222211220111111188223322111111111111111111111111111111111111110111", "F0101331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100032211011122222211221111111188223322111111111111111111111111111111111111111111", "F0111030211111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211221111011188223322111111111-11110111111111111111111111111111", "M1111332211111122222211021111111188223322111111111-11111101111111111111111111111111", "M0100330211111122222211221111111188223322111111111-11111111011111111111111111110111", "M0000332211111122222211221111011188223322111111111-11111111111111111111110111111111"], s: ["F0001032211111122222211220111111188223322111111111111011111111111111101111111010111", "F0101331211111122222211221111111188223322111111111111111111111111111111111111110111", "F0100032211011122222211221111111188223322111111111111111111111111111111111111111111", "F0111030211111122222211221111111188223322111111111111111111111111111111111101110111", "M0100332211111122222211221111011188223322111111111-11110111111111111111111111111101", "M1111332211111122222211021111111188223322111111111-11111101111111111111111111111111", "M0100330211111122222211221111111188223322111111111-11111111011111111111111101110111", "M0000332211111122222211221111011188223322111111111-11111111111111111111110111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011000211111122222211221111011188223322001111111111111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322011111111111111111111111111111111111111111", "F0101332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0001032211111122222211221111111188223322111111111111110111111111111111111111111111", "F1101132211111122222211221111111188223322111111111111111111111111111111110111111111", "M0111330211111122222211221111111108223322111111111-11111111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1111332211111122222211221111111188223322011111111-11111111111111111111111111111111", "M0011132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211221111111188223322011111111111111111111111111111111111111111", "F0101332211111122222211221111011188223322111111111111111111111111111111111101111111", "F0001032211111122222211221111111188223322111111111111110111111111111111011111111111", "F1101132211111122222211221111111188223322111111111111111111111111010111110111111101", "M0111330211111122222211221111111108223322111111111-11111111111111111111110111111101", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111011111", "M1111332211111122222211221111111188223322011111111-11111111111111111111111111011111", "M0011132211111122222211221111111188223322111111111-11111111111111011111111111111111"], r: 3, f: 5, fs: 5 },
    { g: "1111002201111122222211221101110188223322111111111-11111111111111111111111111111111", p: ["F0011332211111122222211021111111188223322111111111111111111111111111111111111111111", "F1101332211111122222211221111110108223322111111111111111111111111111111111111111111", "F0011232211111122222211221111111188223322111111111111111111111111110111111111111111", "F1101332201111122222211221111111188223322111111111111111111111111111111111111111111", "M0100332211111122222211221101111188223322111111111-11111111111111111111111111111111", "M0100032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332201111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100032211111122222211221111111188223322111111111-11111111111111111111110111111111"], s: ["F0011332211111122222211021111111188223322111111111111111111111101111111111111111111", "F1101332211111122222211221111110108223322111111111111111111111111111111111101111111", "F0011232211111122222211221111111188223322111111111111111111111111110101111111111111", "F1101332201111122222211221111111188223322111111111111111111111111111111111111011101", "M0100332211111122222211221101111188223322111111111-11111111111111111111111111111111", "M0100032211111122222211221111111188223322111111111-11111111111111111111111101111111", "M1101332201111122222211221111111188223322111111111-11111111111111111101111111111111", "M0100032211111122222211221111111188223322111111111-11111111111111111111110111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111002211111122220011220111111188223322011111111111111111111111111111111111111111", p: ["F1101332211111122220211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122220211221111111188223322111111111111110111111111111111111111111111", "F0111002211111122222211121111111188223322011111111111011111111111111111111111111111", "F0000032211111122222211221111111188223322111111111111111111111111111111111111111111", "M0001332211111122222211221111111188223322011111111-11111111111111110101111111011111", "M1101332211111122222211220111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211220111111188223322111111111-11111111111111111111110111111111", "M0011332211111122022211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1101332211111122220211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122220211221111111188223322111111111111110111011111111111111111111101", "F0111002211111122222211121111111188223322011111111111010111111111111111110111111111", "F0000032211111122222211221111111188223322111111111111111101111111111111111111110111", "M0001332211111122222211221111111188223322011111111-11111111111111010101111111011111", "M1101332211111122222211220111111188223322111111111-11111111111111011101111111111111", "M0011332211111122222211220111111188223322111111111-11111111111111111111110101111111", "M0011332211111122022211221111111188223322111111111-11111111111111111111111101111101"], r: 3, f: 3, fs: 3 },
    { g: "0011112211011111222211221111111188223322110111111-11111111111111111111111111111111", p: ["F1101332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1111132211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000132211111122222211221111111188223322111111111111111111111111110111111111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111112222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111112222211221111111188223322111111111-11111111111111111111110111111111"], s: ["F1101332211011122222211221111111188223322111111111111111111111111111111111111011111", "F0111332211111122222211221111111188223322111111111111111111111111111111111111110111", "F1111132211111122222211221111111188223322111111111111010111111111111111111111111111", "F0000132211111122222211221111111188223322111111111111111111111111110111111111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111112222211221111111188223322111111111-11111111111111110111011111011111", "M0000332211111112222211221111111188223322111111111-11111111111111111111110111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111332211011122220211221111011188223322111111111-11111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111110111111111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111011111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211121111111188223322111111111111111111111101111111111111110111", "M0011332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211021111111188223322111111111-11111111111111111111111111111111", "M0001332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111110111111111111111"], s: ["F1101332211111122222211221111111188223322111111110111111111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111111011111111111111111111101", "F1101332211111122222211221111111188223322111111111111111111111111111111110111111111", "F1100332211111122222211121111111188223322111111111111111101111101111111111111110111", "M0011332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211021111111188223322111111111-11111111111111111111011111111111", "M0001332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111011188223322111111111-11111111111111110111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111002211011122002211220111111168223322111111111111111111111111111111111111111111", p: ["F0000332211111122222211220111111188223322111111111111111111110101111111111111111111", "F0100032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000032211111122222211221111111188223322111111111111111111111111110111111111111111", "F0101332211011122222211221111111188223322111111111111111111111111111111111111111111", "M1101332211111122022211221111111188223322111111111-11111111111111011111111111111111", "M1100032211111122222211221111111168223322111111111-11111111111111111111011111111101", "M0101332211111122022211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122122211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332211111122222211220111111188223322111111111111111111110101111111011111111111", "F0100032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000032211111122222211221111111188223322111111111111011111111111110111111111011111", "F0101332211011122222211221111111188223322111111111111111111011111111111111111111111", "M1101332211111122022211221111111188223322111111111-11111111111111011111111111111111", "M1100032211111122222211221111111168223322111111111-11111111111111111111011111111101", "M0101332211111122022211221111111188223322111111111-11111111111111111111111101110111", "M0011332211111122122211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111002211011122012211221111011188223322111111111-11111111111111111111111111111111", p: ["F1111332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0001332211111122022211221111111188223322111111111111111111111111111111111111111111", "F0000332211111122122211021111111188223322111111111111111111111111111111111111111111", "F1101332211011122222211221111111188223322111111111111111111111111110111111111111111", "M1101032211111122222211021111111188223322111111111-11111111111111111111111111111111", "M1111332211111122122211221111011188223322111111111-11111111111111111111111111111111", "M0001332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111332211111122222211221111011188223322111111111111011111111111111111111111111111", "F0001332211111122022211221111111188223322111111111101111111111111111111111111111101", "F0000332211111122122211021111111188223322111111111111111111111111111111111111111111", "F1101332211011122222211221111111188223322111111111101110111111111110111011111111111", "M1101032211111122222211021111111188223322111111111-11111111110111111111110111110111", "M1111332211111122122211221111011188223322111111111-11011111111111111101111111111111", "M0001332211011122222211221111111188223322111111111-11110111111111111111111111110111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111002211111122222211220111111128223322110011111111111111111111111111111111111111", p: ["F1100332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211220111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111111148223322111111111111111111111111111111111111111111", "F0000032211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111128223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111011111"], s: ["F1100332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211220111111188223322111111111111111111111111111111110111111111", "F1100332211111122222211221111111148223322111111111111111111011111111111111111110111", "F0000032211111122222211221111111188223322111111111111111111111111111111111111111101", "M0000032211111122222211221111111188223322111111111-01111111111111111111111111011111", "M0100332211111122222211221111111128223322111111111-11111111110111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111110111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111011111"], r: 3, f: 4, fs: 4 },
    { g: "1111111211111122221211221111011188223322111111111-11111111111111111111111111111111", p: ["F0001132211111122222211221111111188223322111111111111110111111111111111111111111111", "F1101332211111122221211221111111188223322111111111111111111111111111111111111111111", "F1101132211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111011188223322111111111111111111111111111111111111111111", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111331211111122222211221111111188223322111111111-11111111111111011111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001132211111122222211221111111188223322111111111111110111111111111111111111111111", "F1101332211111122221211221111111188223322111111111111111111111111111111111111111111", "F1101132211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111011188223322111111111101110111011111111111111111111101", "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111101", "M0111331211111122222211221111111188223322111111111-11111111111111011111111111111111", "M0100332211111122222211221111111188223322111111111-11011111111101111111011111111111", "M1101332211111122222211221111111188223322111111111-11011111111111110111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111002211111122222211220111111188223322110011111111111111111111111111111111111111", p: ["F0101332211111122222211220111111188223322111111111111111111111111111111110111111111", "F0100332211111122222211221111111188223322111111110111110111111111111111111111111111", "F0011332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111101110111111111111111111111"], s: ["F0101332211111122222211220111111188223322111111111111111111111111111111110111111111", "F0100332211111122222211221111111188223322111111110111110111111111111111111111111111", "F0011332211111122222211220111111188223322111111111111111111111111111111111111110111", "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111111111111101111111111101", "M1101332211111122222211221111111188223322110111111-11111111111111111111111111011111", "M0000032211111122222211221111111188223322111111111-11110101110111111111111111111111"], r: 3, f: 5, fs: 5 },
    { g: "1111222211010022222211221111111188223322110011111-11111111111111111111111111111111", p: ["F0101332211110122222211221111111188223322111111111111111111111111111111111111011111", "F1111332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211110122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "M1100232211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0111332211011122222211221111111108223322111111111-11111101111111111111110111111111", "M1101232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111111111"], s: ["F0101332211110122222211221111111188223322111111111111111111111111111111111111011111", "F1111332211111122222211221111111188223322111111111111111111111111110111111111111111", "F0100332211110122222211221111111188223322111111111111110111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "M1100232211111122222211221111111188223322111111111-11110111111111111111111111011111", "M0111332211011122222211221111111108223322111111111-11111101111111111111110111111111", "M1101232211111122222211221111111188223322111111111-11111111111111111101111111111111", "M0111332211111122222211221111111188223322110111111-11111111111111111111111111111111"], r: 3, f: 6, fs: 6 },
    { g: "1111332211111122222211220111011188223301110111111-11111111111111111111111111111111", p: ["F0001332211111122222211221111011188223322111111111111111111111111111111111111111111", "F1101332211111122222211220111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111111188223312111111111111111111111111111111111111111111", "F1101332211111122222211221111111188223312111111111111111111011111111111011111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322110111111-11111111011111111111111111111111", "M0011332211111122222211221111111188223302111111111-01111111011111111111111101111111"], s: ["F0001332211111122222211221111011188223322111111111111110111111111111111111111111111", "F1101332211111122222211220111111188223322111111111111110111111111111101010111110111", "F1100332211111122222211221111111188223312111111111111111111111111111111111111110111", "F1101332211111122222211221111111188223312111111111111111111011111111111011111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-01111111111111111101111111111111", "M0001332211111122222211221111111188223322110111111-11111111011111111111111111011111", "M0011332211111122222211221111111188223302111111111-01111111011111111111111101111111"], r: 3, f: 3, fs: 3 },
    { g: "0000231211111122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0001221111111122222211020011111188223322110011111111111111110101111111111111111111", "F0011231111111122222211000011111188223322110011111111111111111111111111111111111111", "F0100221211111122222211000011111188223322110011111111111111111111111111111111111111", "F0111231111111122222211000011111188223322110011111111111111111111111111011111111111", "M0100221111111122222211000111111188223322110111111-11111111111111111101111111111111", "M1100221111111122222211020011111188223322110011111-11111111111111111111111111111111", "M0001221111111122222211000111111188223322110111111-11111111111111111111111111111111", "M0101221211111122222211000011111188223322110011111-11111111110111111111111111111111"], s: ["F0001221111111122222211020011111188223322110011111111111111110101111111110111011111", "F0011231111111122222211000011111188223322110011111111111111111111011111110111111111", "F0100221211111122222211000011111188223322110011111111111111111111111111111111111111", "F0111231111111122222211000011111188223322110011111111111111111111111111011111111111", "M0100221111111122222211000111111188223322110111111-11111111111111111101111111111111", "M1100221111111122222211020011111188223322110011111-11111111111111111111011111011111", "M0001221111111122222211000111111188223322110111111-11111111111111111111111111111111", "M0101221211111122222211000011111188223322110011111-11111111110101111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0000332211111122222211220111111188223322111111111-11111111111111111111111111111111", p: ["F1100332211111122222211020011001188220022110011111111111111111111111111111111111111", "F0001332211111122222211000011001188220022110111111111011111111111111111111111111111", "F0011332211111122222211000011001188220322110011111111111111111111111111111111111111", "F0100332211111122222211000111011188220022110011111111111111111111111111111111111111", "M0000332211111122222211000111011188220022110011111-11110111111111111111111111111111", "M1100332211111122222211000011001188220022110111111-11110111111111111111111111111111", "M0101332211111122222211000011001188220322110011111-11111111111111111111111111011111", "M0011332211111122222211020011001188220022110011111-11011111111111111111111111111111"], s: ["F1100332211111122222211020011001188220022110011111111111111111101111111111111111111", "F0001332211111122222211000011001188220022110111111111011111111111111111111111011111", "F0011332211111122222211000011001188220322110011111111111111111111111111110111111111", "F0100332211111122222211000111011188220022110011111111111111111111111101011111111111", "M0000332211111122222211000111011188220022110011111-11110111111111111111111111111111", "M1100332211111122222211000011001188220022110111111-11110111111111111111111111111111", "M0101332211111122222211000011001188220322110011111-11111111111111111111111111010111", "M0011332211111122222211020011001188220022110011111-11011111111111111111111111110111"], r: 3, f: 6, fs: 6 },
    { g: "1111001211111122222211220111011118223322111111111111111111111111111111111111111111", p: ["F0100032211111122222211221111011188223322111111111111111111111111111111111111111111", "F0111031211111122222211221111111188223322111111111111111111111111111111111111111101", "F0011332211111122222211020111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011332211111122222211221111111118223322111111111-11110111111111111111110111111111", "M0001332211111122222211021111111188223322111111111-11111111111111111111111111111111", "M0001032211111122222211221111011188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111011111111101111111111111"], s: ["F0100032211111122222211221111011188223322111111111111111111111111111111111111111111", "F0111031211111122222211221111111188223322111111111111111111111111111111111111111101", "F0011332211111122222211020111111188223322111111111111111111111111111111111111011111", "F0100332211111122222211221111111188223322111111111111111111111111111111011111111111", "M0011332211111122222211221111111118223322111111111-11110111111101111111110111111111", "M0001332211111122222211021111111188223322111111111-01111111111101111111111111111111", "M0001032211111122222211221111011188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111011111111101111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111110211111122222211221111011188223322111111111-11111111111111111111111111111111", p: ["F0011332211111122222211221111011188223322111111111111111111111111111111111111111111", "F0100332201111122222211121111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211021111111188223322111111111111011111111111111111111111111111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011330211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100132211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211221111011188223322111111111111011111111101111111011111111111", "F0100332201111122222211121111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211021111111188223322111111111111011111111111110111111111110111", "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0011330211111122222211221111111188223322111111111-11111111111111011111111101111111", "M0100132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322111111111-11111111110111011111011111111111", "M1100132211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111332211110122222211120011110188223322110111111111111111111111111111111111111111", p: ["F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0000332211110122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111111111111111111111111111111010111", "M0011332211111122222211220111111188223322111111111-11111111111111111111111111111111", "M0100332211110122222211121111111188223322111111111-11111111111111011111111111111111", "M0111332211111122222211220111111188223322111111111-11111111011111111111111111111111", "M1101332211111122222211221111110188223322111111111-11111111111111111111111111111111"], s: ["F0100332211111122222211221111111188223322111111111111110111110111111111111111111111", "F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "F0000332211110122222211221111111188223322111111111111111111111111111111111111111111", "F1111332211111122222211221111111188223322110111111101111111110101111111111111010111", "M0011332211111122222211220111111188223322111111111-11111111111101111111111111111101", "M0100332211110122222211121111111188223322111111111-11111111111111010111111111111111", "M0111332211111122222211220111111188223322111111111-11111111011111111111111111111111", "M1101332211111122222211221111110188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1101000011110022222212221111111188223322111111110111111111111111111111111111111111", p: ["F0011032211110122222211221111111188223322111111111111111111111111111111111111111111", "F0101330211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211021111111188223322111111110111111111111111111111111111111111", "F0000030211111122222211221111111188223322111111111111111111111111011111111111111111", "M0000332211111122222211221111111188223322111111110-11111111111111111111111101111111", "M1101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211110122222211021111111188223322111111111-11111111110111111111111111111111", "M1111332211111122222212221111111188223322111111111-01111111011111111111111101111111"], s: ["F0011032211110122222211221111111188223322111111111111011111111111111111111111111111", "F0101330211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211021111111188223322111111110111111111110111111111111101111111", "F0000030211111122222211221111111188223322111111111111111111111111011111111111111111", "M0000332211111122222211221111111188223322111111110-11111101111111111111111101111111", "M1101032211111122222211221111111188223322111111111-11111111111111111111110111111111", "M0000332211110122222211021111111188223322111111111-11111111110111111111111111111111", "M1111332211111122222212221111111188223322111111111-01111111011111111111111101111111"], r: 3, f: 4, fs: 4 },
    { g: "0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", p: ["F0001110011111122222211021111000188223322111111111111111111111111111111111111111111", "F0100130011111122222211001111000188223322111111111111111111111111111111111111111111", "F0011130011111122222211001111000188223322111111111111111111111111111111111111111111", "F0111110211111122222211001111000188223322111111111111111111111111111111111111111111", "M1101110011111122222211001111010188223322111111111-11111111111111111111011111111111", "M0101110011111122222211021111000188223322111111111-11111111111111111111110111111111", "M0001110211111122222211001111000188223322111111111-11111111110111111111111111111111", "M0000110011111122222211001111010188223322111111111-11111111111111111111110111111111"], s: ["F0001110011111122222211021111000188223322111111111111111111111111111111111111111111", "F0100130011111122222211001111000188223322111111111111111111111111111111111111111111", "F0011130011111122222211001111000188223322111111111111111111111111111111011111111111", "F0111110211111122222211001111000188223322111111111111111111111111111101111111111111", "M1101110011111122222211001111010188223322111111111-11110111110111111111011111111111", "M0101110011111122222211021111000188223322111111111-11111111111111111111110101111111", "M0001110211111122222211001111000188223322111111111-11111111110111011111111111111111", "M0000110011111122222211001111010188223322111111111-11111111110111111111110111111111"], r: 3, f: 4, fs: 4 },
    { g: "1101330211011122222211021101111188223322110011111-11111111111111111111111111111111", p: ["F1101332211111122222211221111111188223322111111111111111111111101111111111111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111101111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0000332211111122222211021101111188223322111111111-01111111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11110111111111111111011111111111", "M0001332211111122222211221111111188223322110111111-11111111111111111111111111111111"], s: ["F1101332211111122222211221111111188223322111111111111111111011101111111110111111111", "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0000330211111122222211221111111188223322111111111101111111111111111111110101111111", "F0100332211111122222211221111111188223322111111111111111111110101111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111011111111111111111", "M0000332211111122222211021101111188223322111111111-01111111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-01110111111111111111011111111111", "M0001332211111122222211221111111188223322110111111-11111111111111111111111111111111"], r: 3, f: 5, fs: 5 },
    { g: "1111332201001122022211221111011188223322111111111-11111111111111111111111111111111", p: ["F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001332201111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111", "M0101332211011122222211221111111188223322111111111-11111111111101111111111111111111", "M1111332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122022211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122222211221111011108223322111111111-11111111111111111111111111111111"], s: ["F0100332211111122222211221111111188223322111111111111111111111111011111111111111111", "F0001332211111122222211221111111188223322111111111111110111111111111111111111111111", "F0001332201111122222211221111111188223322111111111111011101110111111111111111111111", "F0100332211111122222211221111111188223322111111111111110101111111011111111111111111", "M0101332211011122222211221111111188223322111111111-11111111110101111101111111111111", "M1111332211011122222211221111111188223322111111111-11111101111111111111111111110111", "M0001332211111122022211221111111188223322111111111-11111111111111111111111111111101", "M0001332211111122222211221111011108223322111111111-11111111111111111111111111011111"], r: 3, f: 3, fs: 3 },
    { g: "1111000111111122112212221111111188223322111111111111111111111111111111111111111111", p: ["F1111330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101331211111122222211221111111188223322111111111111111111111111111101111111111111", "F1101332211111122122211221111111188223322111111111111111111111111111101111111111111", "M0001332211111122222212221111111188223322111111111-11111111111111111111111111111111", "M0100331211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122122211221111111188223322111111111-11111111111111111111111111111111"], s: ["F1111330211111122222211221111111188223322111111111111111111111111111111111111111111", "F0001032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101331211111122222211221111111188223322111111111111110111111111111101111111111111", "F1101332211111122122211221111111188223322111111111111111111111111111101111101111111", "M0001332211111122222212221111111188223322111111111-01111111111111111101111111110101", "M0100331211111122222211221111111188223322111111111-01111111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-01111111111111111111110111110111", "M0011332211111122122211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0011332211001122222211221100011188223322110011111-11111111111111111111111111111111", p: ["F0011332211111122222211221111111188223322110111111111111111111111111111111111111111", "F1100332211111122222211221111011188223322111111111111111111111111111111111111111111", "F1101332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111101111111111111111111111111111111", "M1101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0100332211111122222211221101111188223322111111111-11111111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11111111111111111111111111111111", "M1111332211111122222211221101111188223322111111111-11111111111111111111111111111111"], s: ["F0011332211111122222211221111111188223322110111111111111111111111110111111111111111", "F1100332211111122222211221111011188223322111111111111111111111111111111111111110101", "F1101332211011122222211221111111188223322111111111111111111111111111111110111111111", "F0001332211111122222211221111111188223322111111111101110111111111111111111111111111", "M1101332211111122222211221111111188223322110111111-11110111111111111111111111111111", "M0100332211111122222211221101111188223322111111111-11110111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11111111111111111111110111111111", "M1111332211111122222211221101111188223322111111111-01111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0000132211011122222211221111111188223322111111111111111111111111111111111111111111", p: ["F0101110011001122222211221111010188223322111111111111111111111111111111111111111111", "F1101110211001122222211221111000188223322111111111111111111111111111111111111111111", "F0000110011001122222211221111010188223322111111111111111111111111111111111111011111", "F0000110211001122222211221111000188223322111111111111111111111111111111111111111111", "M0001130011001122222211221111000188223322111111111-11111111111111111111111111111111", "M0101110011011122222211221111000188223322111111111-11111111111111111111011111111111", "M0011110011011122222211221111000188223322111111111-11111111111101011111111111111111", "M0101130011001122222211221111000188223322111111111-11111111111111111111111111111111"], s: ["F0101110011001122222211221111010188223322111111111111111111111111111111011111111111", "F1101110211001122222211221111000188223322111111111111111111011111111111111111111111", "F0000110011001122222211221111010188223322111111111111111111111111111111111111011111", "F0000110211001122222211221111000188223322111111111111111111111111111111111111111101", "M0001130011001122222211221111000188223322111111111-11111111111111111111110111111111", "M0101110011011122222211221111000188223322111111111-11111101111111011111011111111111", "M0011110011011122222211221111000188223322111111111-11111101111101011111011111111111", "M0101130011001122222211221111000188223322111111111-11111111111111111111111111111111"], r: 3, f: 5, fs: 5 },
    { g: "0011030011111122222211221111011188223322110011111111111111111111111111111111111111", p: ["F0101330211111122222211021111111188223322111111111111111111111111111111111111111111", "F0011330211111122222211221111111188223322111111111101111111111111111111111111111111", "F1101032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101332211111122222211221111111188223322110111111-01111101111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11111111111111111111111111111111"], s: ["F0101330211111122222211021111111188223322111111111111111111111111111111111111111111", "F0011330211111122222211221111111188223322111111111101011111111111111111111111111111", "F1101032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0100332211111122222211221111111188223322110111111111111111111111111111111111111111", "M0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", "M0101032211111122222211221111111188223322111111111-11111111010111111111111111111111", "M1101332211111122222211221111111188223322110111111-01111101111111111111111111111111", "M1100332211111122222211221111011188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111332211111112110211221111111188223322111111111111111111111111111111111111111111", p: ["F0000332211111122122211221111111188223322111111111111111111111111111111111111111111", "F0011332211110122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211221111111188223322111111111111111111111111111111111111111111", "F1100332211111122222211221111111188223322111111111111111111111111110111111111111111", "M0101332211111122122211221111111188223322111111111-11111111111111111111111111111111", "M0001332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111101111111111111111111", "M0100332211111112222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332211111122122211221111111188223322111111111101111111110111111111111111111111", "F0011332211110122222211221111111188223322111111111111111111111111111101111111111111", "F0001332211111122222211221111111188223322111111111111111111110111111111111111111111", "F1100332211111122222211221111111188223322111111111111111111111101110111111111111111", "M0101332211111122122211221111111188223322111111111-11010101111101111111111111111111", "M0001332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211221111111188223322111111111-11011111110101111111110111111111", "M0100332211111112222211221111111188223322111111111-11111111111111111101111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0011221211111122222211221101111188223322110011111-11111111111111111111111111111111", p: ["F0111232211111122222211221111111188223322111111111111111111111111011111111111111111", "F1111331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111110111111111111111111111111111", "M0001332211111122222211221111111188223322111111111-01111111111111111111111111111111", "M1101232211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111111111111111111", "M0101332211111122222211221101111188223322111111111-01111111111111111111111111111111"], s: ["F0111232211111122222211221111111188223322111111111101111111111111011111111111111111", "F1111331211111122222211221111111188223322111111111111111111111111111111111111111111", "F0101332211111122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322110111111111110111111111111111111111111101", "M0001332211111122222211221111111188223322111111111-01111101111111111111111111111111", "M1101232211111122222211221111111188223322111111111-11111111110111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111101111111111111", "M0101332211111122222211221101111188223322111111111-01111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0000332211001122222211221111111188223322111111111111111111111111111111111111111111", p: ["F1100332211001122222211220001000188223322111111111111111111111111111111111111111111", "F0101332211001122222211220000010188223322111111111111111111111111111111111111111111", "F0001332211001122222211220000010188223322111111111111111111111111111111111111111111", "F1101332211001122222211220001000188223322111111111111111111111111111111111111111111", "M0000332211001122222211220100000188223322111111111-11111111111111111111111111011111", "M0111332211001122222211220100000188223322111111111-11111111111111111111111111111111", "M0000332211011122222211220000000188223322111111111-11111111111111111111111111111111", "M0011332211011122222211220000000188223322111111111-11111111111111111111111111111111"], s: ["F1100332211001122222211220001000188223322111111111111111111111111011111111111111111", "F0101332211001122222211220000010188223322111111111111111111011111110111111111111111", "F0001332211001122222211220000010188223322111111111111111111111101111111111111110111", "F1101332211001122222211220001000188223322111111111111111111111111011111111111111111", "M0000332211001122222211220100000188223322111111111-11111111011111111111111111011111", "M0111332211001122222211220100000188223322111111111-11011111111111111111110111111111", "M0000332211011122222211220000000188223322111111111-11111111110111111111111111111111", "M0011332211011122222211220000000188223322111111111-11111111111111111111111111111111"], r: 3, f: 4, fs: 4 },
    { g: "0111332211001122222211220111111188223322111111111111111111111111111111111111111111", p: ["F0000332211111122222211221111111188123322111111111111111111111111111111111111111111", "F0000032211111122222211221111111188223322111111111101111111111111111111111111111111", "F0000332211111122222211121111111188223322111111111111111101111111111111011111111111", "F1100332211011122222211221111111188223322111111111111110111111111111111111111011111", "M0000332211111122222211020111111188223322111111111-11111111111111111111111111111111", "M0001032211111122222211221111111188223322111111111-11110111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11110111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0000332211111122222211221111111188123322111111111111111111111111111111111111111111", "F0000032211111122222211221111111188223322111111111101111111011111111111111111111111", "F0000332211111122222211121111111188223322111111111111111101111111111111011111111111", "F1100332211011122222211221111111188223322111111111111110111111111111111111111011111", "M0000332211111122222211020111111188223322111111111-11111101111111111111111111111111", "M0001032211111122222211221111111188223322111111111-01110111111111111111111111111111", "M1111332211011122222211221111111188223322111111111-11110111111111111111111111111101", "M0101332211111122222211221111111188223322111111111-11110111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1111132211011122222211220111110188223322111111111-11111111111111111111111111111111", p: ["F0001332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0011332211111122222211221111111188223322111111111111111101111111111111111101111111", "F0100332211111122222211220111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211121111110188223322111111111111111111111111111111111111111111", "M0001132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1101132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], s: ["F0001332211011122222211221111111188223322111111111111111111111111011111111111111111", "F0011332211111122222211221111111188223322111111111111111101110111111111111101111111", "F0100332211111122222211220111111188223322111111111111111111011111111111111111111111", "F0001332211111122222211121111110188223322111111111111111111111111111111111111111111", "M0001132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0100332211111122222211221111111188223322111111111-11111111111111111111110111111111", "M1101132211111122222211221111111188223322111111111-11111111111111111111111111111111", "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "0000332211111122222211221111011188223322111111111-11111111111111111111111111111111", p: ["F0011330011111122222211020011000188223322111111111111111111111111111111111111111111", "F0001330011111122222211020011000188223322111111111111110111111111111111111111111111", "F0101330011111122222211000111000188223322111111111111111111111111111111111111111111", "F0000330011111122222211000111000188223322111111111111011111111111111111111111111111", "M1111330011111122222211000011010188223322111111111-11111111111111111111110111111111", "M0101330211111122222211000011000188223322111111111-11111111111111111111111111111111", "M1100330211111122222211000011000188223322111111111-11110111111111111111111111111111", "M0101330011111122222211000011010188223322111111111-11111111110111111111011111111111"], s: ["F0011330011111122222211020011000188223322111111111111111101111111111111111111111111", "F0001330011111122222211020011000188223322111111111111110111110111111111011111111111", "F0101330011111122222211000111000188223322111111111111111111111111111111111111111111", "F0000330011111122222211000111000188223322111111111101011111111111011111111111111111", "M1111330011111122222211000011010188223322111111111-11111111111101111111110111111111", "M0101330211111122222211000011000188223322111111111-11111111111111111111111111111111", "M1100330211111122222211000011000188223322111111111-11110111111101111111111111111101", "M0101330011111122222211000011010188223322111111111-11111111110111111111011111111111"], r: 3, f: 4, fs: 4 },
    { g: "1111001211111122222211221111011188223322110111111-11111111111111111111111111111111", p: ["F0001032211111122222211221111111188223322111111111111111111111111111111111111111111", "F0111332211111122222211221111111188223322111111111111111111111111111111111101111111", "F0001332211111122222211221111011108223322111111111111111111111111111111111111111111", "F1101031211111122222211221111111188223322111111111111111111111111111111111111111111", "M0111331211111122222211221111111188223322111111111-11110111111111111111111111111111", "M0100332211111122222211221111111188223322110111111-11111111110111111111111111111111", "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0011332211111122222211220111111188223322111111111-11111111111111111111111111111111"], s: ["F0001032211111122222211221111111188223322111111111111111111111111111101111111111111", "F0111332211111122222211221111111188223322111111111111111111111111110111111101111111", "F0001332211111122222211221111011108223322111111111111111111111111111111111111110111", "F1101031211111122222211221111111188223322111111111101111101111111111111111111111111", "M0111331211111122222211221111111188223322111111111-11110111011111111111111111011111", "M0100332211111122222211221111111188223322110111111-11111111110111111111110111111111", "M0011332211111122222211221111111188223322111111111-11111111111111110111111111111111", "M0011332211111122222211220111111188223322111111111-11111111111111111111111111111111"], r: 3, f: 3, fs: 3 },
    { g: "1101332211011122220211021111111188223322110011111-11111111111111111111111111111111", p: ["F1100332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211001111111108223322110111111111111111111111111111111111011111", "F0101332211111122222211221111111188223322111111111111111111111101111111111111111111", "F0100332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0000332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111101111111111111"], s: ["F1100332211011122222211221111111188223322111111111111111111111111111111111111111111", "F0001332211111122222211001111111108223322110111111111111101011111111111111111010111", "F0101332211111122222211221111111188223322111111111111111111111101111111110111111111", "F0100332211111122222211221111110188223322111111111111111111111111111111111111111111", "M0000332211111122220211221111111188223322111111111-11111111111111111111111111111111", "M0101332211111122222211221111111188223322111111111-11111111111111111111011111111111", "M0000332211111122222211221111111188223322111111111-11111101111111111111111111111111", "M0101332211111122222211221111111188223322110111111-11111111111111111101111111111111"], r: 3, f: 3, fs: 3 }
  ]
};

// src/shared/founders.json
var founders_default = [
  { name: "Admire Groove", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Admire Vega", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Agnes Digital", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Agnes Tachyon", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Air Groove", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Air Messiah", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Air Shakur", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Almond Eye", horse: "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Angus", horse: "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Aston Machan", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Bamboo Memory", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Bandit's Pinto", horse: "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111" },
  { name: "Barlink Macho Man", horse: "M1100132211111122222211221111111188123322111111111-11111111111111111111111111111111" },
  { name: "Believe", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Bet Yer Blue Boons", horse: "F1101332211111122222211220111111188223322111111111111111111111111111111111111111111" },
  { name: "Biko Pegasus", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Biwa Hayahide", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Black Allan", horse: "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Black Beauty", horse: "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Black Gold", horse: "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Black Jack", horse: "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Blast Onepiece", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Blue Valentine", horse: "M0011332211111122222211220111111188223322111111111-11111111111111111111111111111111" },
  { name: "Bonecrusher", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Bubble Gum Fellow", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Bucephalus", horse: "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Buena Vista", horse: "F0000332211111122112211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Burmese", horse: "F0011332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Buttermilk", horse: "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Byerley Turk", horse: "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Calstone Light O", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Casino Drive", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Cass Ole", horse: "M0011332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Cesario", horse: "F0011332211111122122211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Champagne Lady Diane", horse: "F0011332211011122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Cheval Grand", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Chingadero", horse: "M0011002211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Chrono Genesis", horse: "F0000332211111122222211021111111188223322111111111111111111111111111111111111111111" },
  { name: "Cigale", horse: "F0000332211111122222211221111111108223322111111111111111111111111111111111111111111" },
  { name: "Cloud", horse: "M1101032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Colonels Smoking Gun", horse: "M1100332211111122222211221111111188123322111111111-11111111111111111111111111111111" },
  { name: "Comanche", horse: "M0000330211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Copano Rickey", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Copenhagen", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Curren Bouquetd'or", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Curren Chan", horse: "F0000332211111122222211021111111188223322111111111111111111111111111111111111111111" },
  { name: "Daiichi Ruby", horse: "F0000332211111122112211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Daitaku Helios", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Daiwa Scarlet", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Dan", horse: "M1101332201111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Dantsu Flame", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Daring Heart", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Daring Tact", horse: "F0000332211111122012211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Darley Arabian", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Dawnglo", horse: "F1100032211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Dream Journey", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Duramente", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Durandal", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Eclipse", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Efforia", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Eishin Flash", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "El Condor Pasa", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Electrum", horse: "M1101002211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Epiphaneia", horse: "M0001332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Espoir City", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Fenomeno", horse: "M0000332211111122012211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Figure", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Fine Motion", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Flicka", horse: "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Fl\xE6behoppen", horse: "F1100332211111100222211221111111188223322110111011111111111111111111111111111111111" },
  { name: "Folie", horse: "M1100332211111100222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Forever Young", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Foxton Smokey Dawn", horse: "F0011332201111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Fuji Kiseki", horse: "M0000332211111122002211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Furioso", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Fusaichi Pandora", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Gentildonna", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Genuine", horse: "M0000332211111122002211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Ginger", horse: "F1101332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Godolphin Arabian", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Gold City", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Gold Ship", horse: "M0000332211111122122211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Golden Lady", horse: "F1100332211011122222211221111111168223322111111111111111111111111111111111111111111" },
  { name: "Goldsmith Maid", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Gran Alegria", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Grass Wonder", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Haager", horse: "F0001032211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Haiseiko", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Haleb", horse: "M0000332211111122002211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Hambletonian 10", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Haru Urara", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Hishi Akebono", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Hishi Amazon", horse: "F0000332211111122112211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Hishi Miracle", horse: "M0100332211111122122211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Hokko Tarumae", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Hollywood Dun It", horse: "M0000330211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Ikuno Dictus", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Impressive", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111110111" },
  { name: "Inari One", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Ines Fujin", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Joey", horse: "M0101332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Jungle Pocket", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "K.S. Miracle", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Katsuragi Ace", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Kawakami Princess", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Khan", horse: "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Kincsem", horse: "F1100332211111122002211221111111188223322111111111111111111111111111111111111111111" },
  { name: "King Halo", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "King P-234", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "King Plaudit", horse: "M1100332211111122222211221111111188223322110111011-11111111111111111111111111111111" },
  { name: "Kiseki", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Kitasan Black", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Lady Suffolk", horse: "F0000332211111122222211021111111188223322111111111111111111111111111111111111111111" },
  { name: "Lady in Lace", horse: "F0000332211111122222211221111111188123322111111111111111111111111111111111111111111" },
  { name: "Lady's Secret", horse: "F0100332211111122222211021111111188223322111111111111111111111111111111111111111111" },
  { name: "Little Sorrel", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Logotype", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Loves Only You", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Lucky Lilac", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Luellen", horse: "F0111032211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Magic's Golden Flash", horse: "M0101332211011122222211221111011168223322111111111-11111111111111111111111111111111" },
  { name: "Man o' War", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Manhattan Cafe", horse: "M0000332211111122012211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "March Tosho", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Marche Lorraine", horse: "F0100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Marengo", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Maruzensky", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Marvelous Sunday", horse: "M1100332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Matikanefukukitaru", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Matikanetannhauser", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Maximus", horse: "M0101332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mayano Top Gun", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Meisho Doto", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mejiro Ardan", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mejiro Bright", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mejiro Dober", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Mejiro McQueen", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mejiro Palmer", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mejiro Ramonu", horse: "F0000332211111122002211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Mejiro Ryan", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Melekush", horse: "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Merrylegs", horse: "M0101332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Meste\xF1o", horse: "M0000330211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mihono Bourbon", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mister Ed", horse: "M1100032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Misty", horse: "F1101032211111122222211221111011188223322111111111111111111111111111111111111111111" },
  { name: "Montjeu", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Moon Madness", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Mr. C.B.", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "My Big Boy", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Nakayama Festa", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Narita Brian", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Narita Taishin", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Narita Top Road", horse: "M1100332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Native Dancer", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Neo Universe", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Nice Nature", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Nippo Teio", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Nishino Flower", horse: "F0000332211111122112211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Nj\xE5l", horse: "M0000330011111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "No Reason", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "North Flight", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Oguri Cap", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Old Granny", horse: "F1100332211011122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Orfevre", horse: "M1100332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Painted Joe", horse: "M0011332211111122222211221111011188223322111111111-11111111111111111111111111111111" },
  { name: "Pay the Butler", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Pendleton Buck Missy", horse: "F0011030211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Peptoboonsmal", horse: "M1101332211111122222211220111111188223322111111111-11111111111111111111111111111111" },
  { name: "Phalaenopsis", horse: "F0000332211111122112211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Phantom", horse: "F0111032211111122222211221111011188223322111111111111111111111111111111111111111111" },
  { name: "Phar Lap", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Pied Piper", horse: "M1100332211111122222211221111011188223322111111111-11111111111111111111111111111111" },
  { name: "Poco Bueno", horse: "M0000332211111122012211221111111188223322111111111-11111111111111111111110111111111" },
  { name: "R Khasper", horse: "M0000332211111122222211221111111108223322111111111-11111111111111111111111111111111" },
  { name: "Red Desire", horse: "F0000332211111122122211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Red Eagle's Peacock", horse: "M0000332211111122112211221111111188223322110111011-11111111111111111111111111111111" },
  { name: "Regret", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Rhein Kraft", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Rice Shower", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Roan Allen", horse: "M1101332211111122222211221111111168223322111111111-11111111111111111111111111111111" },
  { name: "Rose Kingdom", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Royal Blue Boon", horse: "F0111332211111122222211220111111188223322111111111111111111111111111111111111111111" },
  { name: "Royce and Royce", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Ruffian", horse: "F0000332211111122012211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Rugger Black", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Rulership", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Saint Lite", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sakura Bakushin O", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sakura Chitose O", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sakura Chiyono O", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sakura Laurel", horse: "M1100332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Samson Big", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Satono Crown", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Satono Diamond", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Seabiscuit", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Secretariat", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Seeking the Pearl", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Seiun Sky", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sergeant Reckless", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Shadowfax", horse: "M0101332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Shinko Windy", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Shirayukihime", horse: "F0000332211111122222211221111111108223322111111111111111111111111111111111111111111" },
  { name: "Silence Suzuka", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sirius Symboli", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Skowronek", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Smart Falcon", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Smoky", horse: "M0111330211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Soccer Boy", horse: "M1100332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sodashi", horse: "F0000332211111122222211221111111108223322111111111111111111111111111111111111111111" },
  { name: "Sounds of Earth", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Special Week", horse: "M0001332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Speed Symboli", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Spirit", horse: "M0101032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Stay Gold", horse: "M0100332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Still in Love", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Stormwashed", horse: "M0011330211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Stormy", horse: "F1100332211111122222211221111011188223322111111111111111111111111111111111111111111" },
  { name: "Sultan", horse: "M0000332211111122222211221111111108223322111111111-11111111111111111111111111111111" },
  { name: "Sundance", horse: "M1100332211111122222211221111111188223322110101111-11111111111111111111111111111111" },
  { name: "Super Creek", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Sweep Tosho", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Symboli Kris S", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Symboli Rudolf", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "T.M. Opera O", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Taiki Shuttle", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tamamo Cross", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tanino Gimlet", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tap Dance City", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "The Black", horse: "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "The Pie", horse: "M0111332211111122222211221111011188223322111111111-11111111111111111111111111111111" },
  { name: "The Tetrarch", horse: "M1100332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Titleholder", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tokai Teio", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tony Bin", horse: "M0000332211111122122211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Topthorn", horse: "M0111332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tosen Jordan", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Transcend", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Traveller", horse: "M0000332211111122222211021111111188223322111111111-11111111111111111111111111111111" },
  { name: "Trigger", horse: "M1100032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Tsurumaru Tsuyoshi", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Twin Bee", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Twin Turbo", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Unconventional", horse: "M0000332201111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Universal Platinum", horse: "M0000002211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Verxina", horse: "F0011332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Victoire Pisa", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Vivlos", horse: "F0011332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Vodka", horse: "F0000332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "War Paint", horse: "M1101332211111122222211221111110188223322111111111-11111111111111111111111111111111" },
  { name: "White Beauty", horse: "F1100332211111122222211221111111108223322111111111111111111111111111111111111111111" },
  { name: "Win Marilyn", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Win Variation", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Winning Ticket", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Wonder Acute", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Yaeno Muteki", horse: "M1100332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Yamanin Zephyr", horse: "M0000332211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Yanardag", horse: "M0000032211111122222211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Yellow Mount", horse: "M1100330211111122222211221111110188223322111111111-11111111111111111111111111111111" },
  { name: "Yukino Bijin", horse: "F1100332211111122222211221111111188223322111111111111111111111111111111111111111111" },
  { name: "Zenno Rob Roy", horse: "M0000332211111122112211221111111188223322111111111-11111111111111111111111111111111" },
  { name: "Zenyatta", horse: "F0000332211111122112211221111111188223322111111111111111111111111111111111111111111" }
];

// src/shared/puzzle.js
var BANK_ID = (() => {
  let h = 2166136261;
  for (const c of JSON.stringify(bank_default)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36);
})();
var LEVELS = { easy: ["Easy", 2], medium: ["Medium", 3] };
var MODS = [
  // id, name, times, what it does
  ["r", "Random codes", 3, "you pick only a foal's coat and sex, and its exact code falls by chance."],
  ["h", "Hidden genetics", 2, "the starting herd's and the goal's codes are hidden. With random codes on too, every code is hidden."],
  ["d", "More disease", 2, "the starting herd carries far more lethal genes, and the goal foal must be healthy. Only with random codes."],
  ["a", "Adult greys", 1.5, "grey horses are drawn fully grey, so the colour under the grey can't be seen. Only with hidden genetics."],
  ["w", "No dominant white", 0.7, "no starting horse carries dominant white, so no foal can have it either. Only with hidden genetics."]
];
var NEEDS = { a: "h", d: "r", w: "h" };
var real = (mods) => [...mods].filter((k) => !NEEDS[k] || mods.includes(NEEDS[k])).join("");
var NAMES = "Juniper,Bramble,Clover,Thistle,Marigold,Fennel,Sorrel,Willow,Aspen,Hazel,Rowan,Sage,Linden,Yarrow,Tansy,Heather,Laurel,Poppy,Cedar,Maple,Alder,Bracken,Cricket,Sparrow,Wren,Lark,Finch,Magpie,Plover,Heron,Kestrel,Merlin,Osprey,Swift,Dapper,Biscuit,Pepper,Nutmeg,Cinnamon,Ginger,Saffron,Paprika,Treacle,Toffee,Pretzel,Waffle,Pumpkin,Acorn,Hickory,Walnut,Pecan,Almond,Quince,Damson,Cherry,Apricot,Fig,Olive,Barley,Oats,Rye,Millet,Harvest,Autumn,Winter,Solstice,Equinox,Comet,Orbit,Nova,Eclipse,Meteor,Lantern,Ember,Cinder,Flint,Slate,Granite,Pebble,Cobble,Quartz,Agate,Jasper,Garnet,Opal,Topaz,Pearl,Coral,Tide,Ripple,Brook,River,Delta,Harbor,Anchor,Compass,Voyage,Drift,Mist,Drizzle,Thunder,Zephyr,Gale,Breeze,Storm,Rainy,Puddle,Meadow,Prairie,Canyon,Mesa,Summit,Ridge,Valley,Fable,Riddle,Rhyme,Sonnet,Ballad,Waltz,Tango,Polka,Fiddle,Banjo,Cello,Piccolo,Tempo,Domino,Checkers,Puzzle,Rook,Bishop,Knight,Jubilee,Carnival,Ribbon,Velvet,Tweed,Denim,Calico,Gingham,Paisley,Button,Thimble,Bobbin".split(",");
var LV = { easy: 0, medium: 1, hard: 2 };
var pl = (n, w) => n + " " + w + (n === 1 ? "" : "s");
var cap = (s) => s[0].toUpperCase() + s.slice(1);
var OLD = [["extension", "e"], ["agouti", "a"], ["matp", "Cr"], ["silver", "Z"], ["dun", "D"], ["tobiano", "To"], ["ednrb", "O"], ["grey", "G3"], ["kit", "W4"], ["gbe1", "gbed"], ["prkdc", "scid"], ["myo5a", "lfs"], ["plod1", "ffs"]];
function oldCode(s, male) {
  const loci = s.length === 11 ? OLD.slice(0, 7).concat(OLD.slice(9)) : OLD, g = plainHorse(male);
  loci.forEach(([id, v], k) => {
    const l = ID[id], L = LOCI[l], n = +s[k], w = L.p, x = L.al.indexOf(v);
    g[l] = n === 0 ? [w, w] : n === 1 ? [Math.min(w, x), Math.max(w, x)] : [x, x];
  });
  return g;
}
var dec = (s, sex) => {
  if (/^[FM]/.test(s)) {
    sex = s[0];
    s = s.slice(1);
  }
  sex ??= "F";
  return { sex, g: /^[012]+$/.test(s) && (s.length === 11 || s.length === 13) ? oldCode(s, sex === "M") : decode(s) };
};
var codeOf = (h) => h.sex + encode(h.g);
var dailyIndex = (level, day) => Math.floor(mulberry((day * 3 + LV[level]) * 2654435761 | 0)() * bank_default[level].length);
var times = (mods) => MODS.reduce((t, m) => real(mods).includes(m[0]) ? t * m[2] : t, 1);
var modLetters = (mods) => MODS.filter((m) => real(mods).includes(m[0])).map((m) => m[0]).join("");
var KW = LOCI.findIndex((L) => L.al.some((a) => /^W\d/.test(a)));
var isW = (a) => a >= 0 && /^W\d/.test(LOCI[KW].al[a]);
var hasW = (b) => [b.g, ...b.p, ...b.s].some((c) => dec(c).g[KW].some(isW));
function puzzle(level, index, mods) {
  mods = real(mods);
  let j = index;
  if (mods.includes("w")) {
    const L = bank_default[level];
    for (let k = 0; k < L.length && hasW(L[j]); k++) j = (j + 1) % L.length;
  }
  const b = bank_default[level][j], sick = mods.includes("d"), pool = (sick ? b.s : b.p).map((s) => dec(s)), goal = dec(b.g).g;
  return {
    level,
    index,
    mods,
    healthy: sick,
    random: mods.includes("r"),
    hidden: mods.includes("h"),
    adult: mods.includes("a"),
    goal,
    pool,
    active: LOCI.map((_, l) => l).filter((l) => LOCI[l].always || pool.some((h) => !isPlain(l, h.g[l])) || !isPlain(l, goal[l])),
    par: b.r,
    parFoals: sick ? b.fs : b.f
  };
}
var nameCache = /* @__PURE__ */ new Map();
function names2(level, index, people = []) {
  const k = level + index + "|" + people.join("|");
  if (nameCache.has(k)) return nameCache.get(k);
  const r = mulberry(index * 97 + LV[level] + 1), mix2 = (a2) => {
    for (let i = a2.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a2[i], a2[j]] = [a2[j], a2[i]];
    }
    return a2;
  };
  const taken = new Set(people.map((n) => n.toLowerCase())), a = [...mix2(people.slice()), ...mix2(NAMES.filter((n) => !taken.has(n.toLowerCase())))];
  if (nameCache.size > 500) nameCache.clear();
  nameCache.set(k, a);
  return a;
}
var cleanNames = (list) => {
  const seen = /* @__PURE__ */ new Set(), out = [];
  for (const x of list) {
    const n = String(x ?? "").normalize("NFC").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24).trim(), k = n.toLowerCase();
    if (n && !seen.has(k)) {
      seen.add(k);
      out.push(n);
    }
  }
  return out.sort();
};
var BYCODE = /* @__PURE__ */ new Map();
for (const f of founders_default) {
  if (!BYCODE.has(f.horse)) BYCODE.set(f.horse, []);
  BYCODE.get(f.horse).push(f.name);
}
var founderCache = /* @__PURE__ */ new Map();
function founderNames(level, index, pool) {
  const codes = pool.map(codeOf), k = level + index + ":" + codes.join(",");
  if (founderCache.has(k)) return founderCache.get(k);
  const r = mulberry(index * 131 + LV[level] + 7), used = /* @__PURE__ */ new Set();
  const out = codes.map((c) => {
    const free = (BYCODE.get(c) || []).filter((n2) => !used.has(n2));
    if (!free.length) return null;
    const n = free[Math.floor(r() * free.length)];
    used.add(n);
    return n;
  });
  founderCache.set(k, out);
  return out;
}
var startCache = /* @__PURE__ */ new Map();
function startNames(level, index, pool, people = []) {
  const k = level + index + "|" + pool.map((h) => h.sex + h.g.join("")).join(",") + "|" + people.join("|");
  if (startCache.has(k)) return startCache.get(k);
  const f = founderNames(level, index, pool), who = names2(level, index, people).slice(0, people.length), taken = new Set(people.map((x) => x.toLowerCase()));
  const made = names2(level, index, []).filter((x) => !taken.has(x.toLowerCase())), cap2 = people.length ? Math.min(people.length, Math.max(1, Math.floor(pool.length / 4))) : 0;
  const r = mulberry(index * 389 + LV[level] + 11), open = pool.map((_, i) => i).filter((i) => !f[i]);
  for (let i = open.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [open[i], open[j]] = [open[j], open[i]];
  }
  const mine = new Set(open.slice(0, cap2));
  let m = 0, n = 0;
  const out = pool.map((_, i) => f[i] || (mine.has(i) ? who[m++] : made[n++]));
  if (cap2 && !mine.size) out[out.length - 1] = who[0];
  if (startCache.size > 500) startCache.clear();
  startCache.set(k, out);
  return out;
}
var nameOf = (level, index, i, pool, people) => {
  if (pool && i < pool.length) return startNames(level, index, pool, people)[i];
  const a = names2(level, index, people);
  return a[i % a.length] + (i >= a.length ? " " + (1 + Math.floor(i / a.length)) : "");
};
var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
var syl = (w) => {
  const m = /^(.[^aeiouy]*[aeiouy]+[^aeiouy]?)(.*)$/i.exec(w);
  return m && m[2].length >= 2 ? [m[1], m[2]] : [w, ""];
};
function foalName(dam, sire, used) {
  const D = dam.split(" "), S = sire.split(" "), dF = D[0], dL = D[D.length - 1], sF = S[0], sL = S[S.length - 1], c = [];
  const blend = (h, t) => syl(h)[0] + (syl(t)[1] || t.toLowerCase());
  if (D.length > 1 && S.length > 1) c.push(dF + " " + sL, sF + " " + dL, dL + " " + sF, sL + " " + dF);
  const C3 = /[^aeiouy\s'-]{3}/i, fix = (n) => {
    while (C3.test(n)) n = n.replace(C3, (m) => m[0] + m[2]);
    return n;
  };
  const b = [blend(dF, sL), blend(sF, dL), blend(dL, sF), blend(sL, dF), syl(dF)[0] + sL.toLowerCase(), syl(sF)[0] + dL.toLowerCase()];
  c.push(...b.filter((n) => !C3.test(n)), ...b.filter((n) => C3.test(n)).map(fix));
  for (const n of c) if (!used.has(n) && n !== dam && n !== sire) return n;
  for (let k = 2; ; k++) {
    const n = c[0] + " " + (ROMAN[k] || k);
    if (!used.has(n)) return n;
  }
}
function outbred(herd, id) {
  const seen = /* @__PURE__ */ new Set(), walk = (i) => {
    if (seen.has(i)) return false;
    seen.add(i);
    const h = herd[i];
    return h.dam == null || walk(h.dam) && walk(h.sire);
  };
  return walk(id);
}
function inbredFoals(herd, goal) {
  const used = /* @__PURE__ */ new Set([goal]);
  for (const h of herd) if (h.dam != null) {
    used.add(h.dam);
    used.add(h.sire);
  }
  const up = /* @__PURE__ */ new Map(), anc = (i) => {
    if (up.has(i)) return up.get(i);
    const h = herd[i], s = /* @__PURE__ */ new Set();
    if (h.dam != null) for (const p of [h.dam, h.sire]) {
      s.add(p);
      for (const a of anc(p)) s.add(a);
    }
    up.set(i, s);
    return s;
  };
  let n = 0;
  for (const h of herd) if (h.dam != null && used.has(h.id)) {
    const x = anc(h.dam), y = anc(h.sire);
    if (x.has(h.sire) || y.has(h.dam) || [...x].some((a) => y.has(a))) n++;
  }
  return n;
}
function points(P, gen, inbred, ob = false) {
  const eg = Math.max(0, gen - P.par), bonus = ob ? 50 * P.par : 0, base = Math.max(10, P.par * 100 - 50 * eg - 25 * inbred) + bonus;
  return { base, eg, inbred, bonus, total: Math.round(base * times(P.mods)) };
}
var MAX_FOALS = 5e3;
function replay({ level, index, mods, foals }, people = []) {
  const no = (m) => {
    throw Object.assign(new Error(m), { bad: true });
  };
  if (!Object.hasOwn(LEVELS, level) || !Number.isInteger(index) || !bank_default[level][index]) no("no such puzzle");
  if (typeof mods !== "string" || modLetters(mods) !== mods) no("unknown modifiers");
  if (!Array.isArray(foals) || !foals.length || foals.length > MAX_FOALS) no("no foals");
  const P = puzzle(level, index, mods), goal = coatName(P.goal);
  const herd = P.pool.map((h, i) => ({ id: i, name: nameOf(level, index, i, P.pool, people), g: h.g, sex: h.sex, gen: 0, dam: null, sire: null }));
  foals.forEach((f, n) => {
    if (!Array.isArray(f) || f.length !== 4) no("foal " + n);
    const [dam, sire, sex, code] = f, a = Number.isInteger(dam) && herd[dam], b = Number.isInteger(sire) && herd[sire];
    if (!a || !b || a.sex !== "F" || b.sex !== "M" || sex !== "F" && sex !== "M" || typeof code !== "string") no("foal " + n);
    let g;
    try {
      g = decode(code);
    } catch {
      no("foal " + n);
    }
    if (!canCome(a.g, b.g, g, sex)) no("foal " + n + " cannot come from its parents");
    if (lostTo(g)) no("foal " + n + " would have been lost");
    const won = matches(g, goal, P.healthy);
    if (won !== (n === foals.length - 1)) no(won ? "the goal came earlier" : "the goal was not reached");
    herd.push({ id: herd.length, name: foalName(a.name, b.name, new Set(herd.map((h) => h.name))), g, sex, gen: 1 + Math.max(a.gen, b.gen), dam, sire });
  });
  const w = herd[herd.length - 1];
  return { P, herd, winner: w, goal, foals: foals.length, points: points(P, w.gen, inbredFoals(herd, w.id), outbred(herd, w.id)) };
}

// src/server/discord.js
import { createPublicKey, verify } from "node:crypto";
var API = "https://discord.com/api/v10";
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
function keyFrom(hex) {
  if (!/^[0-9a-f]{64}$/i.test(hex || "")) return null;
  return createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(hex, "hex")]), format: "der", type: "spki" });
}
function signed(key2, headers, body) {
  const sig = headers["x-signature-ed25519"], ts = headers["x-signature-timestamp"];
  if (!key2 || !/^[0-9a-f]{128}$/i.test(sig || "") || !ts) return false;
  return verify(null, Buffer.concat([Buffer.from(ts), body]), key2, Buffer.from(sig, "hex"));
}
var DiscordError = class extends Error {
  constructor(what, status, code) {
    super(`${what}: Discord answered ${status}${code ? " (code " + code + ")" : ""}`);
    this.name = "DiscordError";
    this.status = status;
    this.code = code;
  }
};
function discord({ appId, clientSecret, botToken, fetch: fetch2 = globalThis.fetch }) {
  async function call(what, path5, { method = "GET", auth = "Bot " + botToken, body, headers = {} } = {}, tries = 2) {
    const r = await fetch2(API + path5, { method, headers: { ...auth ? { Authorization: auth } : {}, "User-Agent": "DiscordBot (steedle, 0.2.0)", ...headers }, body, signal: AbortSignal.timeout(15e3) });
    const data = await r.json().catch(() => ({}));
    if (r.status === 429 && tries > 0) {
      await wait(Math.min(10, Number(data.retry_after) || 1) * 1e3);
      return call(what, path5, { method, auth, body, headers }, tries - 1);
    }
    if (!r.ok) throw new DiscordError(what, r.status, data.code);
    return data;
  }
  const json = (o) => ({ body: JSON.stringify(o), headers: { "Content-Type": "application/json" } });
  return {
    // The code the player's own Discord gave the page, traded for who they are.
    async whoIs(code) {
      const t = await call("sign-in", "/oauth2/token", { method: "POST", auth: null, body: new URLSearchParams({ client_id: appId, client_secret: clientSecret, grant_type: "authorization_code", code }) });
      const u = await call("user lookup", "/users/@me", { auth: "Bearer " + t.access_token });
      return { id: u.id, name: u.global_name || u.username };
    },
    // Where a game is open and who is in it, straight from Discord, so a page can't claim another channel.
    async instance(id) {
      if (!/^[\w-]{1,120}$/.test(id || "")) return null;
      try {
        const i = await call("game lookup", `/applications/${appId}/activity-instances/${encodeURIComponent(id)}`);
        return { users: i.users || [], channel: i.location?.channel_id || null, guild: i.location?.guild_id || null };
      } catch (e) {
        if (e.status === 404) return null;
        throw e;
      }
    },
    // The display names of a server's members, for naming starting horses. Discord lists them only when the
    // bot's Server Members Intent is on (Developer Portal > Bot); without it this fails and the made-up names stay.
    async memberNames(guild) {
      if (!/^\d{1,25}$/.test(guild || "")) return [];
      const out = [];
      let after = "0";
      for (let n = 0; n < 10; n++) {
        const a = await call("member list", `/guilds/${guild}/members?limit=1000&after=${after}`);
        for (const m of a) if (m.user && !m.user.bot) out.push({ id: m.user.id, name: m.nick || m.user.global_name || m.user.username });
        if (a.length < 1e3) break;
        after = a[a.length - 1].user.id;
      }
      return out;
    },
    // Making a command under a name that exists updates it, so this is safe on every start.
    // Takes down this app's commands with any of these names (a renamed command would otherwise stay listed).
    async dropCommands(names3) {
      const all = await call("listing the commands", `/applications/${appId}/commands`);
      for (const c of all) if (names3.includes(c.name)) await call("removing an old command", `/applications/${appId}/commands/${c.id}`, { method: "DELETE" });
    },
    addCommand: (c) => call("adding the command", `/applications/${appId}/commands`, { method: "POST", ...json(c) }),
    postPicture(channel, message, png, filename, description) {
      const f = new FormData();
      f.set("payload_json", JSON.stringify({ ...message, allowed_mentions: { parse: [] }, attachments: [{ id: 0, filename, description }] }));
      f.set("files[0]", new Blob([png], { type: "image/png" }), filename);
      return call("posting the family tree", `/channels/${channel}/messages`, { method: "POST", body: f });
    }
  };
}

// node_modules/.pnpm/@resvg+resvg-wasm@2.6.2/node_modules/@resvg/resvg-wasm/index.mjs
var wasm;
var heap = new Array(128).fill(void 0);
heap.push(void 0, null, true, false);
var heap_next = heap.length;
function addHeapObject(obj) {
  if (heap_next === heap.length)
    heap.push(heap.length + 1);
  const idx = heap_next;
  heap_next = heap[idx];
  heap[idx] = obj;
  return idx;
}
function getObject(idx) {
  return heap[idx];
}
function dropObject(idx) {
  if (idx < 132)
    return;
  heap[idx] = heap_next;
  heap_next = idx;
}
function takeObject(idx) {
  const ret = getObject(idx);
  dropObject(idx);
  return ret;
}
var WASM_VECTOR_LEN = 0;
var cachedUint8Memory0 = null;
function getUint8Memory0() {
  if (cachedUint8Memory0 === null || cachedUint8Memory0.byteLength === 0) {
    cachedUint8Memory0 = new Uint8Array(wasm.memory.buffer);
  }
  return cachedUint8Memory0;
}
var cachedTextEncoder = typeof TextEncoder !== "undefined" ? new TextEncoder("utf-8") : { encode: () => {
  throw Error("TextEncoder not available");
} };
var encodeString = typeof cachedTextEncoder.encodeInto === "function" ? function(arg, view) {
  return cachedTextEncoder.encodeInto(arg, view);
} : function(arg, view) {
  const buf = cachedTextEncoder.encode(arg);
  view.set(buf);
  return {
    read: arg.length,
    written: buf.length
  };
};
function passStringToWasm0(arg, malloc, realloc) {
  if (realloc === void 0) {
    const buf = cachedTextEncoder.encode(arg);
    const ptr2 = malloc(buf.length, 1) >>> 0;
    getUint8Memory0().subarray(ptr2, ptr2 + buf.length).set(buf);
    WASM_VECTOR_LEN = buf.length;
    return ptr2;
  }
  let len = arg.length;
  let ptr = malloc(len, 1) >>> 0;
  const mem = getUint8Memory0();
  let offset = 0;
  for (; offset < len; offset++) {
    const code = arg.charCodeAt(offset);
    if (code > 127)
      break;
    mem[ptr + offset] = code;
  }
  if (offset !== len) {
    if (offset !== 0) {
      arg = arg.slice(offset);
    }
    ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
    const view = getUint8Memory0().subarray(ptr + offset, ptr + len);
    const ret = encodeString(arg, view);
    offset += ret.written;
    ptr = realloc(ptr, len, offset, 1) >>> 0;
  }
  WASM_VECTOR_LEN = offset;
  return ptr;
}
function isLikeNone(x) {
  return x === void 0 || x === null;
}
var cachedInt32Memory0 = null;
function getInt32Memory0() {
  if (cachedInt32Memory0 === null || cachedInt32Memory0.byteLength === 0) {
    cachedInt32Memory0 = new Int32Array(wasm.memory.buffer);
  }
  return cachedInt32Memory0;
}
var cachedTextDecoder = typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8", { ignoreBOM: true, fatal: true }) : { decode: () => {
  throw Error("TextDecoder not available");
} };
if (typeof TextDecoder !== "undefined") {
  cachedTextDecoder.decode();
}
function getStringFromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return cachedTextDecoder.decode(getUint8Memory0().subarray(ptr, ptr + len));
}
function _assertClass(instance, klass) {
  if (!(instance instanceof klass)) {
    throw new Error(`expected instance of ${klass.name}`);
  }
  return instance.ptr;
}
function handleError(f, args) {
  try {
    return f.apply(this, args);
  } catch (e) {
    wasm.__wbindgen_exn_store(addHeapObject(e));
  }
}
var BBoxFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_bbox_free(ptr >>> 0));
var BBox = class _BBox {
  static __wrap(ptr) {
    ptr = ptr >>> 0;
    const obj = Object.create(_BBox.prototype);
    obj.__wbg_ptr = ptr;
    BBoxFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    BBoxFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_bbox_free(ptr);
  }
  /**
  * @returns {number}
  */
  get x() {
    const ret = wasm.__wbg_get_bbox_x(this.__wbg_ptr);
    return ret;
  }
  /**
  * @param {number} arg0
  */
  set x(arg0) {
    wasm.__wbg_set_bbox_x(this.__wbg_ptr, arg0);
  }
  /**
  * @returns {number}
  */
  get y() {
    const ret = wasm.__wbg_get_bbox_y(this.__wbg_ptr);
    return ret;
  }
  /**
  * @param {number} arg0
  */
  set y(arg0) {
    wasm.__wbg_set_bbox_y(this.__wbg_ptr, arg0);
  }
  /**
  * @returns {number}
  */
  get width() {
    const ret = wasm.__wbg_get_bbox_width(this.__wbg_ptr);
    return ret;
  }
  /**
  * @param {number} arg0
  */
  set width(arg0) {
    wasm.__wbg_set_bbox_width(this.__wbg_ptr, arg0);
  }
  /**
  * @returns {number}
  */
  get height() {
    const ret = wasm.__wbg_get_bbox_height(this.__wbg_ptr);
    return ret;
  }
  /**
  * @param {number} arg0
  */
  set height(arg0) {
    wasm.__wbg_set_bbox_height(this.__wbg_ptr, arg0);
  }
};
var RenderedImageFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_renderedimage_free(ptr >>> 0));
var RenderedImage = class _RenderedImage {
  static __wrap(ptr) {
    ptr = ptr >>> 0;
    const obj = Object.create(_RenderedImage.prototype);
    obj.__wbg_ptr = ptr;
    RenderedImageFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    RenderedImageFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_renderedimage_free(ptr);
  }
  /**
  * Get the PNG width
  * @returns {number}
  */
  get width() {
    const ret = wasm.renderedimage_width(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
  * Get the PNG height
  * @returns {number}
  */
  get height() {
    const ret = wasm.renderedimage_height(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
  * Write the image data to Uint8Array
  * @returns {Uint8Array}
  */
  asPng() {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.renderedimage_asPng(retptr, this.__wbg_ptr);
      var r0 = getInt32Memory0()[retptr / 4 + 0];
      var r1 = getInt32Memory0()[retptr / 4 + 1];
      var r2 = getInt32Memory0()[retptr / 4 + 2];
      if (r2) {
        throw takeObject(r1);
      }
      return takeObject(r0);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
  * Get the RGBA pixels of the image
  * @returns {Uint8Array}
  */
  get pixels() {
    const ret = wasm.renderedimage_pixels(this.__wbg_ptr);
    return takeObject(ret);
  }
};
var ResvgFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_resvg_free(ptr >>> 0));
var Resvg = class {
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    ResvgFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_resvg_free(ptr);
  }
  /**
  * @param {Uint8Array | string} svg
  * @param {string | undefined} [options]
  * @param {Array<any> | undefined} [custom_font_buffers]
  */
  constructor(svg, options, custom_font_buffers) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      var ptr0 = isLikeNone(options) ? 0 : passStringToWasm0(options, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      var len0 = WASM_VECTOR_LEN;
      wasm.resvg_new(retptr, addHeapObject(svg), ptr0, len0, isLikeNone(custom_font_buffers) ? 0 : addHeapObject(custom_font_buffers));
      var r0 = getInt32Memory0()[retptr / 4 + 0];
      var r1 = getInt32Memory0()[retptr / 4 + 1];
      var r2 = getInt32Memory0()[retptr / 4 + 2];
      if (r2) {
        throw takeObject(r1);
      }
      this.__wbg_ptr = r0 >>> 0;
      return this;
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
  * Get the SVG width
  * @returns {number}
  */
  get width() {
    const ret = wasm.resvg_width(this.__wbg_ptr);
    return ret;
  }
  /**
  * Get the SVG height
  * @returns {number}
  */
  get height() {
    const ret = wasm.resvg_height(this.__wbg_ptr);
    return ret;
  }
  /**
  * Renders an SVG in Wasm
  * @returns {RenderedImage}
  */
  render() {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.resvg_render(retptr, this.__wbg_ptr);
      var r0 = getInt32Memory0()[retptr / 4 + 0];
      var r1 = getInt32Memory0()[retptr / 4 + 1];
      var r2 = getInt32Memory0()[retptr / 4 + 2];
      if (r2) {
        throw takeObject(r1);
      }
      return RenderedImage.__wrap(r0);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
  * Output usvg-simplified SVG string
  * @returns {string}
  */
  toString() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.resvg_toString(retptr, this.__wbg_ptr);
      var r0 = getInt32Memory0()[retptr / 4 + 0];
      var r1 = getInt32Memory0()[retptr / 4 + 1];
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
  * Calculate a maximum bounding box of all visible elements in this SVG.
  *
  * Note: path bounding box are approx values.
  * @returns {BBox | undefined}
  */
  innerBBox() {
    const ret = wasm.resvg_innerBBox(this.__wbg_ptr);
    return ret === 0 ? void 0 : BBox.__wrap(ret);
  }
  /**
  * Calculate a maximum bounding box of all visible elements in this SVG.
  * This will first apply transform.
  * Similar to `SVGGraphicsElement.getBBox()` DOM API.
  * @returns {BBox | undefined}
  */
  getBBox() {
    const ret = wasm.resvg_getBBox(this.__wbg_ptr);
    return ret === 0 ? void 0 : BBox.__wrap(ret);
  }
  /**
  * Use a given `BBox` to crop the svg. Currently this method simply changes
  * the viewbox/size of the svg and do not move the elements for simplicity
  * @param {BBox} bbox
  */
  cropByBBox(bbox) {
    _assertClass(bbox, BBox);
    wasm.resvg_cropByBBox(this.__wbg_ptr, bbox.__wbg_ptr);
  }
  /**
  * @returns {Array<any>}
  */
  imagesToResolve() {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.resvg_imagesToResolve(retptr, this.__wbg_ptr);
      var r0 = getInt32Memory0()[retptr / 4 + 0];
      var r1 = getInt32Memory0()[retptr / 4 + 1];
      var r2 = getInt32Memory0()[retptr / 4 + 2];
      if (r2) {
        throw takeObject(r1);
      }
      return takeObject(r0);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
  * @param {string} href
  * @param {Uint8Array} buffer
  */
  resolveImage(href, buffer) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(href, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      const len0 = WASM_VECTOR_LEN;
      wasm.resvg_resolveImage(retptr, this.__wbg_ptr, ptr0, len0, addHeapObject(buffer));
      var r0 = getInt32Memory0()[retptr / 4 + 0];
      var r1 = getInt32Memory0()[retptr / 4 + 1];
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
};
async function __wbg_load(module, imports) {
  if (typeof Response === "function" && module instanceof Response) {
    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        return await WebAssembly.instantiateStreaming(module, imports);
      } catch (e) {
        if (module.headers.get("Content-Type") != "application/wasm") {
          console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);
        } else {
          throw e;
        }
      }
    }
    const bytes = await module.arrayBuffer();
    return await WebAssembly.instantiate(bytes, imports);
  } else {
    const instance = await WebAssembly.instantiate(module, imports);
    if (instance instanceof WebAssembly.Instance) {
      return { instance, module };
    } else {
      return instance;
    }
  }
}
function __wbg_get_imports() {
  const imports = {};
  imports.wbg = {};
  imports.wbg.__wbg_new_28c511d9baebfa89 = function(arg0, arg1) {
    const ret = new Error(getStringFromWasm0(arg0, arg1));
    return addHeapObject(ret);
  };
  imports.wbg.__wbindgen_memory = function() {
    const ret = wasm.memory;
    return addHeapObject(ret);
  };
  imports.wbg.__wbg_buffer_12d079cc21e14bdb = function(arg0) {
    const ret = getObject(arg0).buffer;
    return addHeapObject(ret);
  };
  imports.wbg.__wbg_newwithbyteoffsetandlength_aa4a17c33a06e5cb = function(arg0, arg1, arg2) {
    const ret = new Uint8Array(getObject(arg0), arg1 >>> 0, arg2 >>> 0);
    return addHeapObject(ret);
  };
  imports.wbg.__wbindgen_object_drop_ref = function(arg0) {
    takeObject(arg0);
  };
  imports.wbg.__wbg_new_63b92bc8671ed464 = function(arg0) {
    const ret = new Uint8Array(getObject(arg0));
    return addHeapObject(ret);
  };
  imports.wbg.__wbg_values_839f3396d5aac002 = function(arg0) {
    const ret = getObject(arg0).values();
    return addHeapObject(ret);
  };
  imports.wbg.__wbg_next_196c84450b364254 = function() {
    return handleError(function(arg0) {
      const ret = getObject(arg0).next();
      return addHeapObject(ret);
    }, arguments);
  };
  imports.wbg.__wbg_done_298b57d23c0fc80c = function(arg0) {
    const ret = getObject(arg0).done;
    return ret;
  };
  imports.wbg.__wbg_value_d93c65011f51a456 = function(arg0) {
    const ret = getObject(arg0).value;
    return addHeapObject(ret);
  };
  imports.wbg.__wbg_instanceof_Uint8Array_2b3bbecd033d19f6 = function(arg0) {
    let result;
    try {
      result = getObject(arg0) instanceof Uint8Array;
    } catch (_) {
      result = false;
    }
    const ret = result;
    return ret;
  };
  imports.wbg.__wbindgen_string_get = function(arg0, arg1) {
    const obj = getObject(arg1);
    const ret = typeof obj === "string" ? obj : void 0;
    var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    var len1 = WASM_VECTOR_LEN;
    getInt32Memory0()[arg0 / 4 + 1] = len1;
    getInt32Memory0()[arg0 / 4 + 0] = ptr1;
  };
  imports.wbg.__wbg_new_16b304a2cfa7ff4a = function() {
    const ret = new Array();
    return addHeapObject(ret);
  };
  imports.wbg.__wbindgen_string_new = function(arg0, arg1) {
    const ret = getStringFromWasm0(arg0, arg1);
    return addHeapObject(ret);
  };
  imports.wbg.__wbg_push_a5b05aedc7234f9f = function(arg0, arg1) {
    const ret = getObject(arg0).push(getObject(arg1));
    return ret;
  };
  imports.wbg.__wbg_length_c20a40f15020d68a = function(arg0) {
    const ret = getObject(arg0).length;
    return ret;
  };
  imports.wbg.__wbg_set_a47bac70306a19a7 = function(arg0, arg1, arg2) {
    getObject(arg0).set(getObject(arg1), arg2 >>> 0);
  };
  imports.wbg.__wbindgen_throw = function(arg0, arg1) {
    throw new Error(getStringFromWasm0(arg0, arg1));
  };
  return imports;
}
function __wbg_init_memory(imports, maybe_memory) {
}
function __wbg_finalize_init(instance, module) {
  wasm = instance.exports;
  __wbg_init.__wbindgen_wasm_module = module;
  cachedInt32Memory0 = null;
  cachedUint8Memory0 = null;
  return wasm;
}
async function __wbg_init(input) {
  if (wasm !== void 0)
    return wasm;
  if (typeof input === "undefined") {
    input = new URL("index_bg.wasm", void 0);
  }
  const imports = __wbg_get_imports();
  if (typeof input === "string" || typeof Request === "function" && input instanceof Request || typeof URL === "function" && input instanceof URL) {
    input = fetch(input);
  }
  __wbg_init_memory(imports);
  const { instance, module } = await __wbg_load(await input, imports);
  return __wbg_finalize_init(instance, module);
}
var dist_default = __wbg_init;
var initialized = false;
var initWasm = async (module_or_path) => {
  if (initialized) {
    throw new Error("Already initialized. The `initWasm()` function can be used only once.");
  }
  await dist_default(await module_or_path);
  initialized = true;
};
var Resvg2 = class extends Resvg {
  /**
   * @param {Uint8Array | string} svg
   * @param {ResvgRenderOptions | undefined} options
   */
  constructor(svg, options) {
    if (!initialized)
      throw new Error("Wasm has not been initialized. Call `initWasm()` function.");
    const font = options?.font;
    if (!!font && isCustomFontsOptions(font)) {
      const serializableOptions = {
        ...options,
        font: {
          ...font,
          fontBuffers: void 0
        }
      };
      super(svg, JSON.stringify(serializableOptions), font.fontBuffers);
    } else {
      super(svg, JSON.stringify(options));
    }
  }
};
function isCustomFontsOptions(value) {
  return Object.prototype.hasOwnProperty.call(value, "fontBuffers");
}

// src/server/picture.js
import fs from "node:fs";
import path from "node:path";

// src/shared/horse.js
var BODY = "M110 50C119 42 130 27 140 17C143 13 147 11 151 11L152 4L157 11C162 14 166 21 171 29C176 36 184 43 185 48C186 53 182 57 177 56C172 55 168 51 162 49C157 48 154 49 152 53C149 60 148 68 146 76C144 86 137 92 128 94C113 99 92 99 78 94C70 92 62 92 54 90C42 87 35 74 37 62C38 52 47 46 58 46C74 46 90 55 110 50Z";
var LEGS = [
  // far hind, far fore, near hind, near fore
  "M50 78C58 80 70 86 68 94C66 100 60 104 60 110C60 118 63 126 65 133L68 140L58 140L57 133C55 126 52 118 52 110C52 103 48 96 47 90Z",
  "M118 84L134 84C134 94 131 102 131 110C131 118 131 126 132 132L136 140L126 140L125 133C125 126 124 118 124 110C124 102 119 94 118 84Z",
  "M38 66C52 66 66 78 62 91C59 99 50 104 49 110C48 118 50 126 51 133L54 140L43 140L43 133C42 126 40 118 40 111C40 102 37 92 36 82Z",
  "M130 80L146 76C146 90 143 100 142 109C141 118 141 126 142 132L146 140L135 140L135 133C135 126 134 118 134 109C134 100 130 92 130 80Z"
];
var HOOF = ["M57 134L65 134L68 140L58 140Z", "M125 134L132 134L136 140L126 140Z", "M43 134L51 134L54 140L43 140Z", "M135 134L142 134L146 140L135 140Z"];
var MANE = "M152 8C143 9 136 14 130 23C123 34 114 44 105 50C111 53 118 52 123 48C126 52 131 50 133 44C137 45 140 40 140 34C145 33 146 27 146 22C150 20 153 14 152 8Z";
var LOCK = "M151 9C156 11 161 17 163 25C158 22 153 18 150 13Z";
var TAIL = "M44 50C34 48 26 56 24 70C22 86 27 98 20 114C29 113 36 104 37 92C38 80 36 68 42 60Z";
var W = "#fbf8f2";
var PINK = "#e8b3a4";
var mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
var FACE = {
  star: "M162 17L165 15L168 18L165 21Z",
  snip: "M181 44L185 46L184 50L180 47Z",
  stripe: "M160 15C163 15 166 18 168 22L180 38C183 42 185 45 184 48L181 47L176 40L164 23C162 20 160 18 160 15Z",
  blaze: "M158 13C163 13 167 18 170 23L184 40C187 44 187 50 184 53L178 50L170 38L161 24C159 20 157 16 158 13Z",
  bald: "M155 9C163 11 168 17 172 25L186 41C189 47 187 56 180 57L172 53L163 38C158 30 154 20 155 9Z"
};
var legWhite = (top, ragged) => [0, 1, 2, 3].map((i) => {
  const x = [50, 118, 36, 130][i], t = top[i];
  if (!t) return "";
  return ragged ? `<path d="M${x - 14} ${t + 4}L${x} ${t}L${x + 6} ${t + 5}L${x + 14} ${t - 2}L${x + 24} ${t + 3}V141H${x - 14}Z" fill="${W}"/>` : `<path d="M${x - 14} ${t}H${x + 24}V141H${x - 14}Z" fill="${W}"/>`;
});
var dots = (seed, n, [x0, y0, x1, y1], r, c, op = 1) => {
  let s = seed * 9301 + 49297, out = "";
  const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) out += `<ellipse cx="${(x0 + R() * (x1 - x0)).toFixed(1)}" cy="${(y0 + R() * (y1 - y0)).toFixed(1)}" rx="${(r * (0.6 + R() * 0.6)).toFixed(1)}" ry="${(r * (0.5 + R() * 0.5)).toFixed(1)}"/>`;
  return `<g fill="${c}" opacity="${op}">${out}</g>`;
};
function look(g, adult = false) {
  const s = shows(g), pg = s.pigment, ph = (id) => s[id]?.[0], on = (id) => s[id]?.[2] ? s[id][0] : null;
  const base = pg.eumelanin === "absent" ? 0 : pg.eumelanin === "points" ? 1 : 2;
  let r = ["#a9542a", "#8c4a27", "#8c4a27"][base], k = "#211a18", kb = "#2b2727", hair = null, eye = "#17110f", skin = null, freckle = false;
  const m = on("matp");
  if (m === "single-cream") {
    r = "#d8a24c";
    kb = "#3f332d";
    k = mix(k, "#4a3b33", 0.4);
    hair = base === 0 ? "#f4e6c8" : null;
  } else if (m === "double-dilute" || m === "pseudo-double-cream" || m === "snowdrop") {
    r = ["#f2e4cc", "#ecd8b8", "#dac8ac"][base];
    kb = "#dac8ac";
    k = ["#f2e4cc", "#dfbf94", "#c9b292"][base];
    hair = base === 0 ? "#fbf5ea" : null;
    skin = PINK;
    if (m === "double-dilute") eye = "#5d9fd0";
    if (m === "pseudo-double-cream") eye = "#6fae9e";
  } else if (m === "classic-pearl") {
    r = "#e2ad80";
    k = "#6e5b4e";
    kb = "#7a675a";
    skin = "#d8a896";
  }
  if (on("champagne")) {
    r = ["#d9b26a", "#c99f68", "#8b6f5a"][base];
    kb = "#8b6f5a";
    k = "#7a5a44";
    hair = base === 0 ? "#e7c98f" : hair;
    skin = "#d9a59a";
    freckle = true;
    eye = "#b8862b";
  }
  if (on("mushroom")) r = "#a68b73";
  if (on("myo5a") === "lavender-foal-syndrome") {
    r = mix(r, "#c8b8c8", 0.7);
    k = mix(k, "#b9a8bb", 0.7);
    kb = mix(kb, "#b9a8bb", 0.7);
  }
  let b = base === 2 ? kb : r, p = base === 0 ? mix(r, "#000000", 0.12) : k, mn = base === 0 ? mix(r, "#000000", 0.15) : mix(k, "#000000", 0.12);
  const sh = base === 1 && !m ? ph("shade") : null;
  if (sh === "lightest") b = mix(b, "#b0501f", 0.45);
  else if (sh === "light") b = mix(b, "#a24c22", 0.25);
  else if (sh === "dark") b = mix(b, k, 0.45);
  else if (sh === "darkest") b = mix(b, k, 0.8);
  if (on("silver")) {
    if (base === 2) b = mix(b, "#6b4f3e", 0.75);
    p = mix(p, "#6b4f3e", 0.45);
    mn = "#ddd5c6";
  }
  if (hair) mn = hair;
  const fl = on("flaxen");
  if (fl) mn = mix(mn, "#f3e2b5", { "mild-flaxen": 0.3, flaxen: 0.6, "strong-flaxen": 0.8, "extreme-flaxen": 0.92 }[fl]);
  const du = on("dun");
  let stripe = null;
  if (du === "dun") {
    b = mix(b, base === 2 ? "#a9a39c" : "#f0d7b0", base === 2 ? 0.55 : 0.45);
    stripe = mix(base === 0 ? mix(r, "#000000", 0.25) : k, "#000000", 0.1);
  }
  if (du === "primitive-marks") stripe = mix(base === 0 ? r : k, "#000000", 0.3);
  const so = on("sooty"), pa = on("pangare");
  const kit = on("kit"), spl = [on("mitf"), on("pax3")].filter((x) => x === "splash" || x === "splash-bold"), lp = on("leopard");
  if (spl.length) eye = "#5d9fd0";
  let gr = 0, wh = false;
  if (on("grey")) {
    if (adult) {
      gr = 2;
      b = "#d8d5cf";
      p = "#c3bfb8";
      mn = "#ebe8e2";
      stripe = null;
    } else {
      gr = 1;
      b = mix(b, "#c9c6c0", 0.4);
      p = mix(p, "#b9b5ae", 0.3);
      mn = mix(mn, "#e2ded8", 0.5);
      if (stripe) stripe = mix(stripe, "#c9c6c0", 0.4);
    }
  }
  if (kit === "dominant-white") {
    b = W;
    p = "#efebe4";
    mn = "#faf8f4";
    stripe = null;
    gr = 0;
    wh = true;
    skin = PINK;
  }
  return {
    b,
    p,
    m: mn,
    base,
    eye,
    skin,
    freckle,
    stripe,
    gr,
    wh,
    sh,
    so,
    pa,
    to: !wh && on("tobiano") === "tobiano",
    fr: !wh && on("ednrb") === "frame-overo",
    kit: wh ? null : kit,
    spl: wh ? [] : spl,
    mk: wh ? null : on("markings"),
    ro: !wh && on("roan") === "roan",
    rb: wh ? null : on("rabicano"),
    br: !wh && on("brindle") === "brindle",
    ma: !wh && on("manchado") === "manchado",
    lp: wh ? null : lp,
    lpEye: !!lp,
    pale: !!skin && !freckle
  };
}
var _h = 0;
var rng = (seed, g) => {
  let h = seed * 2654435761 >>> 0;
  for (const c of JSON.stringify(g)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return () => {
    h = h + 1831565813 >>> 0;
    let t = h;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
function horseSVG(g, label, seed = 0, adult = false) {
  const L = look(g, adult), id = "h" + ++_h, j = seed * 37 % 9 - 4, k = seed * 53 % 7 - 3;
  const far = mix(L.b, "#000000", 0.22), farP = mix(L.p, "#000000", 0.2), shade = mix(L.b, "#000000", 0.3), lite = mix(L.b, "#ffffff", 0.28);
  const gr = (n, a, b) => `<linearGradient id="${id + n}" x1="0" y1="78" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="${a}"/><stop offset=".52" stop-color="${b}"/></linearGradient>`;
  let legs = [0, 0, 0, 0], ragged = false, face = null, belly = 0;
  const up = (t, rag) => {
    legs = legs.map((v, i) => t[i] && (!v || t[i] < v) ? t[i] : v);
    if (rag) ragged = true;
  };
  const faceUp = (f) => {
    const o = ["star", "snip", "stripe", "blaze", "bald"];
    if (!face || o.indexOf(f) > o.indexOf(face)) face = f;
  };
  if (L.to) up([112, 112, 112, 112]);
  if (L.fr) faceUp("blaze");
  if (L.mk === "minimal-markings") {
    faceUp("star");
    up([0, 0, 132, 0]);
  }
  if (L.mk === "markings") {
    faceUp("star");
    faceUp("snip");
    up([0, 0, 124, 126]);
  }
  if (L.mk === "bold-markings") {
    faceUp("stripe");
    up([124, 126, 122, 124]);
  }
  if (L.mk === "broad-markings") {
    faceUp("blaze");
    up([112, 116, 110, 114]);
  }
  const K = L.kit, sab = { sabino: 1, "sabino-like": 1, "sabino-to-white": 2, "boosted-white": 2, "near-white": 3, "almost-white": 3 }[K] || 0;
  if (sab) {
    faceUp(sab > 1 ? "bald" : "blaze");
    up(sab > 1 ? [96, 98, 94, 96] : [106, 108, 104, 106], true);
    belly = Math.max(belly, sab);
  }
  for (const x of L.spl) {
    faceUp(x === "splash-bold" ? "bald" : "blaze");
    up(x === "splash-bold" ? [92, 94, 90, 92] : [110, 112, 108, 110]);
    belly = Math.max(belly, x === "splash-bold" ? 3 : 1.5);
  }
  const hoof = legs.map((t) => t && t < 134 || L.pale || L.wh ? "#c9ad8c" : "#3a322d");
  const legW = legWhite(legs, ragged);
  const R = rng(seed, g), blob = (cx, cy, rx, ry, n, jag, smooth) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, f2 = 1 - jag / 2 + R() * jag;
      pts.push([cx + Math.cos(a) * rx * f2, cy + Math.sin(a) * ry * f2]);
    }
    if (!smooth) return `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z" fill="${W}"/>`;
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], f = (v) => v.toFixed(1);
    let d = `M${m(pts[n - 1], pts[0]).map(f).join(" ")}`;
    for (let i = 0; i < n; i++) {
      const q = m(pts[i], pts[(i + 1) % n]);
      d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(q[0])} ${f(q[1])}`;
    }
    return `<path d="${d}Z" fill="${W}"/>`;
  };
  let tobPatch = "";
  {
    const n = 2 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) {
      const cx = 48 + R() * 92;
      tobPatch += blob(cx, 48 + R() * 22, 10 + R() * 16, 22 + R() * 20, 9, 0.5, true);
    }
    if (R() < 0.6) tobPatch += blob(128 + R() * 10, 52 + R() * 8, 8 + R() * 6, 12 + R() * 6, 7, 0.4, true);
  }
  let frm = "";
  {
    const n = 1 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) frm += blob(60 + R() * 58, 66 + R() * 14, 10 + R() * 22, 5 + R() * 9, 14, 0.7, false);
    if (R() < 0.5) frm += blob(130 + R() * 6, 58 + R() * 6, 5 + R() * 4, 5 + R() * 4, 9, 0.6, false);
  }
  let inner = `<path d="M30 96C60 78 110 92 150 70L150 104H30Z" fill="${shade}" opacity=".28"/><path d="M46 52C62 46 88 58 108 53C90 64 62 60 46 60Z" fill="${lite}" opacity=".35"/>`;
  if (L.sh === "darkest") inner += `<g fill="#b0673a" opacity=".55"><ellipse cx="180" cy="49" rx="7" ry="6"/><ellipse cx="128" cy="86" rx="9" ry="5"/><ellipse cx="62" cy="84" rx="8" ry="5"/></g>`;
  if (L.so) {
    const d = { "faint-sooty": [0.22, 6], sooty: [0.4, 14], "heavy-sooty": [0.55, 24], "extreme-sooty": [0.7, 40] }[L.so];
    inner += `<path d="M36 64C38 50 48 45 60 46C76 47 92 56 110 50C120 42 130 28 140 18L150 12L152 30C148 44 148 54 146 ${60 + d[1]}C120 ${60 + d[1]} 80 ${58 + d[1]} 40 ${62 + d[1]}Z" fill="${mix(L.b, "#000000", 0.55)}" opacity="${d[0]}"/>`;
  }
  if (L.pa) {
    const o = { "trace-pangare": 0.3, "mild-pangare": 0.45, pangare: 0.65, "strong-pangare": 0.85 }[L.pa], c = mix(L.b, "#f4e2bc", 0.7);
    inner += `<g fill="${c}" opacity="${o}"><ellipse cx="181" cy="50" rx="7" ry="7"/><circle cx="163.5" cy="27" r="5"/>${L.pa === "trace-pangare" ? "" : `<path d="M58 88C80 96 112 96 132 88L134 100H56Z"/><ellipse cx="70" cy="80" rx="12" ry="8"/><ellipse cx="126" cy="84" rx="8" ry="6"/>`}</g>`;
  }
  if (L.stripe) inner += `<path d="M38 60C42 49 50 46.5 58 46.5C74 46.5 90 55.5 111 50" fill="none" stroke="${L.stripe}" stroke-width="4"/><g stroke="${L.stripe}" stroke-width="2" opacity=".75"><path d="M36 101H62M36 106H60M128 98H150M128 103H150M132 58L138 66"/></g><path d="M168 26L190 44L190 60L172 58Z" fill="${L.stripe}" opacity=".25"/>`;
  if (L.br) inner += `<g fill="none" stroke="${mix(L.b, "#000000", 0.4)}" stroke-width="2.2" opacity=".55" stroke-linecap="round">${[48, 58, 68, 78, 88, 98, 108, 118, 128, 138].map((x, i) => `<path d="M${x} ${48 + i % 3} C${x - 4 + i % 2 * 8} 62 ${x + 5} 72 ${x - 2} ${90 - i % 2 * 6}"/>`).join("")}</g>`;
  if (L.ro) inner += dots(seed + 3, 140, [40, 48, 148, 98], 1.1, W, 0.75);
  if (L.rb) inner += dots(seed + 5, L.rb === "strong-rabicano" ? 70 : 40, [40, 60, 100, 96], 1, W, 0.8) + (L.rb === "strong-rabicano" ? `<g stroke="${W}" stroke-width="1.6" opacity=".7">${[82, 90, 98, 106].map((x) => `<path d="M${x} 66L${x - 2} 76M${x - 1} 80L${x - 3} 90"/>`).join("")}</g>` : "");
  if (L.gr) inner += `<g fill="${mix(L.b, "#ffffff", 0.4)}" opacity="${L.gr === 2 ? 0.3 : 0.6}">${[[62, 62], [78, 58], [94, 64], [110, 60], [70, 76], [88, 80], [104, 76], [120, 70], [132, 58], [56, 74]].map(([x, y], i) => `<circle cx="${x + (seed * 7 + i * 3) % 5}" cy="${y}" r="${4 + i % 3}"/>`).join("")}</g><path d="M150 14C160 18 176 30 190 40L190 60L170 60C160 54 152 46 150 30Z" fill="#ece9e3" opacity="${L.gr === 2 ? 0.2 : 0.5}"/>`;
  if (L.to) inner += tobPatch;
  if (L.fr) inner += frm;
  if (belly) inner += `<path d="M48 ${96 - belly * 5}C70 ${86 - belly * 6} 110 ${86 - belly * 6} 140 ${92 - belly * 5}L146 106H44Z" fill="${W}"/>` + (ragged ? dots(seed + 7, 30, [50, 80 - belly * 6, 140, 92 - belly * 4], 1.3, W) : "");
  if (L.kit === "near-white" || L.kit === "almost-white") inner += `<path d="M30 30H150V106H30Z" fill="${W}"/>` + dots(seed + 9, 6, [50, 52, 140, 80], 5, L.b) + `<path d="M140 10L160 20L156 40L142 34Z" fill="${W}"/>`;
  if (L.ma) inner += `<path d="M36 64C38 50 48 45 60 46C76 47 92 56 110 50C120 42 130 28 140 18L148 14L150 30C146 44 144 56 140 70C110 76 70 76 38 72Z" fill="${W}"/>` + dots(seed + 11, 7, [48, 52, 134, 70], 5.5, L.b);
  const LP = L.lp, base = L.b, spot = (n, box, r) => dots(seed + 13, n, box, r, base);
  if (LP === "mottled") inner += dots(seed + 15, 90, [60, 52, 120, 94], 1, W, 0.6) + dots(seed + 17, 8, [40, 52, 80, 80], 1.8, W);
  if (LP === "varnish-roan") inner += `<path d="M30 10H192V106H30Z" fill="${W}" opacity=".62"/><g fill="${base}" opacity=".85"><ellipse cx="168" cy="38" rx="5" ry="4"/><ellipse cx="128" cy="60" rx="6" ry="9"/><ellipse cx="128" cy="88" rx="5" ry="4"/><ellipse cx="56" cy="58" rx="7" ry="6"/><ellipse cx="60" cy="88" rx="5" ry="4"/></g>`;
  if (LP === "leopard") inner += `<path d="M30 0H192V106H30Z" fill="${W}"/>` + spot(34, [38, 22, 186, 100], 3.2);
  if (LP === "fewspot") inner += `<path d="M30 0H192V106H30Z" fill="${W}"/>` + spot(5, [56, 72, 132, 92], 2.4);
  const blanket = (x, sp) => `<path d="M36 64C38 50 48 45 60 46C72 47 ${x - 12} 52 ${x} 52C${x + 4} 64 ${x} 80 ${x - 8} 90C70 92 52 90 40 84Z" fill="${W}"/>` + (sp ? spot(sp, [40, 50, x - 6, 86], 2.8) : "");
  if (LP === "blanket") inner += blanket(92, 9);
  if (LP === "snowcap") inner += blanket(92, 0);
  if (LP === "semi-leopard") inner += blanket(122, 16);
  if (face) inner += `<path d="${FACE[face]}" fill="${W}"/>` + (face === "blaze" || face === "bald" || face === "stripe" ? `<path d="${FACE.snip}" fill="${W}"/>` : "");
  const pinkNose = L.skin || face && face !== "star";
  inner += `<path d="M176 36L190 40L190 60L172 58Z" fill="${pinkNose ? L.skin || PINK : "#1f1917"}" opacity="${pinkNose ? 0.7 : L.base === 0 ? 0.15 : 0.35}"/>`;
  if (L.freckle) inner += dots(seed + 19, 14, [174, 40, 188, 56], 0.7, "#7a5048", 0.8) + dots(seed + 21, 6, [158, 22, 169, 32], 0.6, "#7a5048", 0.6);
  const tailW = (L.to ? `<path d="M24 74C32 78 36 78 37.5 82C38 98 30 112 20 114C26 100 23 88 24 74Z" fill="${W}"/>` : "") + (L.ma ? `<path d="M30 56C34 52 40 52 42 58C38 80 34 100 22 113C26 92 26 72 30 56Z" fill="${W}"/>` : "") + (L.rb ? `<g stroke="${W}" stroke-width="2.4" opacity=".85"><path d="M30 58L41 60M28 64L39 66M27 70L38 72"/></g>` : "");
  const maneW = L.to ? `<path d="M123 48C126 52 131 50 133 44C137 45 140 40 140 34L128 27C121 37 113 45 105 50C111 53 118 52 123 48Z" fill="${W}" opacity=".95"/>` : L.ma ? `<path d="M140 34C145 33 146 27 146 22L134 18C126 30 118 42 108 50C120 50 132 44 140 34Z" fill="${W}" opacity=".9"/>` : "";
  const stripes = L.lp && L.lp !== "fewspot" ? `<g stroke="#2a221d" stroke-width=".9" opacity=".6"><path d="M45 134L45 140M48 134L49 140M137 134L137 140M140 134L141 140"/></g>` : "";
  return `<svg viewBox="12 0 180 146" role="img" aria-label="${label}"><defs>${gr("a", L.b, L.p)}${gr("f", far, farP)}<clipPath id="${id}c"><path d="${BODY}"/><path d="${LEGS[2]}"/><path d="${LEGS[3]}"/></clipPath><clipPath id="${id}g"><path d="${LEGS[0]}"/><path d="${LEGS[1]}"/></clipPath></defs><ellipse cx="96" cy="140" rx="68" ry="5" fill="#000" opacity=".18"/><path d="${LEGS[0]}${LEGS[1]}" fill="url(#${id}f)"/><g clip-path="url(#${id}g)">${legW[0]}${legW[1]}${L.lp === "leopard" || L.lp === "fewspot" ? `<path d="M30 80H160V141H30Z" fill="${W}" opacity=".9"/>` : ""}</g><path d="${HOOF[0]}${HOOF[1]}" fill="${mix(hoof[0], "#000000", 0.2)}"/><path d="${TAIL}" fill="${L.m}"/>${tailW}<path d="${LEGS[2]}${LEGS[3]}" fill="url(#${id}a)"/><path d="${BODY}" fill="${L.b}"/><g clip-path="url(#${id}c)">${inner}${legW[2]}${legW[3]}${L.lp === "leopard" || L.lp === "fewspot" ? `<path d="M30 100H160V141H30Z" fill="${W}" opacity=".9"/>` + (L.lp === "leopard" ? spot(6, [36, 104, 148, 128], 2.6) : "") : ""}</g><path d="${HOOF[2]}" fill="${hoof[2]}"/><path d="${HOOF[3]}" fill="${hoof[3]}"/>${stripes}<path d="${MANE}${LOCK}" fill="${L.m}"/>${maneW}<path d="M152 53C156 47 155 40 151 35" fill="none" stroke="${shade}" stroke-width="1.5" opacity=".5"/>${L.lpEye ? `<circle cx="163.5" cy="27" r="3.6" fill="${W}"/>` : ""}<circle cx="163.5" cy="27" r="2.5" fill="${L.eye}"/><circle cx="164.2" cy="26.2" r=".8" fill="#fff"/><ellipse cx="181" cy="47" rx="1.6" ry="1.1" fill="#2a1d1a" opacity=".7"/></svg>`;
}

// src/shared/tree.js
var CW = 308;
var CH = 112;
var GX = 54;
var GY = 16;
var PAD = 36;
var HEAD = 150;
var esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
var wrap = (words, max, lines) => {
  const out = [""];
  for (const w of words) {
    const t = out[out.length - 1];
    if (t && (t + " " + w).length > max) out.push(w);
    else out[out.length - 1] = t ? t + " " + w : w;
  }
  if (out.length > lines) {
    out.length = lines;
    out[lines - 1] = out[lines - 1].slice(0, max - 1) + "\u2026";
  }
  return out;
};
function treeSVG(game, { puzzleName, bare = false }) {
  const HD = bare ? 0 : HEAD;
  const { P, herd, winner, points: points2 } = game, shown = /* @__PURE__ */ new Set();
  let row = 0, depth = 0;
  const leaves = /* @__PURE__ */ new Map(), count = (id) => {
    const h = herd[id];
    if (h.dam == null) return 1;
    if (!leaves.has(id)) leaves.set(id, Math.min(1e6, count(h.sire) + count(h.dam)));
    return leaves.get(id);
  };
  const once = count(winner.id) > 256;
  const lay = (id, d) => {
    const h = herd[id], n = { h, d };
    depth = Math.max(depth, d);
    if (once && h.dam != null && shown.has(id)) n.again = true;
    if (h.dam != null && !n.again) {
      shown.add(id);
      n.sire = lay(h.sire, d + 1);
      n.dam = lay(h.dam, d + 1);
      n.y = (n.sire.y + n.dam.y) / 2;
    } else n.y = row++;
    return n;
  };
  const root = lay(winner.id, 0);
  const W2 = Math.max(PAD * 2 + (depth + 1) * CW + depth * GX, bare ? 0 : 1040), H = HD + PAD * 2 + row * CH + (row - 1) * GY, x0 = PAD, y0 = HD + PAD;
  const X = (d) => x0 + d * (CW + GX), Y = (y) => y0 + y * (CH + GY);
  let lines = "", cards = "";
  const card = (n) => {
    const { h } = n, x = X(n.d), y = Y(n.y), mare = h.sex === "F", top = n === root, hide = P.hidden && (P.random || !h.gen);
    const codes = P.active.filter((l) => LOCI[l].always || !isPlain(l, h.g[l])).map((l) => geno(l, h.g[l]));
    const coat = wrap(cap(top ? coatName(h.g) : seenName(h.g, P.adult)).split(" "), 23, 2), code = hide ? ["Code hidden"] : wrap(codes, 27, coat.length > 1 ? 2 : 3);
    const tall = 27 + coat.length * 17 + code.length * 16 + (n.again ? 18 : 0);
    let ty = y + Math.max(24, (CH - tall) / 2 + 19), t = `<text x="${x + 126}" y="${ty}" font-family="Rokkitt" font-weight="700" font-size="22" fill="#16291d">${esc(h.name)}<tspan font-family="Figtree" font-weight="400" font-size="13" fill="#48604f" dx="7">${mare ? "mare" : "stallion"}</tspan></text>`;
    ty += 1;
    for (const c of coat) t += `<text x="${x + 126}" y="${ty += 17}" font-family="Figtree" font-weight="700" font-size="14.500" fill="#16291d">${esc(c)}</text>`;
    ty += 1;
    for (const c of code) t += `<text x="${x + 126}" y="${ty += 16}" font-family="Figtree" font-weight="600" font-size="12.500" fill="#48604f">${esc(c)}</text>`;
    if (n.again) t += `<text x="${x + 126}" y="${ty + 17}" font-family="Figtree" font-weight="600" font-size="12.500" fill="#1f4fbf">Family shown above</text>`;
    const pic = horseSVG(h.g, "", h.id, P.adult && !top).replace("<svg ", `<svg x="${x + 7}" y="${y + 12}" width="110" height="${110 * 146 / 180}" `);
    cards += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="#fdfef9"/><path d="M${x + 14} ${y}H${x + 118}V${y + CH}H${x + 14}A14 14 0 0 1 ${x} ${y + CH - 14}V${y + 14}A14 14 0 0 1 ${x + 14} ${y}Z" fill="#b9d29a"/>${pic}${t}` + (top ? `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="none" stroke="#1f4fbf" stroke-width="4"/>` : "");
    if (bare) cards += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="transparent" data-see="${h.id}" style="cursor:pointer"><title>${esc(h.name)}</title></rect>`;
    if (n.sire) {
      for (const p of [n.sire, n.dam]) {
        const a = x + CW, m = a + GX / 2, b = X(p.d), y1 = y + CH / 2, y2 = Y(p.y) + CH / 2;
        lines += `<path d="M${a} ${y1}H${m}V${y2}H${b}" fill="none" stroke="#6b8f5e" stroke-width="4" stroke-linejoin="round"/>`;
        card(p);
      }
    }
  };
  card(root);
  const mods = MODS.filter((m) => P.mods.includes(m[0])).map((m) => `${m[1]} \xD7${m[2]}`).join(", ");
  const f = (x, y, s, w, fam, fill, anchor, t) => `<text x="${x}" y="${y}" font-family="${fam}" font-weight="${w}" font-size="${s}" fill="${fill}" text-anchor="${anchor}">${esc(t)}</text>`;
  const head = `<rect width="${W2}" height="${HEAD}" fill="#1f4a30"/>` + f(PAD, 60, 46, 700, "Rokkitt", "#fdfef9", "start", `${winner.name}'s family tree`) + f(PAD, 92, 20, 600, "Figtree", "#d5e6c4", "start", `${cap(coatName(winner.g))} ${winner.sex === "F" ? "mare" : "stallion"}`) + f(PAD, 120, 17, 400, "Figtree", "#d5e6c4", "start", puzzleName + (mods ? ". " + mods : "") + (points2.bonus ? ". No inbreeding" : "")) + f(W2 - PAD, 66, 50, 700, "Rokkitt", "#fdfef9", "end", `${points2.total} points`) + f(W2 - PAD, 96, 18, 600, "Figtree", "#d5e6c4", "end", `${pl(winner.gen, "generation")}, par ${P.par}`) + f(W2 - PAD, 121, 18, 600, "Figtree", "#d5e6c4", "end", `${pl(game.foals, "foal")} bred`);
  return { width: W2, height: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H}" viewBox="0 0 ${W2} ${H}"><rect width="${W2}" height="${H}" fill="#e9f3d8"/>${bare ? "" : head}${lines}${cards}</svg>` };
}

// src/server/picture.js
var ready;
var fonts;
function load(assets) {
  fonts = fs.readdirSync(assets).filter((f) => f.endsWith(".ttf")).map((f) => new Uint8Array(fs.readFileSync(path.join(assets, f))));
  return initWasm(fs.readFileSync(path.join(assets, "resvg.wasm")));
}
async function treePNG(game, opts, assets) {
  await (ready ??= load(assets));
  const t = treeSVG(game, opts), zoom = Math.min(2, 4e3 / Math.max(t.width, t.height));
  const r = new Resvg2(t.svg, { fitTo: { mode: "zoom", value: zoom }, font: { fontBuffers: fonts, loadSystemFonts: false, defaultFontFamily: "Figtree" } });
  const img = r.render(), png = Buffer.from(img.asPng());
  img.free();
  r.free();
  return png;
}

// src/server/app.js
var COMMAND = { name: "steedle", type: 1, description: "Open Steedle, the horse breeding puzzle", integration_types: [0], contexts: [0] };
var OLD_COMMANDS = ["goalhorse"];
var TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
var WEEK = 7 * 864e5;
function dayIn(tz, now = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, +x.value]));
  return { day: Date.UTC(p.year, p.month - 1, p.day) / 864e5, left: 864e5 - (p.hour * 3600 + p.minute * 60 + p.second) * 1e3 };
}
var dayName = (d) => new Date(d * 864e5).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
function app(cfg2, { discord: discord3, store: store3, log = console.log, now = Date.now }) {
  const key2 = keyFrom(cfg2.publicKey), signer = createHash("sha256").update("goal-horse session " + (cfg2.clientSecret || cfg2.devKey || "")).digest();
  const mac = (s) => createHmac("sha256", signer).update(s).digest("base64url");
  const pass = (u, guild) => {
    const s = [u.id, guild || "", now() + WEEK].join(".");
    return s + "." + mac(s);
  };
  const player = (req) => {
    const [id, guild, until, m] = (req.headers.authorization || "").replace(/^Bearer /, "").split(".");
    if (!m) return null;
    const a = Buffer.from(m), b = Buffer.from(mac([id, guild, until].join(".")));
    return a.length === b.length && timingSafeEqual(a, b) && +until > now() ? { id, guild: guild || null } : null;
  };
  const files = /* @__PURE__ */ new Map();
  for (const f of fs2.readdirSync(cfg2.web, { recursive: true })) {
    const p = path2.join(cfg2.web, f);
    if (!fs2.statSync(p).isFile()) continue;
    const body2 = fs2.readFileSync(p);
    files.set("/" + String(f).replaceAll("\\", "/"), { body: body2, type: TYPES[path2.extname(f)] || "application/octet-stream", tag: '"' + createHash("sha1").update(body2).digest("base64url") + '"' });
  }
  const recent = /* @__PURE__ */ new Map(), slow = (id, n, ms) => {
    const t = now(), a = (recent.get(id) || []).filter((x) => x > t - ms);
    if (a.length >= n) return true;
    a.push(t);
    recent.set(id, a);
    return false;
  };
  const read = (req, max) => new Promise((ok, no) => {
    const a = [];
    let n = 0;
    req.on("data", (c) => {
      n += c.length;
      if (n > max) {
        no(Object.assign(Error("too big"), { status: 413 }));
        req.pause();
      } else a.push(c);
    });
    req.on("end", () => ok(Buffer.concat(a)));
    req.on("error", no);
  });
  const send = (res, status, o, headers = {}) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers });
    res.end(JSON.stringify(o));
  };
  const body = async (req, max) => {
    let o;
    try {
      o = JSON.parse(await read(req, max));
    } catch (e) {
      throw e.status ? e : Object.assign(Error("not JSON"), { status: 400 });
    }
    if (!o || typeof o !== "object" || Array.isArray(o)) throw Object.assign(Error("not an object"), { status: 400 });
    return o;
  };
  async function interaction(req, res) {
    const raw = await read(req, 1e5);
    if (!signed(key2, req.headers, raw)) return send(res, 401, { error: "bad signature" });
    const i = JSON.parse(raw);
    if (i.type === 1) return send(res, 200, { type: 1 });
    if (i.type === 2 && (i.data?.name === COMMAND.name || OLD_COMMANDS.includes(i.data?.name)) || i.type === 3 && i.data?.custom_id === "play") return send(res, 200, { type: 12 });
    return send(res, 200, { type: 4, data: { content: "That one is not part of this game.", flags: 64 } });
  }
  const people = /* @__PURE__ */ new Map();
  async function namesFor(guild, me) {
    if (!guild || !discord3.memberNames) return [];
    let c = people.get(guild);
    if (!c || now() >= c.until) {
      let list = c?.list || [], ok = true;
      try {
        list = await discord3.memberNames(guild);
      } catch (e) {
        ok = false;
        log("member list: " + e.message);
      }
      people.set(guild, c = { list, until: now() + (ok ? 6 * 36e5 : 5 * 6e4) });
    }
    return cleanNames(c.list.filter((m) => m.id !== me).map((m) => m.name));
  }
  async function session(req, res) {
    const b = await body(req, 4e3);
    let u, guild = null;
    if (cfg2.dev) {
      u = { id: "dev", name: "Tester" };
      guild = "0";
    } else {
      if (typeof b.code !== "string" || b.code.length > 200) return send(res, 400, { error: "no code" });
      u = await discord3.whoIs(b.code);
      let i = null;
      for (let t = 0; t < 3 && !i?.users.includes(u.id); t++) {
        if (t) await new Promise((r) => setTimeout(r, cfg2.retryMs ?? 1e3));
        i = await discord3.instance(b.instanceId);
      }
      if (!i || !i.users.includes(u.id)) return send(res, 403, { error: "not in this game" });
      guild = i.guild;
    }
    await store3.change(u.id, (x) => {
      x.name = u.name;
    });
    send(res, 200, { pass: pass(u, guild), name: u.name, names: await namesFor(guild, u.id), ...dayIn(cfg2.timeZone, now()), state: await store3.states(u.id) });
  }
  async function standings({ id, guild }, res) {
    const { day } = dayIn(cfg2.timeZone, now()), b = guild ? await store3.board(guild, day) : {};
    send(res, 200, { day, scores: Object.fromEntries(Object.keys(LEVELS).map((l) => [l, Object.entries(b[l] || {}).filter(([, s]) => s.bank === BANK_ID).map(([p, s]) => ({ name: s.name, points: s.points, gen: s.gen, foals: s.foals, at: s.at, you: p === id })).sort((a, c) => c.points - a.points || a.at - c.at)])) });
  }
  async function finish({ id, guild }, req, res) {
    if (slow(id, 12, 6e4)) return send(res, 429, { error: "slow down" });
    const b = await body(req, 4e5), game = replay(b, await namesFor(guild, id)), { P, winner, points: points2, foals } = game, today = dayIn(cfg2.timeZone, now()).day;
    const daily = Number.isInteger(b.day) && b.day <= today && b.day >= today - 1 && dailyIndex(P.level, b.day) === P.index;
    const name = (daily ? "Daily puzzle, " : "Endless puzzle, ") + LEVELS[P.level][0].toLowerCase() + (daily ? ", " + dayName(b.day) : "");
    const out = await store3.change(id, async (u) => {
      const k = daily ? `day.${b.day}.${P.level}` : P.level + "." + P.index, old = u.best[k]?.bank === BANK_ID ? u.best[k] : null, better = !old || points2.total > old.points, r = { points: points2.total, better, posted: false };
      if (better) u.best[k] = { points: points2.total, gen: winner.gen, foals, mods: P.mods, at: now(), bank: BANK_ID };
      if (daily && guild) await store3.enter(guild, b.day, P.level, id, { name: u.name || "Player", points: points2.total, gen: winner.gen, foals, mods: P.mods, at: now(), bank: BANK_ID });
      let channel = "dev";
      if (!cfg2.dev) {
        let i;
        try {
          i = await discord3.instance(b.instanceId);
        } catch (e) {
          log(e.message);
          return { ...r, why: "discord" };
        }
        if (!i || !i.users.includes(id)) return { ...r, why: "closed" };
        if (!i.guild || !i.channel) return { ...r, why: "no-server" };
        channel = i.channel;
      }
      const png = await treePNG(game, { puzzleName: name }, cfg2.assets), coat = game.goal, mods = MODS.filter((m) => P.mods.includes(m[0])).map((m) => `${m[1]} \xD7${m[2]}`).join(", ");
      const who = cfg2.dev ? "Tester" : `<@${id}>`;
      const message = {
        content: `${who} bred the goal horse, a **${coat}**, for **${points2.total} points**.
${name}: ${pl(winner.gen, "generation")} (par ${P.par}), ${pl(foals, "foal")} bred.${mods ? " " + mods + "." : ""}`,
        components: [{ type: 1, components: [{ type: 2, style: 1, label: "Play", custom_id: "play" }] }]
      };
      const file = (daily ? "SPOILER_" : "") + "family-tree.png", alt = `Family tree of ${winner.name}, a ${coat} ${winner.sex === "F" ? "mare" : "stallion"}, over ${pl(winner.gen, "generation")}.`;
      try {
        await discord3.postPicture(channel, message, png, file, alt);
        return { ...r, posted: true };
      } catch (e) {
        log(e.message);
        return { ...r, why: e.status === 403 || e.status === 404 ? "permission" : "discord" };
      }
    });
    send(res, 200, out);
  }
  const server2 = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x"), p = url.pathname.replace(/^\/\.proxy(?=\/)/, "");
      if (req.method === "GET" || req.method === "HEAD") {
        if (p === "/healthz") return send(res, 200, { ok: true });
        if (p === "/api/config") return send(res, 200, { appId: cfg2.appId, dev: !!cfg2.dev });
        if (p === "/api/day") return send(res, 200, dayIn(cfg2.timeZone, now()));
        if (p === "/api/today") {
          const who = player(req);
          return who ? await standings(who, res) : send(res, 401, { error: "signed out" });
        }
        const f = files.get(p === "/" ? "/index.html" : p);
        if (!f) return send(res, 404, { error: "not here" });
        const h = { "Content-Type": f.type, "Cache-Control": p.startsWith("/fonts/") ? "public, max-age=604800" : "no-cache", ETag: f.tag, "X-Content-Type-Options": "nosniff" };
        if (req.headers["if-none-match"] === f.tag) {
          res.writeHead(304, h);
          return res.end();
        }
        res.writeHead(200, { ...h, "Content-Length": f.body.length });
        return res.end(req.method === "HEAD" ? void 0 : f.body);
      }
      if (req.method === "POST" && p === "/interactions") return await interaction(req, res);
      if (req.method === "POST" && p === "/api/session") return await session(req, res);
      if (p === "/api/state" || p === "/api/finish") {
        const who = player(req);
        if (!who) return send(res, 401, { error: "signed out" });
        if (req.method === "PUT" && p === "/api/state") {
          await store3.putStates(who.id, await body(req, 12e5));
          return send(res, 200, { ok: true });
        }
        if (req.method === "POST" && p === "/api/finish") return await finish(who, req, res);
      }
      send(res, 404, { error: "not here" });
    } catch (e) {
      const status = e.bad ? 400 : ["DiscordError", "TimeoutError"].includes(e.name) || e.message === "fetch failed" ? 502 : e.status || 500;
      if (status >= 500) log(`${req.method} ${req.url.split("?")[0]}: ${status === 500 ? e.stack : e.message}`);
      if (!res.headersSent) send(res, status, { error: status === 500 ? "something went wrong" : e.message }, status === 413 ? { Connection: "close" } : {});
    }
  });
  server2.requestTimeout = 3e4;
  return server2;
}

// src/server/store.js
import fs3 from "node:fs/promises";
import path3 from "node:path";
var LIMIT = 15e5;
var KEY = /^(ui|(game|score|know)\.([0-9a-z]{1,8}\.)?(easy|medium|hard)\.\d{1,4}(\.r?h?d?a?w?)?)$/;
function store(dir) {
  const cache = /* @__PURE__ */ new Map(), busy = /* @__PURE__ */ new Map();
  const file = (id) => {
    if (!/^[\w-]{1,40}$/.test(id)) throw Error("bad player id");
    return path3.join(dir, "players", id + ".json");
  };
  async function read(id) {
    if (cache.has(id)) return cache.get(id);
    let u = { state: {}, best: {} };
    try {
      u = { ...u, ...JSON.parse(await fs3.readFile(file(id), "utf8")) };
    } catch (e) {
      if (e.code !== "ENOENT") {
        if (!(e instanceof SyntaxError)) throw e;
        await fs3.rename(file(id), file(id) + ".broken-" + Date.now());
      }
    }
    if (!cache.has(id)) cache.set(id, u);
    return cache.get(id);
  }
  const write = (id, u) => save(file(id), u);
  async function save(f, o) {
    const tmp = f + ".new";
    await fs3.mkdir(path3.dirname(f), { recursive: true });
    await fs3.writeFile(tmp, JSON.stringify(o));
    for (let i = 0; ; i++) try {
      await fs3.rename(tmp, f);
      return;
    } catch (e) {
      if (i > 5 || !["EPERM", "EBUSY", "EACCES"].includes(e.code)) throw e;
      await new Promise((r) => setTimeout(r, 60 * (i + 1)));
    }
  }
  function change(id, fn) {
    const run = (busy.get(id) || Promise.resolve()).catch(() => {
    }).then(async () => {
      const u = await read(id), r = await fn(u);
      await write(id, u);
      return r;
    });
    busy.set(id, run);
    run.catch(() => {
    }).finally(() => {
      if (busy.get(id) === run) busy.delete(id);
    });
    return run;
  }
  const boards = /* @__PURE__ */ new Map();
  let boardLine = Promise.resolve();
  const boardFile = (guild, day) => {
    if (!/^\d{1,25}$/.test(guild) || !Number.isInteger(day)) throw Error("bad board");
    return path3.join(dir, "days", guild, day + ".json");
  };
  async function board(guild, day) {
    const f = boardFile(guild, day);
    if (boards.has(f)) return boards.get(f);
    let b = {};
    try {
      b = JSON.parse(await fs3.readFile(f, "utf8"));
    } catch (e) {
      if (e.code !== "ENOENT" && !(e instanceof SyntaxError)) throw e;
    }
    if (!boards.has(f)) {
      if (boards.size > 50) boards.delete(boards.keys().next().value);
      boards.set(f, b);
    }
    return boards.get(f);
  }
  function enter(guild, day, level, id, score) {
    const run = boardLine.catch(() => {
    }).then(async () => {
      const b = await board(guild, day), l = b[level] ??= {};
      if (l[id] && l[id].bank === score.bank && l[id].points >= score.points) return;
      l[id] = score;
      await save(boardFile(guild, day), b);
    });
    boardLine = run;
    run.catch(() => {
    });
    return run;
  }
  return {
    read,
    change,
    board,
    enter,
    states: async (id) => Object.fromEntries(Object.entries((await read(id)).state).map(([k, x]) => [k, x.v])),
    putStates: (id, obj) => change(id, (u) => {
      const now = Date.now();
      for (const [k, v] of Object.entries(obj)) {
        if (!KEY.test(k)) throw Object.assign(Error("unknown key"), { bad: true });
        if (v === null) delete u.state[k];
        else u.state[k] = { v, t: now, n: JSON.stringify(v).length };
      }
      let size = Object.values(u.state).reduce((a, x) => a + x.n, 0);
      for (const [k, x] of Object.entries(u.state).filter(([k2]) => k2.startsWith("game.")).sort((a, b) => a[1].t - b[1].t)) {
        if (size <= LIMIT || x.t === now) break;
        size -= x.n;
        delete u.state[k];
      }
    }),
    settled: () => Promise.allSettled([...busy.values(), boardLine])
  };
}

// src/server/main.js
var here = path4.dirname(fileURLToPath(import.meta.url));
var envFile = path4.join(here, ".env");
if (fs4.existsSync(envFile)) process.loadEnvFile(envFile);
var env = process.env;
var dev = env.DEV === "1";
var stop = (m) => {
  console.error(m);
  process.exit(1);
};
var cfg = {
  dev,
  appId: env.DISCORD_APP_ID?.trim() || "",
  publicKey: env.DISCORD_PUBLIC_KEY?.trim() || "",
  clientSecret: env.DISCORD_CLIENT_SECRET?.trim() || "",
  botToken: env.DISCORD_BOT_TOKEN?.trim() || "",
  port: Number(env.PORT) || 8787,
  host: env.HOST || "127.0.0.1",
  data: path4.resolve(here, env.DATA_DIR || "data"),
  timeZone: env.TIME_ZONE || "America/Los_Angeles",
  web: path4.join(here, "web"),
  assets: path4.join(here, "assets")
};
try {
  dayIn(cfg.timeZone);
} catch {
  stop(`TIME_ZONE "${cfg.timeZone}" isn't a time zone name. Use one like America/Los_Angeles.`);
}
if (dev) {
  cfg.publicKey = cfg.clientSecret = cfg.botToken = "";
  cfg.devKey = randomBytes(16).toString("hex");
} else {
  const missing = [["DISCORD_APP_ID", cfg.appId], ["DISCORD_PUBLIC_KEY", cfg.publicKey], ["DISCORD_CLIENT_SECRET", cfg.clientSecret], ["DISCORD_BOT_TOKEN", cfg.botToken]].filter((x) => !x[1]).map((x) => x[0]);
  if (missing.length) stop(`Missing in ${envFile}: ${missing.join(", ")}. See SETUP.md.`);
  if (!keyFrom(cfg.publicKey)) stop("DISCORD_PUBLIC_KEY should be 64 letters and digits, from General Information in the Developer Portal.");
}
var store2 = store(cfg.data);
var discord2 = dev ? { postPicture(channel, message, png, file) {
  const d = path4.join(cfg.data, "dev-posts");
  fs4.mkdirSync(d, { recursive: true });
  const f = path4.join(d, Date.now() + "-" + file);
  fs4.writeFileSync(f, png);
  console.log("Would post: " + message.content + "\n" + f);
} } : discord(cfg);
var server = app(cfg, { discord: discord2, store: store2 });
server.on("error", (e) => stop(e.code === "EADDRINUSE" ? `Port ${cfg.port} is taken. Set another PORT in .env.` : e.message));
server.listen(cfg.port, cfg.host, async () => {
  console.log(`Steedle is on http://${cfg.host}:${cfg.port}${dev ? " in test mode. Nothing goes to Discord." : ""}`);
  if (dev) return;
  try {
    await discord2.addCommand(COMMAND);
    console.log("The /steedle command is set up.");
  } catch (e) {
    console.error(`Couldn't set up /steedle. ${e.message}. Check DISCORD_APP_ID and DISCORD_BOT_TOKEN, then start again.`);
  }
  try {
    await discord2.dropCommands(OLD_COMMANDS);
  } catch (e) {
    console.error(`Couldn't take down the old commands (${OLD_COMMANDS.join(", ")}). ${e.message}.`);
  }
  console.log(`To add the bot to a server: https://discord.com/oauth2/authorize?client_id=${cfg.appId}&scope=bot+applications.commands&permissions=274877942784`);
});
var closing = false;
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, async () => {
  if (closing) return;
  closing = true;
  server.close();
  await store2.settled();
  process.exit(0);
});
