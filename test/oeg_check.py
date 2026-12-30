"""For test/oeg.test.js: reads {"root": OEG folder, "horses": [genotype, ...]} on stdin and prints, for each horse, what the
reference reader says: pigment state, every locus's outcome and state (grown and newborn), and the colour name."""
import json, os, sys
job = json.load(sys.stdin)
sys.path.insert(0, os.path.join(job["root"], "apis", "python"))  # run with -I, so only this path is added
from open_equine_genetics import Database
db = Database.load(job["root"])
out = []
for g in job["horses"]:
    g = {k: tuple(v) for k, v in g.items()}
    if job.get("complete"):
        g = db.complete(g)
    p = db.pigment_state(g)
    row = {"pigment": [p.eumelanin, p.pheomelanin], "name": db.colour_name(g), "loci": {}}
    for newborn in (False, True):
        for l, o in db.outcomes(g, newborn).items():
            if o is not None:
                row["loci"].setdefault(l, []).append([o.phenotype.id if o.phenotype else None, o.state, o.carried.id if o.carried else None, o.hidden_by, o.viable])
    out.append(row)
sys.stdout.buffer.write(json.dumps(out).encode("utf-8"))
