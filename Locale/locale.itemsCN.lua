-- ZHCN PATCH
-- Spells.lua contains AL[...]-routed craft/enchant item names (not navigation text),
-- which should stay Chinese like the rest of the item database. Flip back to zhCN
-- just before it loads, sandwiched between the two navigation files (TableRegister.lua,
-- Menus.lua) that need to stay in English.
if AtlasLoot and AtlasLoot.L and AtlasLoot.L.SetLocale then
	AtlasLoot.L:SetLocale("zhCN")
end
