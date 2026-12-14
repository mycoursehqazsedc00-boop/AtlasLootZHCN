#!/usr/bin/env node
/**
 * sync_atlasloot_zhcn.js
 *
 * Automated synchronization and localization tool for AtlasLoot (EN) -> AtlasLootZHCN (CN)
 * and WoWTranslate_ItemData.lua.
 *
 * Usage:
 *   node sync_atlasloot_zhcn.js           # Sync codebase + databases using local + cached translations
 *   node sync_atlasloot_zhcn.js --fetch   # Also fetch target/missing item & spell names from https://database.capycraft.io/
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const CN_DIR = __dirname;
const ADDON_DIR = path.resolve(CN_DIR, '..');
const EN_DIR = path.join(ADDON_DIR, 'AtlasLoot');
const WT_DIR = path.join(ADDON_DIR, 'WoWTranslate');
const WOWTRANSLATE_ITEMS_PATH = path.join(WT_DIR, 'WoWTranslate_ItemData.lua');
const CACHE_JSON_PATH = path.join(CN_DIR, 'Locale', 'capycraft_cache.json');

const DO_FETCH = process.argv.includes('--fetch');

// ============================================================================
// 1. Official Chinese Translations from https://database.capycraft.io/
// ============================================================================

const SEED_ITEMS = {
  16: '图样：崇高领主甲胄',
  24: '公式：附魔护腕 - 敏捷',
  31: '公式：附魔靴子 - 次级智力',
  64: '火链披肩',
  69: '图样：龙喉护甲片',
  70: '设计图：钢带扣',
  71: '设计图：金带扣',
  74: '图样：龙喉手套',
  75: '图样：暴掠手套',
  83: '配方：急速生长药剂',
  104: '设计图：黑铁带扣',
  106: '减速套索',
  110: '绕窟寒缚者',
  114: '简易鱼饵',
  116: '束缚腰带',
  125: '香辣鱼饵',
  126: '海乐之戒',
  133: '美味鱼饵',
  134: '霜鬃战靴',
  145: '高级鱼饵',
  150: '部族战装手套',
  157: '雪寒之盾',
  162: '冰霜斗篷',
  184: '奥博卡之斧',
  197: '兽王背心',
  205: '寒霜先知匕首',
  213: '冰缝护腕',
  241: '风冠长裤',
  950: '风暴亡灵马',
  2189: '蛇鳞披风',
  2190: '蛇群长袍',
  2633: '密林药剂',
  2770: '铜矿石',
  2771: '锡矿石',
  2772: '铁矿石',
  2775: '银矿石',
  2776: '金矿石',
  3340: '火岩矿石',
  3858: '秘银矿石',
  4278: '次级血石矿',
  5235: '插槽护腕',
  5833: '精铁矿石',
  5976: '公会战袍',
  6243: '绿色毛纺长袍',
  7911: '真银矿石',
  9338: '鱼人眼球串珠',
  9496: '祭司魔杖',
  10620: '瑟银矿石',
  12862: '火刃魔典',
  17041: '炽热的平底锅',
  17142: '污染者碎片',
  18329: '急速秘药',
  18330: '专注秘药',
  18331: '防护秘药',
  18422: '奥妮克希亚的头颅(部落)',
  19002: '奈法利安的头颅(部落)',
  29980: '破损的石匠兄弟会印戒',
  30005: '骑乘沼泽鳄',
  30017: '奥妮克希亚幼龙',
  33000: '预言宝冠',
  33001: '预言护肩',
  33002: '预言长袍',
  33003: '预言护腕',
  33004: '预言护手',
  33005: '预言腰带',
  33006: '预言短裤',
  33007: '预言长靴',
  33008: '卓越宝冠',
  33009: '卓越护肩',
  33010: '卓越长袍',
  33011: '卓越护腕',
  33012: '卓越护手',
  33013: '卓越束腰',
  33014: '卓越长裤',
  33015: '卓越便鞋',
  33016: '神谕者的头冠',
  33017: '神谕者的肩甲',
  33018: '神谕者的法袍',
  33019: '神谕者的护腿',
  33020: '神谕者的软鞋',
  33021: '神圣风角手套',
  33022: '风蛇锁甲',
  33023: '曲鳞指环',
  33024: '阿格图斯之牙',
  33025: '黑风突袭弓',
  33026: '神圣风角护肩',
  33027: '猎手角饰',
  33028: '长猎斧',
  33029: '神圣风角长靴',
  33030: '沃尔塔卢斯之手',
  33031: '雷霆长矛',
  33032: '光亮皮腕',
  33033: '完型之靴',
  33035: '神圣风角长裤',
  33037: '神圣风角法袍',
  33038: '骨语法杖',
  33040: '芦编肩甲',
  33041: '死亡图腾圣物',
  33042: '神圣风角头饰',
  33043: '黑风面罩',
  33044: '长老印戒',
  33045: '黑风图腾之柱',
  33046: '峡谷壁垒',
  33047: '贰魄，酋长裁断',
  33048: '风角之心',
  33082: '唤血斩首者',
  33123: '破碎大地指环',
  33124: '守望者护腕',
  33125: '熔岩暴怒护腰',
  33126: '飓风锁甲',
  33127: '灵魂导师裹手',
  33128: '狼歌兜帽',
  33129: '先知披风',
  33130: '轰鸣大地怒爪',
  33131: '狂怒踏靴',
  33132: '静默流淌图腾',
  33133: '大地之环战袍',
  33134: '设计图：大地坚守壁垒',
  33135: '大地坚守壁垒',
  33136: '裂隙行者兜帽',
  33137: '星翔羽绒胸甲',
  33138: '德莱尼水晶匕首',
  33139: '德莱尼水晶之剑',
  33140: '德莱尼水晶重锤',
  33141: '德莱尼水晶长弓',
  33142: '德莱尼水晶节杖',
  33143: '德莱尼水晶项链',
  33144: '公式：裂隙之泪',
  33145: '结构图：棱晶瞄准镜',
  33146: '棱晶瞄准镜',
  33147: '暮伽，午夜之星',
  33148: '安彤，梦想天生',
  33177: '德莱尼战鼓',
  33178: '水晶编织披风',
  33333: '熊怪医疗护手',
  33369: '简易草药袋',
  33370: '便利口粮袋',
  33371: '钓鱼袋',
  33372: '剥皮者背包',
  33373: '铆钉口粮袋',
  33374: '厚口粮袋',
  33375: '矿工背包',
  33376: '草药师背包',
  33377: '渔夫背包',
  33378: '剥皮者手提袋',
  33379: '冷藏口粮袋',
  33879: '游击队员的双刃刀',
  33880: '游击队员的战斗重锤',
  33881: '战略家的破坏者',
  33882: '游击队员的碎灵斧',
  33883: '战略家的法杖',
  33884: '游击队员的战刃',
  33885: '游击队员的纹章盾',
  33886: '游击队员的长剑',
  33887: '游击队员的惩罚者',
  33888: '游击队员的手斧',
  33889: '游击队员的左手刃',
  33890: '游击队员的右手刃',
  33891: '医师的战锤',
  33892: '游击队员的敏锐之刃',
  33893: '游击队员的匕首',
  33894: '战略家的法师之刃',
  33895: '战略家的力量之书',
  33896: '医师的恢复之书',
  33897: '游击队员的手持火炮',
  33898: '游击队员的连弩',
  33899: '游击队员的硬弓',
  33900: '游击队员的巨剑',
  33901: '游击队员的粉碎之锤',
  33902: '战略家的毁灭之锤',
  33903: '游击队员的战斧',
  33904: '战略家的作战法杖',
  33905: '游击队员的赶猪棒',
  33906: '游击队员的墙盾',
  33907: '游击队员的刃剑',
  33908: '游击队员的战锤',
  33909: '游击队员的利斧',
  33910: '游击队员的左爪',
  33911: '游击队员的右爪',
  33912: '医师的战斗钉锤',
  33913: '游击队员的迅捷之刃',
  33914: '游击队员的利刃',
  33915: '战略家的法术之刃',
  33916: '战略家的毁灭宝典',
  33917: '医师的治愈之书',
  33918: '游击队员的火枪',
  33919: '游击队员的重弩',
  33920: '游击队员的弯弓',
  35001: '战地束缚指环',
  35002: '战地反抗指环',
  35003: '战地宁静指环',
  35004: '战地精准指环',
  35005: '权威印记',
  35006: '战地冲锋者徽记',
  35007: '战地守卫者徽记',
  35009: '征战者腰带',
  35010: '征战者腰带',
  35011: '征战者腰带',
  35012: '征战者腰带',
  35013: '征战者腰带',
  35014: '征战者腰带',
  36701: '燃油炊具',
  37009: '穴织幼蛛',
  37071: '牙牙',
  37072: '腭卵石',
  41558: '熔渣粘合剂',
  41559: '岩石雕刻者',
  41560: '页岩护符',
  41561: '永恒灼烧之焰',
  41562: '焰鳞长矛',
  41563: '焰鞭之靴',
  41564: '灰烬之爪',
  41565: '龙之疯狂斗篷',
  41566: '织网大师之戒',
  41567: '洞岩践踏者',
  41568: '托尔康的腰带',
  41569: '破烂的兽人披肩',
  41570: '耐斯拉卡神像',
  41571: '暗笑之爪',
  41572: '孤峰的项圈',
  41573: '藓皮长裤',
  41574: '豺狼人战斗手套',
  41575: '豺狼人护腕',
  41578: '护火者长袍',
  41579: '火焰束缚腰带',
  41580: '乌多尔的坠饰',
  41581: '阿尔萨兹的灾祸',
  41673: '克劳福德苹果塔',
  41711: '科尔拉格·末日之歌的信件',
  41719: '石链护腿',
  41720: '织地者短裙',
  41721: '古老部落堡垒',
  41722: '岩语者护腕',
  41723: '束缚短棍',
  41724: '龙喉护肩',
  41725: '龙喉战弓',
  41726: '奴隶主手套',
  41727: '黑心护甲',
  41797: '尤索克的坠饰',
  41829: '孤峰的头颅',
  41834: '穴织女王的毒囊',
  41841: '黑心的头颅',
  41845: '解放者阿尔戈拉斯',
  41846: '烬喉护腿',
  41847: '酋长权杖',
  41848: '龙思戒指',
  41853: '被污染的荆棘之心',
  41857: '巴洛印戒',
  41874: '阿尔戈隆碎片',
  41895: '恶魔之魂碎片',
  41921: '巴洛之冠',
  41926: '麦塞拉克斯之心',
  41937: '巴洛印戒',
  41938: '蚀刻玩具剑',
  41939: '破碎的血石吊坠',
  41940: '成功贸易概要',
  41942: '亚瑟的灵魂碎片',
  41981: '科尔拉格·末日之歌的信件',
  42089: '粗糙短杖',
  42090: '粗糙砍刀',
  42091: '粗糙手斧',
  42092: '粗糙猎弓',
  42093: '铜制灯笼',
  42094: '简易小刀',
  42095: '园艺护手',
  42096: '粗制鱼竿',
  42097: '狩猎标枪',
  42098: '园艺扫帚',
  42099: '橡木弓',
  42100: '园艺草叉',
  42101: '鱼人鳞片外套',
  42102: '结实的手杖',
  42103: '结实的小刀',
  42104: '结实的短剑',
  42105: '可靠的鱼竿',
  42106: '小厨师帽',
  42107: '寻宝罗盘',
  42108: '锋利的砍刀',
  42109: '铁长矛',
  42110: '强化鱼竿',
  42111: '水行靴',
  42112: '锋利的割草镰刀',
  42113: '紧扣冬日斗篷',
  42114: '光滑的松木弓',
  42115: '斩藤斧',
  42116: '登山杖',
  42117: '树斧',
  42118: '遮阳帽',
  42119: '反曲弓',
  42120: '重型砍刀',
  42121: '瑟银锋利砍刀',
  42122: '瑟银长矛',
  42123: '精致鱼竿',
  42124: '锋利剥皮刀',
  42125: '治疗药膏',
  42126: '强效治疗药膏',
  42127: '优质治疗药膏',
  42128: '稳定治疗药膏',
  42129: '特效治疗药膏',
  42130: '香辣浆果',
  42131: '醇香浆果',
  42132: '投网',
  42149: '一捆树枝',
  42150: '一捆亮木',
  42151: '一捆影木',
  42152: '一捆热带木',
  42153: '一捆星木',
  42154: '结实的网',
  42155: '营养口粮',
  42156: '应急降落伞',
  42163: '鱿鱼鳗串',
  42169: '爆裂魔力碎片',
  42198: '亮木箭',
  42199: '影木箭',
  42200: '光滑铁羽箭',
  42201: '星羽箭',
  42202: '魔化瑟银弹',
  42203: '仪祭带扣',
  42204: '恐怖图腾护腕',
  42205: '科多之心项链',
  42229: '简易弹弓',
  42230: '高级伪装',
  42231: '灵巧精准之镰',
  42232: '勘察员的放大镜',
  42233: '弱效治疗药膏',
  42275: '峡谷皮手套',
  42276: '云雾缭绕长裙',
  42277: '鹰羽头冠',
  42294: '坚固矿工袋',
  42295: '蠕动的触手',
  42300: '完美无瑕的豹皮',
  42306: '腐化的乌索尔之皮',
  42307: '符文源质钥匙',
  42328: '弹簧夹',
  42329: '黑口鱼夹',
  42330: '火鳞鱼夹',
  42331: '石鳞鱼夹',
  50256: '残破不堪的剑',
  50749: '蓝图：灵巧精准之镰',
  50750: '蓝图：勘察员的放大镜',
  50800: '荆刺腰带',
  55033: '秘法羽毛头饰',
  55034: '格瑞姆巴托巡山护肩',
  55035: '被丢弃的部落图腾',
  55036: '博学者护腕',
  55037: '狮鹫驯兽长杖',
  55038: '陨落英雄赞歌',
  55039: '神射手之靴',
  55040: '天幕披风',
  55041: '蛮锤风暴召唤者',
  55044: '公式：附魔靴子-特效智力',
  55045: '配方：强效冰霜之力药剂',
  55047: '配方：强效奥术之力药剂',
  55049: '图样：灌注精华手套',
  55051: '图样：观星者法袍',
  55052: '观星者法袍',
  55053: '图样：棱光鳞甲头盔',
  55055: '图样：贵族编织斗篷',
  55056: '贵族编织斗篷',
  55057: '设计图：铭文板甲护腿',
  55059: '图鉴：辛德拉长老的高贵法杖',
  55248: '附魔宝石油',
  55512: '遗忘皮肩',
  56084: '远古神像的中段',
  58039: '穴织女王之牙',
  58040: '穴织护腕',
  58041: '尖牙蜘蛛精华',
  58042: '毒液之触手套',
  58043: '洞穴丝绸长裤',
  58044: '矮人仪式法杖',
  58045: '远古腿甲',
  58046: '加洛拉兹壁垒',
  58047: '先祖之握',
  58089: '荆棘鞭枝魔杖',
  58090: '扭动生长的种子',
  58091: '荆棘林地神像',
  58092: '勇士的沙盔',
  58093: '法拉基狂热者圣契',
  58094: '拉扎尔的镀金弯刀',
  58095: '沙诞护符',
  58099: '龙喉头盔',
  58102: '龙喉壁垒',
  58103: '龙焰腰带',
  58104: '熔痕披风',
  58105: '先驱者束腕',
  58106: '煤尘工人皮衣',
  58107: '先祖智慧',
  58108: '龙皮手套',
  58109: '火龙之戒',
  58110: '深渊灯盔',
  58111: '龙喉胸甲',
  58113: '龙喉护腕',
  58114: '龙喉护腿',
  58115: '龙喉胫甲',
  58116: '染血的獠牙之刃',
  58117: '血缚之杖',
  58118: '仪式伤痕腰带',
  58119: '血缚护腕',
  58120: '暗影低语兜帽',
  58121: '腐潮图腾',
  58122: '邪恶仪式护腕',
  58123: '魔蹄铁靴',
  58130: '食人者利斧',
  58131: '暴掠腰带',
  58132: '贪婪腰带',
  58133: '侍女手镯',
  58134: '暴掠手套',
  58135: '疯狂低语匕首',
  58136: '暗纹披风',
  58137: '虚空残枝魔杖',
  58138: '图书管理员百科全书',
  58139: '道德圣契',
  58140: '破损的金边单片眼镜',
  58141: '静默之靴',
  58142: '公爵长袍',
  58143: '卡尔比的遗产',
  58144: '范德护腿',
  58145: '光之典籍',
  58146: '潮汐图腾',
  58147: '暴掠衬肩',
  58148: '未知之靴',
  58149: '屈从之戒',
  58150: '死亡边缘之刃',
  58151: '盐渍罗盘',
  58152: '黑色坚韧斗篷',
  58153: '破碎灵魂之戒',
  58172: '野猪人督军的刺脊',
  58173: '棘皮手套',
  58174: '腐根图腾',
  58175: '拉卡梅格的血蚀塑像',
  58176: '暴掠兜帽',
  58177: '暴掠长袍',
  58178: '暴掠之靴',
  58179: '传播神像',
  58180: '麦塞拉克斯之核',
  58181: '真菌项链',
  58182: '锈蚀船锚',
  58183: '征服之杖',
  58184: '顺从镣铐',
  58185: '血雾藤蔓之戒',
  58186: '压迫头环',
  58187: '原始皮肩',
  58188: '远古之咬',
  58189: '遗忘长裤',
  58190: '刺皮斗篷',
  58191: '共享秘密之鞭',
  58192: '黑暗欲望背心',
  58193: '恶魔毛发长弓',
  58194: '虚空碎片利斧',
  58195: '微型指环',
  58196: '血腥年鉴',
  58197: '北风守卫护腿',
  58198: '拆解钩刃',
  58199: '丹塔格之骨',
  58200: '旁观者之眼',
  58201: '信徒斗篷',
  58202: '扭曲恶魔水晶',
  58203: '翻腾瘴气锁甲',
  58204: '遗忘共鸣之靴',
  58216: '汉瑟尔之锤',
  58217: '监视照明火把',
  58218: '浸满烟灰的腰带',
  58219: '熔鳞镣铐',
  58220: '魔像踏靴',
  58221: '觅火者项链',
  58222: '瑟银兄弟会之戒',
  58223: '熔火淬火手套',
  58224: '流火斗篷',
  58225: '纯净之刃',
  58226: '决心兜帽',
  58227: '活力指轮',
  58228: '救赎者护腿',
  58229: '圣职者手套',
  58230: '瘟疫行者之靴',
  58231: '虚怀若谷',
  58232: '恶魔克星',
  58233: '神圣决心壁垒',
  58251: '卓越护腕',
  58252: '聚结战靴',
  58253: '宣读者魔杖',
  58254: '微型星盘',
  58255: '水晶肩甲',
  58256: '艾德雷萨尔指环',
  58257: '贵族开信刀',
  58258: '皇家卫队链甲斗篷',
  58259: '艾德雷斯顾问长裤',
  58276: '孤魂船壳',
  58294: '孢子利爪',
  58295: '邪触之冠',
  58296: '软泥行进之靴',
  58297: '心灵洞悉束带',
  58298: '遗忘深渊之眼',
  58299: '祈求者的镂空衬肩',
  58300: '低语碎片之戒',
  58301: '影缚印记',
  61014: '时空畸体',
  61369: '拉文郡战袍',
  61376: '格雷迈恩护手',
  61377: '格雷迈恩马靴',
  61378: '格雷迈恩腿甲',
  61379: '格雷迈恩臂甲',
  68513: '浆果炸肉腿',
  69170: '长牙野猪',
  70104: '图鉴：黄水晶宝石坠饰',
  70153: '设计图：法拉基祭祀图腾',
  70186: '图鉴：黑石铁夹',
  70242: '图鉴：科多之心项链',
  70243: '图样：恐怖图腾护腕',
  70244: '设计图：仪祭带扣',
  80006: '奥术元素',
  80111: '灰烬外套',
  80187: '不朽守护者战袍',
  80301: '塞纳里奥议会战袍',
  81225: '暴风城装甲战马',
  81289: '达拉然战袍',
  83005: '完美黑曜石碎片',
  83546: '图样：翡翠梦境者护胸',
  91796: '配方：转化元素之土',
  91797: '配方：转化元素之水',
  92020: '克拉科拉之嗣',
  93223: '简易青铜太刀',
};

const SEED_ENCHANTS = {
  44: '附魔护腕 - 敏捷',
  48: '附魔靴子 - 次级智力',
  7418: '附魔护腕 - 初级生命',
  7420: '附魔胸甲 - 初级生命',
  7421: '符文铜棒',
  7426: '附魔胸甲 - 初级吸收',
  7428: '附魔护腕 - 初级偏斜',
  7443: '附魔胸甲 - 初级法力',
  7454: '附魔披风 - 初级抗性',
  7457: '附魔护腕 - 初级耐力',
  7745: '附魔双手武器 - 初级冲击',
  7748: '附魔胸甲 - 次级生命',
  7766: '附魔护腕 - 初级精神',
  7771: '附魔披风 - 初级防护',
  7776: '附魔胸甲 - 次级法力',
  7779: '附魔护腕 - 初级敏捷',
  7782: '附魔护腕 - 初级力量',
  7786: '附魔武器 - 初级屠兽',
  7788: '附魔武器 - 初级攻击',
  7793: '附魔双手武器 - 次级智力',
  7795: '符文银棒',
  7857: '附魔胸甲 - 生命',
  7859: '附魔护腕 - 次级精神',
  7861: '附魔披风 - 次级火焰抗性',
  7863: '附魔靴子 - 初级耐力',
  7867: '附魔靴子 - 初级敏捷',
  13378: '附魔盾牌 - 初级耐力',
  13380: '附魔双手武器 - 次级精神',
  13419: '附魔披风 - 初级敏捷',
  13421: '附魔披风 - 次级防护',
  13464: '附魔盾牌 - 次级防护',
  13485: '附魔盾牌 - 次级精神',
  13501: '附魔护腕 - 次级耐力',
  13503: '附魔武器 - 次级攻击',
  13522: '附魔披风 - 次级暗影抗性',
  13529: '附魔双手武器 - 次级冲击',
  13536: '附魔护腕 - 次级力量',
  13538: '附魔胸甲 - 次级吸收',
  13607: '附魔胸甲 - 法力',
  13612: '附魔手套 - 采矿',
  13617: '附魔手套 - 草药学',
  13620: '附魔手套 - 钓鱼',
  13622: '附魔护腕 - 次级智力',
  13626: '附魔胸甲 - 初级属性',
  13628: '符文金棒',
  13631: '附魔盾牌 - 次级耐力',
  13635: '附魔披风 - 防御',
  13637: '附魔靴子 - 次级敏捷',
  13640: '附魔胸甲 - 强效生命',
  13642: '附魔护腕 - 精神',
  13644: '附魔靴子 - 次级耐力',
  13646: '附魔护腕 - 次级偏斜',
  13648: '附魔护腕 - 耐力',
  13653: '附魔武器 - 次级屠兽',
  13655: '附魔武器 - 次级元素杀手',
  13657: '附魔披风 - 火焰抗性',
  13659: '附魔盾牌 - 精神',
  13661: '附魔护腕 - 力量',
  13663: '附魔胸甲 - 强效法力',
  13687: '附魔靴子 - 次级精神',
  13689: '附魔盾牌 - 次级格挡',
  13693: '附魔武器 - 攻击',
  13695: '附魔双手武器 - 冲击',
  13698: '附魔手套 - 剥皮',
  13700: '附魔胸甲 - 次级状态',
  13702: '符文真银棒',
  13746: '附魔披风 - 强效防御',
  13794: '附魔披风 - 抗性',
  13815: '附魔手套 - 敏捷',
  13817: '附魔盾牌 - 耐力',
  13822: '附魔护腕 - 智力',
  13836: '附魔靴子 - 耐力',
  13841: '附魔手套 - 高级采矿',
  13846: '附魔护腕 - 强效精神',
  13858: '附魔胸甲 - 超强生命',
  13868: '附魔手套 - 高级草药学',
  13882: '附魔披风 - 次级敏捷',
  13887: '附魔手套 - 力量',
  13890: '附魔靴子 - 初级速度',
  13898: '附魔武器 - 烈焰',
  13905: '附魔盾牌 - 强效精神',
  13915: '附魔武器 - 屠魔',
  13917: '附魔胸甲 - 超强法力',
  13931: '附魔护腕 - 偏斜',
  13933: '附魔盾牌 - 冰霜抗性',
  13935: '附魔靴子 - 敏捷',
  13937: '附魔双手武器 - 强效冲击',
  13939: '附魔护腕 - 强效力量',
  13941: '附魔胸甲 - 状态',
  13943: '附魔武器 - 强效攻击',
  13945: '附魔护腕 - 强效耐力',
  13947: '附魔手套 - 骑乘',
  13948: '附魔手套 - 初级加速',
  14293: '次级魔法杖',
  14807: '强效魔法杖',
  14809: '次级秘法杖',
  14810: '强效秘法杖',
  17180: '附魔瑟银锭',
  17181: '附魔皮',
  20008: '附魔护腕 - 强效智力',
  20009: '附魔护腕 - 超强精神',
  20010: '附魔护腕 - 超强力量',
  20011: '附魔护腕 - 超强耐力',
  20012: '附魔手套 - 强效敏捷',
  20013: '附魔手套 - 强效力量',
  20014: '附魔披风 - 强效抗性',
  20015: '附魔披风 - 超强防御',
  20016: '附魔盾牌 - 超强精神',
  20017: '附魔盾牌 - 强效耐力',
  20020: '附魔靴子 - 强效耐力',
  20023: '附魔靴子 - 强效敏捷',
  20024: '附魔靴子 - 精神',
  20025: '附魔胸甲 - 强效属性',
  20026: '附魔胸甲 - 极效生命',
  20028: '附魔胸甲 - 极效法力',
  20029: '附魔武器 - 冰寒',
  20030: '附魔双手武器 - 超强冲击',
  20031: '附魔武器 - 超强打击',
  20032: '附魔武器 - 生命偷取',
  20033: '附魔武器 - 邪恶武器',
  20034: '附魔武器 - 十字军',
  20035: '附魔双手武器 - 极效精神',
  20036: '附魔双手武器 - 极效智力',
  20051: '符文奥金棒',
  21931: '附魔武器 - 寒冬之力',
  22749: '附魔武器 - 法术能量',
  22750: '附魔武器 - 治疗能量',
  23799: '附魔武器 - 力量',
  23800: '附魔武器 - 敏捷',
  23801: '附魔护腕 - 法力回复',
  23802: '附魔护腕 - 治疗能力',
  23803: '附魔武器 - 强效精神',
  23804: '附魔武器 - 强效智力',
  25072: '附魔手套 - 威胁',
  25073: '附魔手套 - 暗影能量',
  25074: '附魔手套 - 冰霜能量',
  25078: '附魔手套 - 火焰能量',
  25079: '附魔手套 - 治疗能量',
  25080: '附魔手套 - 超强敏捷',
  25081: '附魔披风 - 强效火焰抗性',
  25082: '附魔披风 - 强效自然抗性',
  25083: '附魔披风 - 潜行',
  25084: '附魔披风 - 狡诈',
  25086: '附魔披风 - 躲闪',
  25124: '初级巫师之油',
  25125: '初级法力之油',
  25126: '次级巫师之油',
  25127: '次级法力之油',
  25128: '巫师之油',
  25129: '卓越巫师之油',
  25130: '卓越法力之油',
  27837: '附魔双手武器 - 敏捷',
  36942: '附魔武器 - 裂隙之泪',
  41758: '附魔宝石油',
  45071: '附魔双手武器 - 初级智力',
  46086: '附魔手套 - 主要力量',
  46601: '附魔手套 - 奥术能量',
  46602: '附魔手套 - 自然能量',
  56543: '附魔靴子-特效智力',
  57028: '附魔护腕 - 法术强度',
  57030: '附魔护腕 - 强效敏捷',
  57117: '附魔披风 - 强效奥术抗性',
  57119: '附魔胸甲 - 强效法力',
  57127: '附魔靴子 - 超强耐力',
  57142: '附魔靴子 - 强效精神',
  57144: '附魔护腕 - 强效偏转',
  57146: '附魔护腕 - 吸血鬼',
  57148: '附魔靴子 - 吸血鬼',
  57518: '永恒梦境之尘',
};

const SEED_SPELLS = {
  83: '暴掠手套',
  1207: '浆果炸肉腿',
  7636: '绿色毛纺长袍',
  30004: '减速套索',
  30006: '锋利的砍刀',
  30008: '铁长矛',
  30010: '强化鱼竿',
  30013: '水行靴',
  30015: '一捆影木',
  30017: '锋利的割草镰刀',
  30022: '紧扣冬日斗篷',
  30024: '光滑的松木弓',
  30027: '优质治疗药膏',
  30029: '美味鱼饵',
  30031: '光滑铁羽箭',
  30033: '重型砍刀',
  30035: '瑟银锋利砍刀',
  30037: '瑟银长矛',
  30039: '锋利剥皮刀',
  30042: '一捆星木',
  30045: '精致鱼竿',
  30050: '矿工背包',
  30052: '草药师背包',
  30054: '剥皮者手提袋',
  30057: '冷藏口粮袋',
  30061: '星羽箭',
  30063: '特效治疗药膏',
  30065: '渔夫背包',
  30067: '星羽箭',
  30069: '燃油炊具',
  30071: '黑口鱼夹',
  30073: '坚固矿工袋',
  30078: '弹簧夹',
  30084: '火鳞鱼夹',
  30086: '石鳞鱼夹',
  32310: '魔化瑟银弹',
  32313: '鱿鱼鳗串',
  34758: '科多之心项链',
  34760: '恐怖图腾护腕',
  34762: '仪祭带扣',
  36747: '密林药剂',
  36749: '灵巧精准之镰',
  36751: '勘察员的放大镜',
  36765: '一捆树枝',
  36766: '粗糙短杖',
  36767: '粗糙砍刀',
  36768: '粗糙手斧',
  36769: '粗糙猎弓',
  36770: '铜制灯笼',
  36771: '简易弹弓',
  36772: '简易草药袋',
  36773: '便利口粮袋',
  36774: '弱效治疗药膏',
  36785: '简易小刀',
  36786: '园艺护手',
  36787: '粗制鱼竿',
  36788: '狩猎标枪',
  36789: '园艺扫帚',
  36795: '营养口粮',
  36796: '影木箭',
  36797: '斩藤斧',
  36798: '登山杖',
  36799: '树斧',
  36800: '一捆热带木',
  36801: '遮阳帽',
  36802: '厚口粮袋',
  36803: '反曲弓',
  36804: '香辣浆果',
  36805: '醇香浆果',
  36806: '高级伪装',
  36807: '应急降落伞',
  36808: '稳定治疗药膏',
  36809: '高级鱼饵',
  36842: '橡木弓',
  36843: '简易鱼饵',
  36844: '治疗药膏',
  36845: '钓鱼袋',
  36846: '剥皮者背包',
  36847: '园艺草叉',
  36848: '鱼人鳞片外套',
  36849: '一捆亮木',
  36850: '结实的网',
  36851: '结实的手杖',
  36852: '结实的小刀',
  36853: '结实的短剑',
  36854: '可靠的鱼竿',
  36855: '投网',
  36856: '小厨师帽',
  36857: '寻宝罗盘',
  36858: '亮木箭',
  36859: '铆钉口粮袋',
  36860: '强效治疗药膏',
  36861: '香辣鱼饵',
  36913: '观星者法袍',
  36915: '贵族编织斗篷',
  36928: '翡翠猫鼬药剂',
  36931: '奥法巨人药剂',
  36934: '梦境火酒药剂',
  36946: '棱晶瞄准镜',
  36948: '大地坚守壁垒',
  46068: '清洁布',
  56541: '棱晶瞄准镜',
  58046: '克劳福德苹果塔',
  65210: '简易青铜太刀',
};

const MINING_SMELT_NAMES = {
  2770: '铜矿',
  2771: '锡矿',
  2772: '铁矿',
  2775: '银矿',
  2776: '金矿',
  3340: '浸火矿脉',
  3858: '秘银矿脉',
  4278: '次级血石矿脉',
  5833: '精铁矿脉',
  7911: '真银矿脉',
  10620: '小型瑟银矿脉',
};

const EXTRA_LOCALE_CN = {
  'Main Menu': '主菜单',
  'Rare Spawns': '稀有精英',
  'Arena Spoils': '竞技场战利品',
  'Bookmark': '收藏当前列表',
  'Show more bookmarks': '显示更多收藏',
  'Show results of the last search': '显示上次搜索结果',
  'Search loot': '搜索掉落',
  'ALT+Click to remove bookmark': 'ALT+左键移除收藏',
  'Added "%s" to bookmarks.': '已将“%s”添加到收藏。',
  'Removed "%s" from bookmarks.': '已将“%s”从收藏中移除。',
  'DAYS_COOLDOWN': '冷却时间：%d天',
  'DAYS_COOLDOWN_1': '冷却时间：1天',
  'Needs: ': '需要：',
  'Tools: ': '工具：',
  'Reagents: ': '材料：',
  'Learned from: ': '学习自：',
  'Skill: ': '技能：',
};

const RECIPE_PREFIX_MAP = [
  ['Pattern: ', '图样：'],
  ['Plans: ', '设计图：'],
  ['Recipe: ', '配方：'],
  ['Formula: ', '公式：'],
  ['Schematic: ', '结构图：'],
  ['Manual: ', '手册：'],
  ['Outline: ', '蓝图：'],
];

function hasCJK(str) {
  return /[\u4e00-\u9fff]/.test(str);
}

function escapeLuaString(str) {
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function unescapeLuaString(str) {
  return str.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}

// ============================================================================
// 2. Load Existing Chinese Translations Before Writing Anything
// ============================================================================

const zhItemMap = new Map();
const zhEnchantMap = new Map();
const zhSpellMap = new Map();
const zhLocaleMap = new Map();
const enItemNameById = new Map();
const zhByEnName = new Map();

function loadExistingTranslations() {
  // 2.1 Load AtlasLootZHCN/Locale/ItemNameOverrides.lua first
  const overridesPath = path.join(CN_DIR, 'Locale', 'ItemNameOverrides.lua');
  if (fs.existsSync(overridesPath)) {
    const content = fs.readFileSync(overridesPath, 'utf8');
    const re = /\[(\d+)\]\s*=\s*"((?:[^"\\]|\\.)*)"/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      const id = Number(m[1]);
      const name = unescapeLuaString(m[2]).trim();
      if (name && hasCJK(name)) {
        zhItemMap.set(id, name);
      }
    }
  }

  // 2.2 Apply verified https://database.capycraft.io/ translations (takes priority for the 405 items & 105 spells)
  for (const [id, name] of Object.entries(SEED_ITEMS)) {
    zhItemMap.set(Number(id), name);
  }
  for (const [id, name] of Object.entries(SEED_ENCHANTS)) {
    zhEnchantMap.set(Number(id), name);
  }
  for (const [id, name] of Object.entries(SEED_SPELLS)) {
    zhSpellMap.set(Number(id), name);
  }

  // 2.3 Load cached Capycraft DB JSON if present
  if (fs.existsSync(CACHE_JSON_PATH)) {
    try {
      const cache = JSON.parse(fs.readFileSync(CACHE_JSON_PATH, 'utf8'));
      if (cache.items) {
        for (const [id, name] of Object.entries(cache.items)) {
          if (name && hasCJK(name)) zhItemMap.set(Number(id), name);
        }
      }
      if (cache.spells) {
        for (const [id, name] of Object.entries(cache.spells)) {
          if (name && hasCJK(name)) {
            zhSpellMap.set(Number(id), name);
            zhEnchantMap.set(Number(id), name);
          }
        }
      }
    } catch (e) {
      console.warn('[WARN] Could not parse capycraft_cache.json:', e.message);
    }
  }

  // 2.4 Load Locale/locale.cn.lua from both EN and CN + WoWTranslate glossaries
  for (const locPath of [
    path.join(EN_DIR, 'Locale', 'locale.cn.lua'),
    path.join(CN_DIR, 'Locale', 'locale.cn.lua'),
  ]) {
    if (!fs.existsSync(locPath)) continue;
    const content = fs.readFileSync(locPath, 'utf8');
    const re = /\[\s*"((?:[^"\\]|\\.)*)"\s*\]\s*=\s*"((?:[^"\\]|\\.)*)"/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      const k = unescapeLuaString(m[1]);
      const v = unescapeLuaString(m[2]);
      if (v) {
        zhLocaleMap.set(k, v);
        if (hasCJK(v)) zhByEnName.set(k.trim().toLowerCase(), v.trim());
      }
    }
  }
  for (const [k, v] of Object.entries(EXTRA_LOCALE_CN)) {
    if (!zhLocaleMap.has(k)) zhLocaleMap.set(k, v);
    if (hasCJK(v)) zhByEnName.set(k.trim().toLowerCase(), v.trim());
  }

  const outGlossPath = path.join(WT_DIR, 'WoWTranslate_OutGlossary.lua');
  if (fs.existsSync(outGlossPath)) {
    const content = fs.readFileSync(outGlossPath, 'utf8');
    for (const m of content.matchAll(/\["([^"]+)"\]\s*=\s*"([^"]+)"/g)) {
      if (hasCJK(m[2]) && !zhByEnName.has(m[1].trim().toLowerCase())) {
        zhByEnName.set(m[1].trim().toLowerCase(), m[2].trim());
      }
    }
  }

  const glossPath = path.join(WT_DIR, 'WoWTranslate_Glossary.lua');
  if (fs.existsSync(glossPath)) {
    const content = fs.readFileSync(glossPath, 'utf8');
    for (const m of content.matchAll(/\["([^"]+)"\]\s*=\s*"([^"]+)"/g)) {
      if (hasCJK(m[1]) && !zhByEnName.has(m[2].trim().toLowerCase())) {
        zhByEnName.set(m[2].trim().toLowerCase(), m[1].trim());
      }
    }
  }

  // 2.5 Load WoWTranslate_ItemData.lua (maps itemID -> English or Chinese name)
  if (fs.existsSync(WOWTRANSLATE_ITEMS_PATH)) {
    const content = fs.readFileSync(WOWTRANSLATE_ITEMS_PATH, 'utf8');
    for (const m of content.matchAll(/\[(\d+)\]\s*=\s*"((?:[^"\\]|\\.)*)"/g)) {
      const id = Number(m[1]);
      const val = unescapeLuaString(m[2]).trim();
      if (hasCJK(val)) {
        if (!zhItemMap.has(id)) zhItemMap.set(id, val);
      } else if (val) {
        if (zhItemMap.has(id) && !zhByEnName.has(val.toLowerCase())) {
          zhByEnName.set(val.toLowerCase(), zhItemMap.get(id));
        }
      }
    }
  }
}

// ============================================================================
// 3. Cross-Reference English Database to Resolve Craftspells & Recipe Items
// ============================================================================

function crossReferenceEnglishDatabase() {
  // 3.1 Scan all EN Database/*.lua to build enItemNameById and zhByEnName
  const enDbDir = path.join(EN_DIR, 'Database');
  const dbFiles = ['Instances.lua', 'Sets.lua', 'Crafting.lua', 'PvP.lua', 'WorldEvents.lua', 'Factions.lua', 'WorldBosses.lua'];
  for (const file of dbFiles) {
    const filePath = path.join(enDbDir, file);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    const itemRe = /\{\s*\d+\s*,\s*(\d+)\s*,\s*"[^"]*"\s*,\s*"(?:=q\d+=|=ds=|=ec1=)?([^"#]+)"/g;
    let m;
    while ((m = itemRe.exec(content)) !== null) {
      const id = Number(m[1]);
      if (id <= 0) continue;
      const enName = m[2].trim();
      enItemNameById.set(id, enName);
      if (zhItemMap.has(id)) {
        zhByEnName.set(enName.toLowerCase(), zhItemMap.get(id));
      }
    }
  }

  // 3.2 Scan EN Database/Spells.lua for enchants and craftspells
  const enSpellsPath = path.join(EN_DIR, 'Database', 'Spells.lua');
  if (fs.existsSync(enSpellsPath)) {
    const content = fs.readFileSync(enSpellsPath, 'utf8');
    const enchPart = content.slice(content.indexOf('["enchants"]'), content.indexOf('["craftspells"]'));
    const craftPart = content.slice(content.indexOf('["craftspells"]'));

    for (const m of enchPart.matchAll(/\[(\d+)\]\s*=\s*\{([\s\S]*?)\r?\n\s{8}\},/g)) {
      const id = Number(m[1]);
      const body = m[2];
      const enName = (body.match(/\["name"\]\s*=\s*(?:L\[)?"([^"]+)"/) || [])[1];
      const itemId = (body.match(/\["item"\]\s*=\s*(\d+)/) || [])[1];
      if (!zhEnchantMap.has(id)) {
        const zh =
          (itemId && zhItemMap.get(Number(itemId))) ||
          (enName && zhByEnName.get(enName.trim().toLowerCase()));
        if (zh && hasCJK(zh)) zhEnchantMap.set(id, zh);
      }
      if (zhEnchantMap.has(id) && enName) {
        zhByEnName.set(enName.trim().toLowerCase(), zhEnchantMap.get(id));
      }
    }

    for (const m of craftPart.matchAll(/\[(\d+)\]\s*=\s*\{([\s\S]*?)\r?\n\s{8}\},/g)) {
      const id = Number(m[1]);
      const body = m[2];
      const enName = (body.match(/\["name"\]\s*=\s*(?:L\[)?"([^"]+)"/) || [])[1];
      const craftItem = (body.match(/\["craftItem"\]\s*=\s*(\d+)/) || [])[1];
      if (!zhSpellMap.has(id)) {
        const zh =
          (craftItem && zhItemMap.get(Number(craftItem))) ||
          (enName && zhByEnName.get(enName.trim().toLowerCase()));
        if (zh && hasCJK(zh)) zhSpellMap.set(id, zh);
      }
      if (zhSpellMap.has(id) && enName) {
        zhByEnName.set(enName.trim().toLowerCase(), zhSpellMap.get(id));
      }
    }
  }

  // 3.3 Resolve untranslated items in enItemNameById via exact English name match or Recipe/Plans/Pattern prefix match
  let resolvedCount = 0;
  for (const [id, enName] of enItemNameById.entries()) {
    if (zhItemMap.has(id)) continue;

    const cleanEn = enName.replace(/^\(Spell Eternal\)\s*/i, '').trim();
    const lower = cleanEn.toLowerCase();
    if (zhByEnName.has(lower)) {
      zhItemMap.set(id, zhByEnName.get(lower));
      resolvedCount++;
      continue;
    }

    for (const [enPrefix, zhPrefix] of RECIPE_PREFIX_MAP) {
      if (cleanEn.startsWith(enPrefix)) {
        const targetEn = cleanEn.slice(enPrefix.length).trim().toLowerCase();
        if (zhByEnName.has(targetEn)) {
          zhItemMap.set(id, zhPrefix + zhByEnName.get(targetEn));
          resolvedCount++;
          break;
        }
      }
    }
  }

  return resolvedCount;
}

