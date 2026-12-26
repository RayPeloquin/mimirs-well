# Periodic Table of Architecture • exploratory methods
[Read the pilot and use the chamber](https://raypeloquin.github.io/mimirs-well/architecture.html)

Run these scripts in a disposable copy of this directory with Python 3.11+, assertions enabled. They write local CSV or JSON files, replacing previous run outputs with the same names. Keep the repository catalog.json one directory above. The source catalog for the original 206 eligible records was e62472274545299e6f0c086056d88ab1d79cf338. A newer catalog may change the lexical screen.

- python separate.py generates 363 material balances, 121 label and routing combinations and 16 signal cases. The sum is exact by construction. The test signals are known to the scorer.
- python actuate.py requires NumPy. It reproduces the SKEPTIC-1 ideal model with 63 settings and seven controls. This says nothing about hardware precision.
- python store.py generates 162 stock cases and eight digital examples. The ledger does not control delivery in the model.
- python crash.py and python access.py require Linux. These intentionally terminate only their disposable child writers in temporary directories. They test interrupted updates and subsequent reads after process termination. They do not test power loss or system security. The reader compares with known expected objects. The 64 access decisions in crash.py are simulations, while access.py performs six fresh-process lookups. A correct refusal is not evidence of lost data.

The direction ledger is editorial. Duplicated fixture checks across a small set of patterns do not demonstrate interoperability. The Court ratings, sample limitations and scope prediction results are reported in the article. The five AI systems were not independent human reviewers. This folder reproduces the three candidate demonstrations only.
