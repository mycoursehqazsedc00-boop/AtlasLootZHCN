-- ZHCN PATCH
-- Everything after Menus.lua (tooltips, chat messages, search, WishList) calls AL[...]
-- dynamically at runtime rather than baking it in at load time, so whatever locale is
-- active when the player actually triggers them is what shows. Flip back to zhCN here
-- so all of that stays Chinese, matching the item database, while only the navigation
-- (TableRegister.lua page titles, Menus.lua dropdown) stays English.
if AtlasLoot and AtlasLoot.L and AtlasLoot.L.SetLocale then
	AtlasLoot.L:SetLocale("zhCN")
end
