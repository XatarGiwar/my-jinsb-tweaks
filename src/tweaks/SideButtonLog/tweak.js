// SideButtonLog - records the side button presses SpringBoard receives. It only looks: every hook passes the call on.
// The class and method names come from earlier iOS versions. One that iOS 27 does not have is reported and skipped.
const BUTTON = "SBLockHardwareButton", ACTIONS = "SBLockHardwareButtonActions";
const targets = [
  [BUTTON, "buttonDown:"], [BUTTON, "singlePress:"], [BUTTON, "doublePress:"], [BUTTON, "longPress:"],
  [ACTIONS, "performInitialButtonDownActions"], [ACTIONS, "performInitialButtonUpActions"], [ACTIONS, "performSinglePressAction"],
];
const NEW_PRESS = 1.5;                                  // seconds without an event after which the next one is a new press
let presses = 0, last = 0;

const time = () => { const d = new Date(), p = (n, w) => String(n).padStart(w, "0"); return `${p(d.getHours(), 2)}:${p(d.getMinutes(), 2)}:${p(d.getSeconds(), 2)}.${p(d.getMilliseconds(), 3)}`; };

// What SpringBoard says about the display, as raw values. Only getters this iOS has are asked, found once at start.
let light = null, getters = [];
function findDisplay() {
  const c = cls("SBBacklightController");
  light = c && c.respondsToSelector_("sharedInstance") ? c.sharedInstance() : null;
  if (light) getters = ["screenIsOn", "screenIsDim", "backlightState"].filter(g => light.respondsToSelector_(g));
  log("display getters:", getters.join(", ") || "none found");
}
function display() {
  try { return getters.map(g => `${g}=${light.call(g)}`).join(" ") || "unknown"; } catch (e) { return "not read: " + e; }
}

function seen(name) {
  const now = Date.now(), fresh = now - last > NEW_PRESS * 1000;
  last = now;
  if (!fresh) { log(`${time()}   ${name}`); return; }
  const n = ++presses, before = display();
  log(`${time()} PRESS ${n} ${name} | before: ${before}`);
  after(1, () => log(`${time()} PRESS ${n} one second later: ${display()}`));
}

function listMethods() {
  for (const name of [BUTTON, ACTIONS]) {
    const c = cls(name);
    if (!c) { log("no class", name); continue; }
    const lines = String(c._shortMethodDescription()).split("\n").map(s => s.trim()).filter(s => /press|button|wake/i.test(s));
    log(`${name}: ${lines.length} methods`);
    for (const line of lines) log("  " + line);
  }
}

try { findDisplay(); } catch (e) { log("display: " + e); }
let hooked = 0;
for (const [c, sel] of targets) {
  if (hook(c, sel, (self, orig, ...args) => { try { seen(sel); } catch (e) { log("not logged: " + e); } return orig(...args); })) hooked++;
}
log(hooked ? `ready: ${hooked} of ${targets.length} methods hooked` : "NOT READY: none of the methods exist on this iOS; send the method list above or below");
try { if (pref("methods")) listMethods(); } catch (e) { log("method list: " + e); }
