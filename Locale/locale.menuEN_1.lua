-- ZHCN PATCH
-- TableRegister.lua builds AtlasLoot_TableNames using AL[...] calls, which bake in
-- whatever locale is active AT LOAD TIME. This table drives boss/instance page
-- titles - navigational text the user wants kept in English for ease of use, even
-- though most actual item names stay Chinese. Flip to English just before it loads.
if AtlasLoot and AtlasLoot.L and AtlasLoot.L.SetLocale then
	AtlasLoot.L:SetLocale("enUS")
end
