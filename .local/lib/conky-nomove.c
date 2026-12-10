/* conky-nomove: keep the compositor in charge of the conky window position.
 *
 * Conky re-applies its `alignment` position on every redraw (via XMoveWindow),
 * which undoes any manual drag. Preloading this shim for conky only drops its
 * position requests; resizes are untouched, so the widget still sizes itself.
 */
#define _GNU_SOURCE
#include <X11/Xlib.h>

int XMoveWindow(Display *display, Window w, int x, int y) {
    (void)display; (void)w; (void)x; (void)y;
    return 1;
}
