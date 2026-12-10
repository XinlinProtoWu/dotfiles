#!/usr/bin/env node
// dots: run the unbundled dist entry so the patched interactive-mode directory
// (fairy-eye startup screen) is what actually executes. The stock bundle embeds
// its own copy of dist/modes/interactive and ignores those files.
import { enableCompileCache } from "node:module";

enableCompileCache();
import("../cli.js");
