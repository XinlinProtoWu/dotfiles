-- Per-machine Hyprland overrides, loaded last by hyprland.lua.
-- Keep only things that are true for THIS machine (monitor names,
-- wallpapers, input devices, scaling...). `dots push` files this
-- under profiles/<hostname>/ so other machines are unaffected.

-- Built-in 4K panel (eDP-1, Samsung 3840x2160).
-- "highrr" picks the native resolution; `scale` controls UI size.
-- 1.333 was too small on this panel, so raise it to 2 (1920x1080 logical).
hl.monitor({
	output = "eDP-1",
	mode = "highrr",
	position = "auto",
	scale = 2,
	bitdepth = 10,
})
