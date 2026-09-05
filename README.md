# AtlasLootZHCN

A Chinese edition of [AtlasLoot](https://github.com/Otari98/AtlasLoot) for WoW 1.12 (Vanilla / Turtle WoW), built on top of the **current, actively-maintained Otari98 codebase** rather than an old, outdated fork — so it has current dungeon/raid content and fixes, with Chinese item names, craft/enchant names, and (optionally) navigation layered on top.

Item names, loot lists, chat links, tooltips, and search stay Chinese. Navigation (the Menu dropdown and boss/instance page titles) is kept in **English** by default, for easier navigation — see "Mixed English/Chinese mode" below if you'd rather have it in Chinese too.

## Requirements

- This is a drop-in replacement/companion for the English [Otari98/AtlasLoot](https://github.com/Otari98/AtlasLoot) — it is **not** meant to run at the same time as the English edition (they share internal function/frame names and will conflict if both are enabled). Use [AtlasLootSwitcher](https://github.com/mycoursehqazsedc00-boop/AtlasLootSwitcher) to safely switch between the two, or just run one at a time yourself via the character-select AddOns screen.

## Installation

1. Download this repo and place the `AtlasLootZHCN` folder directly inside `Interface\AddOns`.
2. At the character-select screen, click **AddOns** and make sure only one of `AtlasLoot` (English) / `AtlasLootZHCN` is checked — not both.
3. Log in.

If you want to switch back and forth between this and the English edition without manually re-checking boxes every time, install [AtlasLootSwitcher](https://github.com/mycoursehqazsedc00-boop/AtlasLootSwitcher) alongside it.

## Mixed English/Chinese mode

By default this edition shows:
- **English**: the Menu dropdown (Dungeons & Raids / Crafting / profession picker), boss and instance page titles
- **Chinese**: item names, loot lists, chat links, tooltips, search results, craft/enchant names

This is controlled by four small files loaded at specific points (`Locale/locale.menuEN_1.lua`, `locale.itemsCN.lua`, `locale.menuEN_2.lua`, `locale.itemsCN_2.lua`), which flip the active translation locale right before/after `Database/TableRegister.lua` and `Database/Menus.lua` load (the two files that build the English navigation text), while everything else stays on the Chinese locale.

**To make navigation Chinese too:** open `AtlasLootZHCN.toc` and delete the two lines `Locale\locale.menuEN_1.lua` and `Locale\locale.menuEN_2.lua`.

## How this edition was built

1. Started from the current Otari98/AtlasLoot source (not an old fork), so dungeon/raid data is up to date.
2. ~5,700+ verified Chinese item names were matched by **item ID** from an older Chinese fork and transplanted onto the equivalent entries in the current codebase. New content the old fork never had correctly stays in English rather than breaking.
3. **Display-priority bug, found in three separate places:** AtlasLoot normally shows an item's name from the game client's live item cache (`GetItemInfo`) whenever it's cached, and only falls back to its own bundled name for items you've never seen. Since Turtle WoW's server always sends English item names, translated items would silently revert to English the moment you'd looted, inspected, or crafted them. Patched in the main loot-list display, the enchant display, and the craft-recipe display so the addon's own (translatable) name always wins.
4. A fourth, related bug: the craft/enchant name code also checked for an optional external `SpellInfo()` function (from a separate, unrelated addon, if one happens to be installed) and would silently use *that* instead of the translated name if present. Patched to always prefer the addon's own data.
5. The addon's interface text (menus, categories, boss names, tooltips — 2,225+ strings) uses Otari's own current `Locale/locale.cn.lua`, which is normally only activated by the game client's build language. Since Turtle WoW only ships an English client, that switch never flips on its own — this edition forces it on (see "Mixed English/Chinese mode" above for exactly how).
6. A separate, much larger spell/enchant name database (`Database/Spells.lua`, ~18,600 lines) actually powers most crafted/enchanted item names — not the field inside `Database/Crafting.lua` itself. ~1,650 names were merged in from the old fork's equivalent file, and ~1,540 more turned out to already be covered by Otari's own `locale.cn.lua`.
7. Real clickable item links (shift-click into chat, "you need this" crafting messages, etc.) had the same English-override problem, for the same root cause. `Locale/ItemNameOverrides.lua` is a standalone item-ID → Chinese-name lookup table that the link-generating function checks first.
8. 75 core profession/skill-tier/gear-slot terms (Alchemy, Blacksmithing, Apprentice, Journeyman, Helm, Boots, etc.) were added to `locale.cn.lua` directly using standard, established Chinese WoW terminology — these were missing entirely, which is why profession menus initially stayed English even after item names were fixed.

Current item-name translation coverage by category (English shown where no verified Chinese name was available yet):

| Category | Translated |
|---|---|
| Instances (dungeons/raids) | ~73% |
| Sets (tier sets) | ~73% |
| PvP/Battlegrounds | ~58% |
| Factions/Reputation | ~53% |
| World Bosses | ~76% |
| World Events | ~67% |
| Crafting (recipes) | ~90% |
| Craft/enchant item names (`Spells.lua`) | ~99% |

Untranslated entries just show the current English name — nothing is broken or blank, they simply haven't had a verified Chinese name sourced yet (mostly newer Turtle WoW-exclusive content that didn't exist when the source translations were made).

## Contributing missing translations

If you find an item, boss, or menu label still in English:
1. Note its item ID (or spell ID for recipes) and English name.
2. Look it up on a Turtle WoW-specific Chinese database (e.g. `db.turtletail.net` or `https://sss-tw.github.io/Tw-DB-Site/`) for a verified name — please don't guess, since a wrong name next to a real item ID is worse than leaving it in English.
3. Open an issue or PR with the ID → Chinese name pairs.

## Credits

- Item name translations originate from an older Chinese localization of AtlasLoot for Turtle WoW, re-applied onto the current codebase as described above.
- Interface text translations (`Locale/locale.cn.lua`) are from the current [Otari98/AtlasLoot](https://github.com/Otari98/AtlasLoot).
- The merge, bug fixes, and mixed-locale system in this repo are original to this project.

## License

MIT for the original work in this repo. Inherited AtlasLoot code/data retains whatever license/terms the upstream project uses.
