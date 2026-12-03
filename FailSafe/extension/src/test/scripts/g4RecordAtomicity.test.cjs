"use strict";
// Stable CI entrypoint: register the original cases, TSA ownership regressions and production-entrypoint cases.
require("./g4RecordAtomicity.part1.cjs");
require("./g4RecordAtomicity.part2.cjs");
require("./g4RecordAtomicity.part3.cjs");
require("./g4TsaOwnership.test.cjs");
require("./g4RecordEntrypoints.cjs");
