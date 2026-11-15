-- ZHCN PATCH
-- Menus.lua builds the AtlasLoot_HewdropDown navigation tree (the Menu dropdown,
-- Dungeons & Raids / Crafting category picker) using AL[...] calls, same reasoning
-- as locale.menuEN_1.lua for TableRegister.lua. Flip to English just before it loads.
if AtlasLoot and AtlasLoot.L and AtlasLoot.L.SetLocale then
	AtlasLoot.L:SetLocale("enUS")
end