// ============================================================================
// 4. Optional Live Fetch from https://db.turtletail.net/ (--fetch)
// ============================================================================

function fetchUrl(url, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AtlasLootZHCN-Sync/4.2.0',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        },
        timeout: timeoutMs,
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const redirectUrl = new URL(res.headers.location, url).toString();
          res.resume();
          return resolve(fetchUrl(redirectUrl, timeoutMs));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Request timeout'));
    });
  });
}

function decodeUnicodeEscapes(str) {
  return str.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function cleanHtmlText(raw) {
  return decodeUnicodeEscapes(raw)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCapycraftName(html, id, type) {
  // 1. Check <h1>...</h1> first (does not contain site title suffix, preserves hyphens in enchant names)
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match && h1Match[1]) {
    const cleaned = cleanHtmlText(h1Match[1]);
    if (cleaned && hasCJK(cleaned) && !/not found|404/i.test(cleaned)) return cleaned;
  }

  // 2. Check <title>zhName (enName) | Capybara Paradise</title>
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1]) {
    let cleaned = cleanHtmlText(titleMatch[1]);
    cleaned = cleaned
      .replace(/\s*\|\s*Capybara Paradise[\s\S]*$/i, '')
      .replace(/\s*\([A-Za-z0-9\s',:.\-()]+\)\s*$/, '')
      .trim();
    if (cleaned && hasCJK(cleaned) && !/not found|404/i.test(cleaned)) return cleaned;
  }

  return null;
}

async function fetchMissingFromTurtleTail() {
  let cache = { items: {}, spells: {} };
  if (fs.existsSync(CACHE_JSON_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_JSON_PATH, 'utf8'));
      cache.items = cache.items || {};
      cache.spells = cache.spells || {};
    } catch (_) {}
  }

  const fetchItemIds = new Set();
  for (const [id] of enItemNameById.entries()) {
    if (!zhItemMap.has(id) && !cache.items[id]) fetchItemIds.add(id);
  }

  const fetchSpellIds = new Set();
  const enSpellsContent = fs.readFileSync(path.join(EN_DIR, 'Database', 'Spells.lua'), 'utf8');
  for (const m of enSpellsContent.matchAll(/\[(\d+)\]\s*=\s*\{/g)) {
    const id = Number(m[1]);
    if (!zhSpellMap.has(id) && !zhEnchantMap.has(id) && !cache.spells[id]) {
      fetchSpellIds.add(id);
    }
  }

  const itemList = Array.from(fetchItemIds);
  const spellList = Array.from(fetchSpellIds);

  console.log(
    `[FETCH] Querying https://database.capycraft.io/ for ${itemList.length} items and ${spellList.length} spells...`
  );

  const concurrency = 8;
  let fetchedItems = 0;
  let fetchedSpells = 0;

  async function runPool(ids, type) {
    let idx = 0;
    async function worker() {
      while (idx < ids.length) {
        const currentIdx = idx++;
        const id = ids[currentIdx];
        const url = `https://database.capycraft.io/${type}/${id}`;
        try {
          const html = await fetchUrl(url);
          const zhName = parseCapycraftName(html, id, type);
          if (zhName) {
            if (type === 'item') {
              zhItemMap.set(id, zhName);
              cache.items[id] = zhName;
              fetchedItems++;
            } else {
              zhSpellMap.set(id, zhName);
              zhEnchantMap.set(id, zhName);
              cache.spells[id] = zhName;
              fetchedSpells++;
            }
          }
          if ((currentIdx + 1) % 100 === 0) {
            console.log(`[FETCH] Progress (${type}): ${currentIdx + 1}/${ids.length} (matched: ${type === 'item' ? fetchedItems : fetchedSpells})`);
          }
        } catch (err) {
          if (err.code === 'ENOTFOUND' || err.code === 'EACCES' || err.code === 'EPERM') {
            throw err;
          }
        }
      }
    }
    const workers = Array.from({ length: Math.min(concurrency, ids.length) }, () => worker());
    await Promise.all(workers);
  }

  try {
    await runPool(itemList, 'item');
    await runPool(spellList, 'spell');
    fs.writeFileSync(CACHE_JSON_PATH, JSON.stringify(cache, null, 2), 'utf8');
    console.log(`[FETCH] Fetched ${fetchedItems} items and ${fetchedSpells} spells from database.capycraft.io.`);
    if (fetchedItems > 0 || fetchedSpells > 0) {
      crossReferenceEnglishDatabase();
    }
  } catch (err) {
    console.warn(`[FETCH] Network access unavailable (${err.message}). Proceeding with local translations.`);
  }
}

// ============================================================================
// 5. Sync Assets (Libs & Images) + .toc + Bindings.xml
// ============================================================================

function copyDirRecursiveSync(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursiveSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function cleanLegacyFiles() {
  // Remove legacy v3.4.6 Core\ButtonRegistry.lua (moved to Database\ButtonRegistry.lua in v4.2.0)
  const oldBtnReg = path.join(CN_DIR, 'Core', 'ButtonRegistry.lua');
  if (fs.existsSync(oldBtnReg)) {
    fs.unlinkSync(oldBtnReg);
  }
  // Remove legacy nested Libs subfolders if present (v4.2.0 uses flat Libs\*.lua)
  const cnLibsDir = path.join(CN_DIR, 'Libs');
  if (fs.existsSync(cnLibsDir)) {
    for (const entry of fs.readdirSync(cnLibsDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        fs.rmSync(path.join(cnLibsDir, entry.name), { recursive: true, force: true });
      }
    }
  }
}

function syncTocAndBindings() {
  const enToc = fs.readFileSync(path.join(EN_DIR, 'AtlasLoot.toc'), 'utf8');
  const verMatch = enToc.match(/##\s*Version:\s*([^\r\n]+)/);
  const version = verMatch ? verMatch[1].trim() : '4.2.0';

  const cnTocContent = `## Interface: 11200
## Title: AtlasLoot |cff33ccff中文版|r |cff7fff7f TurtleWOW|r
## Notes: Shows possible loot from dungeon bosses and other sources.
## Author: Otari (overhaul/revamp, menu changes, bugfixes/updates), Lexie (Turtle WoW fixes/updates), Pepopo, MarcelineVQ (Kara40 loot), Shagu
## LegacyAuthor: Daviesh, Pompa (Turtle WoW World Bosses), Xerron (Turtle WoW World Bosses), Gurky (Turtle WoW 1.16/1.16.1 Dungeons)
## Version: ${version}
## SavedVariablesPerCharacter: AtlasLootCharDB
## OptionalDeps: Alphamap, AtlasLoader, LootLink, ItemSync, HewdropLib, Ace2, EquipCompare, EQCompare

Libs\\AceLibrary.lua
Libs\\AceOO-2.0.lua
Libs\\AceEvent-2.0.lua
Libs\\AceDB-2.0.lua
Libs\\AceLocale-2.2.lua
Libs\\AceAddon-2.0.lua
Libs\\Hewdrop-2.0.lua

Locale\\locale.en.lua
Locale\\locale.ru.lua
Locale\\locale.de.lua
Locale\\locale.fr.lua
Locale\\locale.cn.lua
Locale\\locale.kr.lua
Locale\\locale.tw.lua
Locale\\locale.es.lua
Locale\\locale.itemsCN.lua
Locale\\ItemNameOverrides.lua

Core\\HelperFunctions.lua
Core\\AtlasLoot.lua

Database\\TooltipStrings.lua
Database\\Sets.lua
Database\\Crafting.lua
Database\\PvP.lua
Database\\WorldEvents.lua
Database\\Factions.lua
Database\\Instances.lua
Database\\WorldBosses.lua
Locale\\locale.menuEN_1.lua
Database\\TableRegister.lua
Locale\\locale.itemsCN.lua
Database\\Spells.lua
Locale\\locale.menuEN_2.lua
Database\\Menus.lua
Locale\\locale.itemsCN_2.lua
Database\\ButtonRegistry.lua

Core\\Integration.lua
Core\\Options.lua
Core\\MinimapButton.lua
Core\\Bookmarks.lua
Core\\TextParsing.lua
Core\\WishList.lua
Core\\Search.lua
Core\\Templates.xml
Core\\AtlasLoot.xml
Core\\Tooltip.lua
`;

  fs.writeFileSync(path.join(CN_DIR, 'AtlasLootZHCN.toc'), cnTocContent, 'utf8');
  fs.copyFileSync(path.join(EN_DIR, 'Bindings.xml'), path.join(CN_DIR, 'Bindings.xml'));
  return version;
}

// ============================================================================
// 6. Sync and Patch Core/*.lua and Core/*.xml from AtlasLoot v4.2.0
// ============================================================================

function syncCoreFiles() {
  const enCoreDir = path.join(EN_DIR, 'Core');
  const cnCoreDir = path.join(CN_DIR, 'Core');
  if (!fs.existsSync(cnCoreDir)) fs.mkdirSync(cnCoreDir, { recursive: true });

  for (const file of fs.readdirSync(enCoreDir)) {
    const srcPath = path.join(enCoreDir, file);
    const destPath = path.join(cnCoreDir, file);
    if (!fs.statSync(srcPath).isFile()) continue;

    let content = fs.readFileSync(srcPath, 'utf8');

    // Replace texture/image addon folder path in all Core Lua/XML files
    content = content.replace(/Interface\\\\AddOns\\\\AtlasLoot\\\\Images\\\\/g, 'Interface\\\\AddOns\\\\AtlasLootZHCN\\\\Images\\\\');
    content = content.replace(/Interface\\AddOns\\AtlasLoot\\Images\\/g, 'Interface\\AddOns\\AtlasLootZHCN\\Images\\');

    if (file === 'HelperFunctions.lua') {
      content = content.replace(
        'local itemName, itemString, quality = GetItemInfo(itemID)',
        'local itemName, itemString, quality = GetItemInfo(itemID)\n    local zhName = AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[tonumber(itemID)]\n    if zhName then itemName = zhName end'
      );
    } else if (file === 'AtlasLoot.lua') {
      // 1. Safe version lookup when AtlasLoot (EN) is disabled and only AtlasLootZHCN is enabled
      content = content.replace(
        'local ver = string.gsub(GetAddOnMetadata("AtlasLoot", "Version"), "%.", "0")\r\n_, _, ver = string.find(ver, "(%d+)")\r\nATLASLOOT_VERSION = "|cffFF8400AtlasLoot TW Edition v"..GetAddOnMetadata("AtlasLoot", "Version").."|r"',
        'local addonVersion = GetAddOnMetadata("AtlasLootZHCN", "Version") or GetAddOnMetadata("AtlasLoot", "Version") or "4.2.0"\r\nlocal ver = string.gsub(addonVersion, "%.", "0")\r\n_, _, ver = string.find(ver, "(%d+)")\r\nATLASLOOT_VERSION = "|cffFF8400AtlasLoot TW Edition v"..addonVersion.."|r"'
      );
      content = content.replace(
        'local ver = string.gsub(GetAddOnMetadata("AtlasLoot", "Version"), "%.", "0")\n_, _, ver = string.find(ver, "(%d+)")\nATLASLOOT_VERSION = "|cffFF8400AtlasLoot TW Edition v"..GetAddOnMetadata("AtlasLoot", "Version").."|r"',
        'local addonVersion = GetAddOnMetadata("AtlasLootZHCN", "Version") or GetAddOnMetadata("AtlasLoot", "Version") or "4.2.0"\nlocal ver = string.gsub(addonVersion, "%.", "0")\n_, _, ver = string.find(ver, "(%d+)")\nATLASLOOT_VERSION = "|cffFF8400AtlasLoot TW Edition v"..addonVersion.."|r"'
      );

      // 2. Patch ShowItemsFrame isItem / isEnchant / isSpell so Chinese names are preserved instead of overwritten by English GetItemInfo / SpellInfo
      content = content.replace(
        /if isItem then[\s\S]*?elseif isMenuItem then/,
        `if isItem then
                local itemID = tonumber(mainData)
                local itemName, _, itemQuality, _, _, _, _, _, itemTexture = GetItemInfo(itemID)
                -- ZHCN PATCH: Keep quality/icon from GetItemInfo, but prefer Chinese name from database/ItemNameOverrides
                if itemName then
                    r, g, b, color = GetItemQualityColor(itemQuality)
                    local zhName = (dataID ~= "Mining1" and AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[itemID]) or string.gsub(data[i][4] or "", "^=q%d+=", "")
                    zhName = string.gsub(zhName, "^=ds=", "")
                    if zhName == "" then zhName = itemName end
                    textData = color..zhName.."|r"
                    iconData = itemTexture
                elseif itemID and itemID ~= 0 then
                    AtlasLootCacheTooltip:SetOwner(WorldFrame, "ANCHOR_NONE")
                    AtlasLootCacheTooltip:SetHyperlink("item:"..itemID)
                    AtlasLootItemsFrame.refreshTime = PAGE_REFRESH_TIMEOUT
                    AtlasLootItemsFrame.queue[itemID] = true
                    r, g, b = 1, 0, 0
                end
                button.dressingroomID = itemID
            elseif isEnchant then
                local spellName
                local spellID = tonumber(string.sub(mainData, 2))
                local craftItem = tonumber(GetSpellInfoAtlasLootDB["enchants"][spellID]["item"])
                spellName = GetSpellInfoAtlasLootDB["enchants"][spellID]["name"]
                if (not spellName or spellName == "") and SpellInfo then
                    spellName = SpellInfo(spellID)
                end
                if not spellName or spellName == "" then
                    if spellID and spellID ~= 0 then
                        AtlasLootCacheTooltip:SetOwner(WorldFrame, "ANCHOR_NONE")
                        AtlasLootCacheTooltip:SetHyperlink("enchant:"..spellID)
                        spellName = AtlasLootCacheTooltipTextLeft1:GetText()
                    end
                end
                if craftItem then
                    local itemName, _, itemQuality, _, _, _, _, _, itemTexture = GetItemInfo(craftItem)
                    if itemName then
                        r, g, b, color = GetItemQualityColor(itemQuality)
                        textData = color..spellName.."|r"
                        iconData = itemTexture
                    elseif craftItem ~= 0 then
                        AtlasLootCacheTooltip:SetOwner(WorldFrame, "ANCHOR_NONE")
                        AtlasLootCacheTooltip:SetHyperlink("item:"..craftItem)
                        AtlasLootItemsFrame.refreshTime = PAGE_REFRESH_TIMEOUT
                        AtlasLootItemsFrame.queue[craftItem] = true
                        textData = spellName
                    end
                    button.dressingroomID = craftItem
                else
                    textData = spellName
                end
            elseif isSpell then
                local spellName
                local spellID = tonumber(string.sub(mainData, 2))
                local craftItem = tonumber(GetSpellInfoAtlasLootDB["craftspells"][spellID]["craftItem"])
                local reagents = GetSpellInfoAtlasLootDB["craftspells"][spellID]["reagents"]
                if type(reagents) == "table" then
                    for j = 1, table.getn(reagents) do
                        local reagent = GetSpellInfoAtlasLootDB["craftspells"][spellID]["reagents"][j]
                        AtlasLoot.CacheItem(reagent[1])
                    end
                end
                spellName = (craftItem and AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[craftItem]) or GetSpellInfoAtlasLootDB["craftspells"][spellID]["name"]
                if (not spellName or spellName == "") and SpellInfo then
                    spellName = SpellInfo(spellID)
                end
                if craftItem then
                    local itemName, _, itemQuality, _, _, _, _, _, itemTexture = GetItemInfo(craftItem)
                    if itemName then
                        r, g, b, color = GetItemQualityColor(itemQuality)
                        textData = color..spellName.."|r"
                        iconData = itemTexture
                    elseif craftItem ~= 0 then
                        AtlasLootCacheTooltip:SetOwner(WorldFrame, "ANCHOR_NONE")
                        AtlasLootCacheTooltip:SetHyperlink("item:"..craftItem)
                        AtlasLootItemsFrame.refreshTime = PAGE_REFRESH_TIMEOUT
                        AtlasLootItemsFrame.queue[craftItem] = true
                        textData = spellName
                    end
                    button.dressingroomID = craftItem
                else
                    textData = spellName
                end
                local qtyMin = GetSpellInfoAtlasLootDB["craftspells"][spellID]["craftQuantityMin"]
                local qtyMax = GetSpellInfoAtlasLootDB["craftspells"][spellID]["craftQuantityMax"]
                if qtyMin then
                    quantityData = qtyMax and qtyMin.."-"..qtyMax or qtyMin
                else
                    quantityData = ""
                end
            elseif isMenuItem then`
      );

      // 3. Patch ItemButton_OnClick and ContainerItem_OnClick to use Chinese names in chat links & WishList
      content = content.replace(
        'local itemName = GetItemInfo(self.itemID) or name',
        'local itemName = (AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[tonumber(self.itemID)]) or name or GetItemInfo(self.itemID)'
      );
      content = content.replace(
        'local craftItemName = GetItemInfo(craftItemID or 0)',
        'local craftItemName = (craftItemID and AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[craftItemID]) or GetItemInfo(craftItemID or 0)'
      );
      content = content.replace(
        'local name, link, quality, _, _, _, _, _, tex = GetItemInfo(itemID or 0)\r\n    if not name then return end',
        'local name, link, quality, _, _, _, _, _, tex = GetItemInfo(itemID or 0)\r\n    if not name then return end\r\n    if AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[tonumber(itemID)] then name = AtlasLoot_ZHCN_ItemNames[tonumber(itemID)] end'
      );
      content = content.replace(
        'local name, link, quality, _, _, _, _, _, tex = GetItemInfo(itemID or 0)\n    if not name then return end',
        'local name, link, quality, _, _, _, _, _, tex = GetItemInfo(itemID or 0)\n    if not name then return end\n    if AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[tonumber(itemID)] then name = AtlasLoot_ZHCN_ItemNames[tonumber(itemID)] end'
      );
    } else if (file === 'Search.lua') {
      // Allow searching in BOTH Chinese (database/override name) and English (client GetItemInfo name), while storing the Chinese name in SearchResult
      content = content.replace(
        /if type\(mainData\) == "number" and mainData > 0 and type\(textData\) == "string" then[\s\S]*?-- enchant or spell/,
        `if type(mainData) == "number" and mainData > 0 and type(textData) == "string" then
                            local clientName, link, quality = GetItemInfo(mainData)
                            local dbName = (AtlasLoot_ZHCN_ItemNames and AtlasLoot_ZHCN_ItemNames[mainData]) or string.gsub(textData, "=q%d+=", "")
                            dbName = string.gsub(dbName, "=ds=", "")
                            if not quality then
                                local _, _, q = string.find(textData, "=q(%d+)=")
                                quality = q
                            end
                            local itemName = dbName
                            if partial then
                                found = string.find(string.lower(dbName), text, 1, true) or (clientName and string.find(string.lower(clientName), text, 1, true))
                            else
                                found = (string.lower(dbName) == text) or (clientName and string.lower(clientName) == text)
                            end
                            if found then
                                if quality then itemName = "=q"..quality.."="..itemName end
                                table.insert(AtlasLootCharDB["SearchResult"], { 0, mainData, iconData, itemName, subTextData, dataID.."|"..dataSource })
                            end
                            -- enchant or spell`
      );
    }

    fs.writeFileSync(destPath, content, 'utf8');
  }
}

// ============================================================================
// 7. Sync and Translate Database/*.lua from AtlasLoot v4.2.0
// ============================================================================

function syncDatabaseFiles() {
  const enDbDir = path.join(EN_DIR, 'Database');
  const cnDbDir = path.join(CN_DIR, 'Database');
  if (!fs.existsSync(cnDbDir)) fs.mkdirSync(cnDbDir, { recursive: true });

  for (const file of fs.readdirSync(enDbDir)) {
    const srcPath = path.join(enDbDir, file);
    const destPath = path.join(cnDbDir, file);
    if (!fs.statSync(srcPath).isFile()) continue;

    let content = fs.readFileSync(srcPath, 'utf8');

    if (file === 'Spells.lua') {
      const enchStart = content.indexOf('["enchants"]');
      const craftStart = content.indexOf('["craftspells"]');
      if (enchStart !== -1 && craftStart !== -1) {
        const header = content.slice(0, enchStart);
        let enchBlock = content.slice(enchStart, craftStart);
        let craftBlock = content.slice(craftStart);

        enchBlock = enchBlock.replace(
          /(\[(\d+)\]\s*=\s*\{[\s\S]*?\["name"\]\s*=\s*)(?:L\[)?"([^"]+)"(\]?)/g,
          (full, prefix, idStr) => {
            const id = Number(idStr);
            const zh = zhEnchantMap.get(id) || zhSpellMap.get(id);
            return zh ? `${prefix}"${escapeLuaString(zh)}"` : full;
          }
        );

        craftBlock = craftBlock.replace(
          /(\[(\d+)\]\s*=\s*\{[\s\S]*?\["name"\]\s*=\s*)(?:L\[)?"([^"]+)"(\]?)/g,
          (full, prefix, idStr) => {
            const id = Number(idStr);
            const zh = zhSpellMap.get(id) || zhEnchantMap.get(id);
            return zh ? `${prefix}"${escapeLuaString(zh)}"` : full;
          }
        );

        content = header + enchBlock + craftBlock;
      }
    } else if (
      ['Sets.lua', 'Crafting.lua', 'PvP.lua', 'WorldEvents.lua', 'Factions.lua', 'Instances.lua', 'WorldBosses.lua'].includes(
        file
      )
    ) {
      // 1. Translate v4.2.0 item rows: { <slotIdx>, <itemID>, "<icon>", "=q<N>=<name>"
      content = content.replace(
        /(\{\s*\d+\s*,\s*(\d+)\s*,\s*"[^"]*"\s*,\s*"(?:=q\d+=|=ds=|=ec1=)?)([^"#]+?)(")/g,
        (full, prefix, idStr, oldName, suffix) => {
          const id = Number(idStr);
          if (id <= 0) return full;
          const zh = zhItemMap.get(id);
          return zh ? `${prefix}${escapeLuaString(zh)}${suffix}` : full;
        }
      );

      // 2. Translate v4.2.0 enchant/spell rows: { <slotIdx>, "e<id>" or "s<id>", "<icon>", "=q<N>=<name>"
      content = content.replace(
        /(\{\s*\d+\s*,\s*"([es])(\d+)"\s*,\s*"[^"]*"\s*,\s*"(?:=q\d+=|=ds=|=ec1=)?)([^"#]+?)(")/g,
        (full, prefix, type, idStr, oldName, suffix) => {
          const id = Number(idStr);
          const zh =
            type === 'e'
              ? zhEnchantMap.get(id) || zhSpellMap.get(id)
              : zhSpellMap.get(id) || zhEnchantMap.get(id);
          return zh ? `${prefix}${escapeLuaString(zh)}${suffix}` : full;
        }
      );

      // 3. Special case in Crafting.lua for Mining1 smelting nodes
      if (file === 'Crafting.lua') {
        const miningStart = content.indexOf('Mining1 = {');
        const miningEnd = miningStart !== -1 ? content.indexOf('Herbalism1 = {', miningStart) : -1;
        if (miningStart !== -1 && miningEnd !== -1) {
          let miningBlock = content.slice(miningStart, miningEnd);
          miningBlock = miningBlock.replace(
            /(\{\s*\d+\s*,\s*(\d+)\s*,\s*"[^"]*"\s*,\s*"(?:=q\d+=|=ds=|=ec1=))([^"#]+?)(")/g,
            (full, prefix, idStr, oldName, suffix) => {
              const id = Number(idStr);
              if (MINING_SMELT_NAMES[id]) {
                return `${prefix}${MINING_SMELT_NAMES[id]}${suffix}`;
              }
              return full;
            }
          );
          content = content.slice(0, miningStart) + miningBlock + content.slice(miningEnd);
        }
      }
    }

    fs.writeFileSync(destPath, content, 'utf8');
  }
}

// ============================================================================
// 8. Sync Locale Files & WoWTranslate_ItemData.lua
// ============================================================================

function syncLocaleFiles() {
  // 8.1 Copy non-CN locales from AtlasLoot
  for (const file of [
    'locale.en.lua',
    'locale.de.lua',
    'locale.fr.lua',
    'locale.es.lua',
    'locale.ru.lua',
    'locale.kr.lua',
    'locale.tw.lua',
  ]) {
    const src = path.join(EN_DIR, 'Locale', file);
    const dst = path.join(CN_DIR, 'Locale', file);
    if (fs.existsSync(src)) fs.copyFileSync(src, dst);
  }

  // 8.2 Write merged Locale/locale.cn.lua
  let cnLocaleContent = fs.readFileSync(path.join(EN_DIR, 'Locale', 'locale.cn.lua'), 'utf8');
  const existingKeysInFile = new Set();
  const keyRe = /\[\s*"((?:[^"\\]|\\.)*)"\s*\]\s*=/g;
  let m;
  while ((m = keyRe.exec(cnLocaleContent)) !== null) {
    existingKeysInFile.add(unescapeLuaString(m[1]));
  }

  const missingLines = [];
  for (const [k, v] of zhLocaleMap.entries()) {
    if (!existingKeysInFile.has(k)) {
      missingLines.push(`\t["${escapeLuaString(k)}"] = "${escapeLuaString(v)}",`);
    }
  }

  if (missingLines.length > 0) {
    const lastBraceIdx = cnLocaleContent.lastIndexOf('}');
    if (lastBraceIdx !== -1) {
      cnLocaleContent =
        cnLocaleContent.slice(0, lastBraceIdx) +
        '\n\t-- Synced AtlasLootZHCN v4.2.0 entries\n' +
        missingLines.join('\n') +
        '\n} end)\n';
    }
  }
  fs.writeFileSync(path.join(CN_DIR, 'Locale', 'locale.cn.lua'), cnLocaleContent, 'utf8');

  // 8.3 Write sorted Locale/ItemNameOverrides.lua
  const sortedItemIds = Array.from(zhItemMap.keys()).sort((a, b) => a - b);
  const overrideLines = [
    '-- Auto-generated Chinese item name table for AtlasLootZHCN (synced with AtlasLoot)',
    'AtlasLoot_ZHCN_ItemNames = {',
  ];
  for (const id of sortedItemIds) {
    const name = zhItemMap.get(id);
    if (name) {
      overrideLines.push(`  [${id}] = "${escapeLuaString(name)}",`);
    }
  }
  overrideLines.push('}', '');
  fs.writeFileSync(path.join(CN_DIR, 'Locale', 'ItemNameOverrides.lua'), overrideLines.join('\n'), 'utf8');

  // 8.4 Update WoWTranslate/WoWTranslate_ItemData.lua if present
  // Schema:
  //   WoWTranslate_ItemEN = { [itemID] = "EnglishName", ... }
  //   WoWTranslate_ItemZH = { ["ChineseName"] = "EnglishName", ... }
  if (fs.existsSync(WOWTRANSLATE_ITEMS_PATH)) {
    const wtContent = fs.readFileSync(WOWTRANSLATE_ITEMS_PATH, 'utf8');
    const itemEN = new Map();
    const itemZH = new Map();

    // Preserve any existing valid (non-CJK) English itemID -> name entries in WoWTranslate_ItemEN
    const zhSectionIdx = wtContent.indexOf('WoWTranslate_ItemZH');
    const enSection = zhSectionIdx !== -1 ? wtContent.slice(0, zhSectionIdx) : wtContent;
    const zhSection = zhSectionIdx !== -1 ? wtContent.slice(zhSectionIdx) : '';

    for (const m of enSection.matchAll(/\[(\d+)\]\s*=\s*"((?:[^"\\]|\\.)*)"/g)) {
      const id = Number(m[1]);
      const val = unescapeLuaString(m[2]).trim();
      if (id > 0 && val && !hasCJK(val)) {
        itemEN.set(id, val);
      }
    }

    // Preserve all existing valid ["ChineseName"] = "EnglishName" entries in WoWTranslate_ItemZH
    for (const m of zhSection.matchAll(/\["((?:[^"\\]|\\.)*)"\]\s*=\s*"((?:[^"\\]|\\.)*)"/g)) {
      const zh = unescapeLuaString(m[1]).trim();
      const en = unescapeLuaString(m[2]).trim();
      if (zh && en && hasCJK(zh) && !hasCJK(en)) {
        itemZH.set(zh, en);
      }
    }

    // Merge all AtlasLoot (EN) + AtlasLootZHCN (ZH) item pairs
    for (const [id, enNameRaw] of enItemNameById.entries()) {
      const enName = (enNameRaw || '').trim();
      if (!enName || hasCJK(enName)) continue;
      itemEN.set(id, enName);
      const zhName = (SEED_ITEMS[id] || zhItemMap.get(id) || '').trim();
      if (zhName && hasCJK(zhName)) {
        itemZH.set(zhName, enName);
      }
    }

    const sortedEnIds = Array.from(itemEN.keys()).sort((a, b) => a - b);
    const sortedZhKeys = Array.from(itemZH.keys()).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    const outLines = [
      '-- WoWTranslate_ItemData.lua (synced from AtlasLoot EN and AtlasLootZHCN)',
      '-- ItemEN: itemID -> English name.  ItemZH: Chinese name -> English name.',
      'WoWTranslate_ItemEN = {',
    ];
    for (const id of sortedEnIds) {
      outLines.push(`[${id}]="${escapeLuaString(itemEN.get(id))}",`);
    }
    outLines.push('}');
    outLines.push('WoWTranslate_ItemZH = {');
    for (const zh of sortedZhKeys) {
      outLines.push(`["${escapeLuaString(zh)}"]="${escapeLuaString(itemZH.get(zh))}",`);
    }
    outLines.push('}', '');

    fs.writeFileSync(WOWTRANSLATE_ITEMS_PATH, outLines.join('\n'), 'utf8');
    console.log(
      `[WoWTranslate] Updated WoWTranslate_ItemData.lua: ${sortedEnIds.length} ItemEN entries, ${sortedZhKeys.length} ItemZH entries`
    );
  }
}

// ============================================================================
// 9. Coverage Report & Main Entry
// ============================================================================

function printCoverageReport(version) {
  let translatedItems = 0;
  const untranslatedItems = [];
  for (const [id, enName] of enItemNameById.entries()) {
    if (zhItemMap.has(id)) {
      translatedItems++;
    } else {
      untranslatedItems.push({ id, enName });
    }
  }

  const enSpellsContent = fs.readFileSync(path.join(EN_DIR, 'Database', 'Spells.lua'), 'utf8');
  let totalSpells = 0;
  let translatedSpells = 0;
  const untranslatedSpells = [];
  for (const m of enSpellsContent.matchAll(/\[(\d+)\]\s*=\s*\{([\s\S]*?)\r?\n\s{8}\},/g)) {
    totalSpells++;
    const id = Number(m[1]);
    const body = m[2];
    const enName = (body.match(/\["name"\]\s*=\s*(?:L\[)?"([^"]+)"/) || [])[1] || '';
    if (zhSpellMap.has(id) || zhEnchantMap.has(id)) {
      translatedSpells++;
    } else {
      untranslatedSpells.push({ id, enName });
    }
  }

  console.log('============================================================');
  console.log(`AtlasLootZHCN Sync Complete (Target Version: v${version})`);
  console.log('============================================================');
  console.log(`Total AtlasLoot unique items  : ${enItemNameById.size}`);
  console.log(`Translated items in zhCN      : ${translatedItems} (${((translatedItems / enItemNameById.size) * 100).toFixed(2)}%)`);
  console.log(`Remaining untranslated items  : ${untranslatedItems.length}`);
  console.log(`Total Spells/Enchants         : ${totalSpells}`);
  console.log(`Translated Spells/Enchants    : ${translatedSpells} (${((translatedSpells / totalSpells) * 100).toFixed(2)}%)`);
  console.log(`Remaining untranslated spells : ${untranslatedSpells.length}`);
  console.log(`Total ItemNameOverrides count : ${zhItemMap.size}`);
  console.log('============================================================');
  if (untranslatedItems.length > 0) {
    console.log('Sample remaining untranslated items:', untranslatedItems.slice(0, 10));
  }
}

async function main() {
  loadExistingTranslations();
  crossReferenceEnglishDatabase();

  if (DO_FETCH) {
    await fetchMissingFromTurtleTail();
  }

  cleanLegacyFiles();
  copyDirRecursiveSync(path.join(EN_DIR, 'Libs'), path.join(CN_DIR, 'Libs'));
  copyDirRecursiveSync(path.join(EN_DIR, 'Images'), path.join(CN_DIR, 'Images'));

  const version = syncTocAndBindings();
  syncCoreFiles();
  syncDatabaseFiles();
  syncLocaleFiles();
  printCoverageReport(version);
}

main().catch((err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
