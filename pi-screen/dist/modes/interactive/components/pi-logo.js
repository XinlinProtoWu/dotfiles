import { backgroundAnsi, foregroundAnsi, isAppleTerminalSession, rgbColor } from "@earendil-works/pi-tui";
import { theme } from "../theme/theme.js";
// Fairy-eye palette sampled to match the deep cobalt, cyan, and blue-white reference artwork.
const LID = rgbColor(25, 33, 105);
const CASING = rgbColor(32, 51, 162);
const SEAM = rgbColor(37, 63, 192);
const GLOW = rgbColor(43, 82, 222);
const OUTER_GLOW = rgbColor(42, 73, 125);
const RIM = rgbColor(157, 220, 250);
const CYAN = rgbColor(45, 157, 216);
const IRIS_DARK = rgbColor(28, 108, 177);
const IRIS_LIGHT = rgbColor(94, 196, 235);
const SCLERA = rgbColor(239, 248, 255);
const SCLERA_SHADE = rgbColor(167, 201, 231);
const PUPIL = rgbColor(27, 39, 105);
const HIGHLIGHT = rgbColor(250, 253, 255);
const RESET = "\x1b[0m";
const COLOR_BY_CELL = {
    L: LID,
    N: CASING,
    B: SEAM,
    G: GLOW,
    g: OUTER_GLOW,
    R: RIM,
    C: CYAN,
    I: IRIS_DARK,
    i: IRIS_LIGHT,
    W: SCLERA,
    S: SCLERA_SHADE,
    P: PUPIL,
    H: HIGHLIGHT,
};
const GRID_SIZE = 48;
const CENTER = (GRID_SIZE - 1) / 2;
const distance = (x, y, cx = CENTER, cy = CENTER) => Math.hypot(x - cx, y - cy);
/**
 * Draw one 48x48 pixel-art pose. The four poses follow the reference sheet: fully open, angry
 * half-squint looking left, the same squint looking right, then a slightly wider angry look ahead.
 */
function createEyeFrame(pose) {
    const gazeX = pose === "left" ? -3 : pose === "right" ? 3 : 0;
    const irisY = CENTER + 0.8;
    const squint = pose === "left" || pose === "right";
    const lidBase = squint ? CENTER + 3.5 : CENTER - 1;
    const lidCurve = squint ? 2.5 : 3.2;
    const rows = [];
    for (let y = 0; y < GRID_SIZE; y++) {
        let row = "";
        for (let x = 0; x < GRID_SIZE; x++) {
            const dx = x - CENTER;
            const dy = y - CENTER;
            const r = Math.hypot(dx, dy);
            let cell = ".";
            // Cobalt casing, electric-blue inner glow, and the fine ice-blue outer rim.
            if (r <= 23.3) {
                if (r > 22.1)
                    cell = "g";
                else if (r > 21)
                    cell = "R";
                else if (r > 19.7)
                    cell = "G";
                else if (r > 18.7)
                    cell = "B";
                else
                    cell = "N";
            }
            // Dark recessed corners behind the eyeball, as in the reference casing.
            if (r < 19.2 && r > 14.2 && Math.abs(dx) > 10.5 && Math.abs(dy) > 9.5) {
                cell = "L";
            }
            // Blue-white eyeball with a cool shaded crescent around its upper half.
            if (r < 16) {
                cell = "B";
            }
            if (r < 15) {
                cell = "W";
                if (r > 11.8 && r < 14.5 && y < CENTER + 5)
                    cell = "S";
            }
            // The gaze moves, while the specular highlights stay fixed on the eyeball.
            const irisDistance = distance(x, y, CENTER + gazeX, irisY);
            if (r < 15 && irisDistance < 8.2)
                cell = "S";
            if (r < 15 && irisDistance < 7.2) {
                cell = y > irisY + 1.8 ? "i" : "I";
                if (irisDistance < 5.7)
                    cell = "C";
                if (irisDistance < 4.2)
                    cell = "P";
            }
            if (r < 15) {
                const mainGlint = distance(x, y, CENTER + 5.7, CENTER + 5) < 3.3
                    && distance(x, y, CENTER + 4.1, CENTER + 3.3) > 2.8;
                const smallGlint = distance(x, y, CENTER + 7.4, CENTER + 0.8) < 1.6;
                if (mainGlint || smallGlint)
                    cell = "H";
            }
            // A smooth, slightly arched upper lid creates the angry expression without a blink frame.
            if (pose !== "open" && r < 19.2) {
                const edge = lidBase - lidCurve * Math.pow(Math.min(1, Math.abs(dx) / 19), 1.5);
                if (y < edge)
                    cell = "L";
            }
            row += cell;
        }
        rows.push(row);
    }
    return rows;
}
const FAIRY_EYE_FRAMES = ["open", "left", "right", "forward"].map(createEyeFrame);
function renderFrame(rows) {
    const mode = theme.getColorMode();
    const fg = (color) => foregroundAnsi(color, mode);
    const bg = (color) => backgroundAnsi(color, mode);
    const lines = [];
    for (let y = 0; y < rows.length; y += 2) {
        const top = rows[y];
        const bottom = y + 1 < rows.length ? rows[y + 1] : null;
        let line = "";
        for (let x = 0; x < top.length; x++) {
            const topCell = COLOR_BY_CELL[top[x]];
            const bottomCell = bottom ? COLOR_BY_CELL[bottom[x]] : undefined;
            if (!topCell && !bottomCell) {
                line += " ";
            }
            else if (!topCell) {
                line += `${fg(bottomCell)}▄${RESET}`;
            }
            else if (!bottomCell) {
                line += `${fg(topCell)}▀${RESET}`;
            }
            else if (top[x] === bottom[x]) {
                line += `${fg(topCell)}█${RESET}`;
            }
            else {
                line += `${fg(topCell)}${bg(bottomCell)}▀${RESET}`;
            }
        }
        lines.push(line);
    }
    return lines;
}
/** Number of poses in the startup-eye animation. */
export const FAIRY_EYE_FRAME_COUNT = FAIRY_EYE_FRAMES.length;
/** Width of the logo in terminal columns (every frame is the same grid). */
export const FAIRY_EYE_WIDTH = GRID_SIZE;
/**
 * The Fairy eye logo, 48 cells wide and 24 lines tall. Frame 0 is wide open, frames 1 and 2 are
 * angry half-squints looking left and right, and frame 3 opens slightly while looking forward.
 */
export function piLogoLines(frameIndex = 0) {
    const index = Math.max(0, Math.min(FAIRY_EYE_FRAMES.length - 1, Math.floor(frameIndex) || 0));
    return renderFrame(FAIRY_EYE_FRAMES[index]);
}
/** Full logo as a single multi-line string for Text components. */
export function piLogoText(frameIndex = 0) {
    return piLogoLines(frameIndex).join("\n");
}
/**
 * Whether the terminal renders the half-block logo correctly. Apple Terminal draws gaps between
 * rows and misaligns the half blocks, so it gets the text wordmark instead.
 */
export function supportsPiLogo() {
    return !isAppleTerminalSession();
}
/** Text fallback for the logo: "Fairy" with the eye's cyan. */
export function piWordmark() {
    const mode = theme.getColorMode();
    return `${foregroundAnsi(CYAN, mode)}Fairy${RESET}`;
}
//# sourceMappingURL=pi-logo.js.map
