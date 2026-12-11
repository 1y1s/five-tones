// instruments-data.js - 乐器数据库
// ------------------------------------------------------------------
// 数据结构说明（照着「埙」的样子写就行）：
//   每个乐器 = { category, tone, pinyin, info{...}, image?, demoVideo? }
//   · category  : 属于哪一类（gong / shang / jiao / zhi / yu）
//   · tone      : 五音里的哪一个（宫 / 商 / 角 / 徵 / 羽）
//   · pinyin    : 乐器名的拼音，卡片上显示的就是它（带声调）
//   · info      : 详细信息，字段和详情弹窗里的区块一一对应
//   · image     : 图片路径，没有就整行不写 —— 弹窗会自动生成一张带名字的占位图
//   · demoVideo : 视频路径，没有就整行不写 —— 弹窗会自动隐藏"演奏视频"那一块
//
// 这样写的好处：少一个字段不会让页面报错，只会让对应的小节不显示。
// ------------------------------------------------------------------

const instrumentsData = {
    categories: {
        gong: {
            name: "宫音乐器",
            color: "var(--accent-gong)"
        },
        shang: {
            name: "商音乐器",
            color: "var(--accent-shang)"
        },
        jiao: {
            name: "角音乐器",
            color: "var(--accent-jiao)"
        },
        zhi: {
            name: "徵音乐器",
            color: "var(--accent-zhi)"
        },
        yu: {
            name: "羽音乐器",
            color: "var(--accent-yu)"
        }
    },

    instruments: {
        /* ==================== 宫音乐器（土） ==================== */
        "埙": {
            category: "gong",
            tone: "宫",
            pinyin: "xūn",
            info: {
                chineseName: "埙",
                englishName: "XUN",
                material: "陶土、瓷、竹、玉、石、骨、树脂",
                category: "闭口吹管乐器",
                era: "新石器时代",
                types: "葫芦埙，握埙，鸳鸯埙，子母埙",
                shapeTypes: "梨形埙、笔筒埙、水滴埙、大鱼埙、牛头埙、葫芦埙",
                materialTypes: "树脂埙、紫砂埙、竹埙、陶埙、牛角埙",
                makingMethod: "注模/手工拉坯、阴干、调音、烧制、打磨、调音、上色",
                history: "埙是中国最古老的吹奏乐器之一，约有七千年的历史。最早出现在新石器时代，最初可能是先民们模仿鸟兽叫声而制作，用以诱捕猎物。周代时已发展为六孔埙，秦汉以后用于历代宫廷雅乐。",
                structure: "埙一般为圆形或椭圆形，有六孔（前四后二）。顶端有吹孔，埙体上有若干个音孔。现代改良埙有八孔、九孔、十孔等。",
                playingTechniques: "吹奏方法：口含埙的吹口，用嘴唇包住吹孔，吹气发音。常用技巧：吐音、滑音、颤音、打音、抹音等。",
                famousPlayers: "曹建国（曹正）、张维良、杜聪、刘宽忍、赵良山",
                famousMakers: "张荣华、阴育锋、王建、于连军",
                soundCharacteristics: "音色古朴、浑厚、低沉、沧桑，表现力丰富",
                application: "独奏、合奏、伴奏，常用于表现哀怨、思念、怀古等情感"
            },
            image: "images/埙.png",
            demoVideo: "videos/乐器/埙.mp4"
        },

        "笙": {
            category: "gong",
            tone: "宫",
            pinyin: "shēng",
            info: {
                chineseName: "笙",
                englishName: "SHENG",
                material: "竹（笙管）、木（笙斗）、铜（簧片）",
                category: "自由簧吹管乐器",
                era: "商周时期",
                types: "传统笙、键笙、抱笙、排笙、芦笙",
                shapeTypes: "圆笙（笙斗圆形）、方笙（笙斗方形）、扩音笙",
                materialTypes: "竹制笙管、木制笙斗、铜制簧片",
                makingMethod: "选竹、烤管、制簧（铜片削簧）、装斗、点簧定音、校音",
                history: "笙是中国古老的簧管乐器，甲骨文中的「龢」即其早期称呼，商周已用于祭祀与宴享。战国至汉代与竽并行，是宫廷雅乐的重要声部；唐代传入日本，成为雅乐「笙（しょう）」。20 世纪后经改良，出现加键笙、抱笙、排笙，音域与音量都大幅扩展。",
                structure: "由笙斗（底座）、笙管（竹管）、簧片、吹口与按孔组成。管下端插入笙斗，管内装铜制簧片，吹气或吸气都可使簧片振动发声，因此能奏和音、也能吸奏。传统多为十七簧、二十一簧。",
                playingTechniques: "呼舌、花舌、颤音（指颤）、打音、抹音、历音，以及最有特色的「和音」与「吸奏」。现代作品常用循环换气演奏长句。",
                famousPlayers: "胡天泉、牟善平、吴巍、徐超铭",
                famousMakers: "天津、苏州、河北涿州等地的民族乐器作坊",
                soundCharacteristics: "音色明亮甜美、颗粒感强，簧片振动带来独特的「笙味」，既能融合又能突出",
                application: "独奏、民族管弦乐合奏、戏曲与说唱伴奏，也是民间「吹打乐」的核心乐器之一"
            }
        },

        "竽": {
            category: "gong",
            tone: "宫",
            pinyin: "yú",
            info: {
                chineseName: "竽",
                englishName: "YU",
                material: "竹（竽管）、木或匏（竽斗）、铜（簧片）",
                category: "自由簧吹管乐器",
                era: "战国至汉代",
                types: "大竽、小竽（按管数分）",
                shapeTypes: "竽斗多作圆形，管数多在二十二至三十六管之间",
                materialTypes: "竹管、木斗、匏斗",
                makingMethod: "制斗、装管、削簧、点簧定音，工艺与笙相近而体量更大",
                history: "竽与笙同类而形制更大，战国时已盛行，是齐国等地宫廷乐队的主力，《韩非子》中「滥竽充数」的典故即指南郭处士混在三百人齐奏队伍里。汉代画像石中常见竽与瑟、建鼓合奏的场面；唐宋以后逐渐被笙取代，今已少见于实际演奏。",
                structure: "由竽斗、数十根竹管与铜簧组成，管长且多，音域比笙更低更宽，吹奏时双手抱持。",
                playingTechniques: "与笙相同：吹吸皆可发声，以和音、长音衬托为主，多用于合奏中的中低声部。",
                famousPlayers: "古代宫廷乐工集体演奏为主，今无公认的独奏名家",
                famousMakers: "战国、汉代宫廷乐器作坊（今以考古复原制作为主）",
                soundCharacteristics: "低沉宽厚、气势宏大，数十管齐鸣时有很强的铺底效果",
                application: "古代宫廷雅乐、宴乐与大型合奏，现代多见于复原演出与博物馆展演"
            }
        },

        "陶笛": {
            category: "gong",
            tone: "宫",
            pinyin: "táodí",
            info: {
                chineseName: "陶笛",
                englishName: "OCARINA",
                material: "陶土、瓷土、树脂",
                category: "闭口吹管乐器（哨口类）",
                era: "19 世纪（意大利），中国 20 世纪末普及",
                types: "单腔陶笛、双腔陶笛、三腔陶笛",
                shapeTypes: "潜艇形、水滴形、葫芦形、动物造型",
                materialTypes: "陶土烧制、瓷质、树脂注塑",
                makingMethod: "塑形、开哨口与指孔、阴干、素烧、调音修孔、施釉、釉烧",
                history: "现代陶笛由 19 世纪意大利人朱塞佩·多纳蒂在民间陶哨基础上改良定型，形似小鹅（oca），故称 ocarina。它与中国古老的埙同属「闭口吹管」家族，音孔排列却更接近竖笛。20 世纪末传入中国后，因入门容易、音色讨喜而迅速普及。",
                structure: "由哨口（发音口）、内腔与若干指孔组成，指孔越多的型号音域越宽；双腔、三腔陶笛相当于把两个或三个腔体做在一起，用来扩展音域。",
                playingTechniques: "以吐音（单吐、双吐、三吐）为基础，配合滑音、叠音、打音、气震音；高音区需控制气息，避免啸叫。",
                famousPlayers: "宗次郎（日本）、周子雷、赵方（中国陶笛推广者）",
                famousMakers: "意大利布德里奥（Budrio）工坊、台湾与景德镇的陶笛作坊",
                soundCharacteristics: "清亮通透、带一点土质的温润，高音如鸟鸣，低音近似埙",
                application: "独奏、重奏、校园音乐教学，以及动画、影视配乐中营造田园或怀旧气氛"
            }
        },

        "大鼓": {
            category: "gong",
            tone: "宫",
            pinyin: "dàgǔ",
            info: {
                chineseName: "大鼓",
                englishName: "DAGU (BASS DRUM)",
                material: "木（鼓框）、牛皮或马皮（鼓面）、金属（鼓钉、鼓环）",
                category: "膜鸣打击乐器",
                era: "先秦",
                types: "堂鼓、战鼓、书鼓、同鼓、排鼓中的大鼓",
                shapeTypes: "圆形双面鼓、桶形鼓",
                materialTypes: "木框牛皮面、木框马皮面",
                makingMethod: "选木拼框、蒙皮、钉鼓钉、上漆、调音（靠鼓钉与皮面张力）",
                history: "鼓是中国出现最早的打击乐器之一，先秦已有「鼓钟将将」的记载，用于祭祀、军旅与报时。大鼓在各代形制不同：堂鼓用于官府与戏曲，战鼓用于行军，书鼓用于说唱。今天民乐合奏中的大鼓多由堂鼓放大而来。",
                structure: "由圆形木制鼓框、两面蒙皮与鼓钉组成，鼓身一侧装有提环或鼓架；演奏时用双槌击打鼓面中央或边缘。",
                playingTechniques: "单击、双击、滚奏（密滚）、闷击（击后按槌止音）、击鼓边，强弱对比是它的主要表现手段。",
                famousPlayers: "民间锣鼓艺人世代相传；现代民族乐团中的打击乐演奏家如安志顺（《老虎磨牙》作者）",
                famousMakers: "河南、山西、河北等地的鼓厂与手工制鼓作坊",
                soundCharacteristics: "浑厚宏大、低频扎实，弱奏时也有清晰的鼓点",
                application: "戏曲锣鼓、民间吹打、节庆锣鼓、民族管弦乐的低音打击声部"
            }
        },

        "缶": {
            category: "gong",
            tone: "宫",
            pinyin: "fǒu",
            info: {
                chineseName: "缶",
                englishName: "FOU",
                material: "陶土",
                category: "陶制击奏乐器（由容器演化）",
                era: "新石器时代至先秦",
                types: "单缶、成组缶",
                shapeTypes: "大口、短颈、圆腹的陶罐形",
                materialTypes: "灰陶、红陶、印纹硬陶",
                makingMethod: "拉坯成形、拍印纹饰、阴干、烧制",
                history: "缶本是盛水盛酒的陶器，古人宴饮时击缶为节，《史记·廉颇蔺相如列传》中蔺相如逼秦王「击缶」的故事即出于此，《诗经》也有「坎其击缶」之句。2008 年北京奥运会开幕式「击缶而歌」让这一古老形式重新为人所知。",
                structure: "陶制罐体，口大腹深，以器物本身作为共鸣体，无蒙皮、无弦。",
                playingTechniques: "以手或木槌击打罐口、罐腹，改变击打位置可得到不同音色；成组演奏时常按大小排列。",
                famousPlayers: "古代宴乐中的乐工；现代多为舞台集体打击节目",
                famousMakers: "各地陶窑（今以仿古陶器工坊为主）",
                soundCharacteristics: "朴拙、短促、带陶土的空腔共鸣，成组击打时有原始的节奏力量",
                application: "古代宴饮与祭祀中的节奏乐器，现代舞台演出与传统文化展示"
            }
        },

        "葫芦笙": {
            category: "gong",
            tone: "宫",
            pinyin: "húlúshēng",
            info: {
                chineseName: "葫芦笙",
                englishName: "HULUSHENG",
                material: "葫芦（笙斗）、竹（笙管）、铜或竹（簧片）",
                category: "自由簧吹管乐器（民族乐器）",
                era: "先秦（西南少数民族地区）",
                types: "五管葫芦笙、七管葫芦笙",
                shapeTypes: "葫芦作斗、竹管穿斗而出，整体呈球形",
                materialTypes: "天然葫芦斗、竹管、铜簧",
                makingMethod: "选葫芦掏空作斗、截竹为管、装簧、按音序插管、调音",
                history: "葫芦笙广泛流传于彝、拉祜、佤、纳西等民族，云南、四川、贵州的考古与文献都显示其历史久远。它既是乐器，也是民族歌舞与婚恋习俗的一部分，常边吹边舞。",
                structure: "葫芦作气室，数根竹管插入葫芦，管内装簧片，管身开按孔；吹口在葫芦细颈处。",
                playingTechniques: "以和音、持续音为主，常配合循环换气与身体的舞蹈动作，重节奏而轻炫技。",
                famousPlayers: "各民族民间艺人（多为歌舞场合的领奏者）",
                famousMakers: "云南楚雄、红河等地的民族乐器作坊",
                soundCharacteristics: "柔和、略带鼻音，和音丰满，有强烈的民间色彩",
                application: "民族歌舞伴奏、节庆「打歌」、婚恋对歌"
            }
        },

        "土鼓": {
            category: "gong",
            tone: "宫",
            pinyin: "tǔgǔ",
            info: {
                chineseName: "土鼓",
                englishName: "TUGU (EARTHEN DRUM)",
                material: "陶土（鼓框）、兽皮（鼓面）",
                category: "膜鸣打击乐器（原始形制）",
                era: "新石器时代",
                types: "单面土鼓、双面土鼓",
                shapeTypes: "陶制筒形或罐形鼓身",
                materialTypes: "陶胎蒙皮",
                makingMethod: "陶土制鼓身、烧制、蒙兽皮、以皮条或木钉固定",
                history: "《礼记·明堂位》记载「土鼓、蒉桴、苇籥，伊耆氏之乐也」，说明土鼓是上古祭祀所用最原始的鼓。考古发现的陶鼓（如甘肃、山西出土的彩陶鼓）多与原始宗教仪式有关。",
                structure: "陶制鼓身，一端或两端蒙兽皮，鼓身常带环耳以便系绳悬挂或背挎。",
                playingTechniques: "以手拍或木槌击打鼓面，节奏简单，重在集体齐奏。",
                famousPlayers: "上古祭祀中的乐舞者（今无传承演奏者）",
                famousMakers: "原始陶窑（今以考古复原为主）",
                soundCharacteristics: "低沉、闷厚，音量不大但穿透力强",
                application: "远古祭祀与农耕仪礼，现代用于博物馆复原展示与传统文化课堂"
            }
        },

        "云锣": {
            category: "gong",
            tone: "宫",
            pinyin: "yúnluó",
            info: {
                chineseName: "云锣",
                englishName: "YUNLUO",
                material: "铜（锣面）、木（锣架）",
                category: "体鸣打击乐器",
                era: "元代",
                types: "十面云锣、十三面云锣、双云锣",
                shapeTypes: "同一木架上按音高悬列若干小锣",
                materialTypes: "铜锣面、木架",
                makingMethod: "锻铜成锣、定音（磨边调音）、按音高装架",
                history: "云锣又称「云璈」，元代已见于宫廷与民间乐队，明清广泛用于鼓吹乐与宗教音乐。山西、河北的吹打乐与西安鼓乐中都少不了它。",
                structure: "木架上横列若干面小铜锣，每面一音，音高由锣面大小与厚薄决定；演奏时用小槌敲击。",
                playingTechniques: "单击、双击、滚奏，讲究「点子」清晰；快速乐段常用双槌交替。",
                famousPlayers: "西安鼓乐、河北吹歌等乐种中的打击乐手",
                famousMakers: "苏州、武汉等地的铜响器作坊",
                soundCharacteristics: "清脆、琳琅，余音短而亮，像一串金属的雨点",
                application: "民间吹打乐、西安鼓乐、宗教音乐、民族管弦乐"
            }
        },

        "低音编磬": {
            category: "gong",
            tone: "宫",
            pinyin: "dīyīn biānqìng",
            info: {
                chineseName: "低音编磬",
                englishName: "LOW BIANQING",
                material: "石灰岩、玉石",
                category: "体鸣打击乐器（石制）",
                era: "商周",
                types: "编磬（成组）、特磬（单件）；低音编磬为其中音区较低的一组",
                shapeTypes: "倨句形（折尺状）石片，按大小厚薄依次悬挂",
                materialTypes: "青石、玉石、石灰岩",
                makingMethod: "选石、切割成形、钻孔、磨锉调音、按音高编悬于木架",
                history: "磬是「金石之乐」中的石，商代已有单件特磬，西周形成按音高编悬的编磬，与编钟配合构成雅乐的核心。曾侯乙墓出土的编磬与编钟同架陈设，是先秦音乐水平的实证。",
                structure: "若干折尺形石片悬挂于木架（簨簴），石片越大越厚则音越低；低音编磬即其中尺寸最大的一组。",
                playingTechniques: "以小槌（或玉槌）敲击石片下角发声，讲究音色统一与余音控制。",
                famousPlayers: "古代雅乐乐工；今多见于复原乐团",
                famousMakers: "先秦宫廷石工作坊（今以考古复原制作为主）",
                soundCharacteristics: "清越、冷冽、余音悠长，有「金石之声」的穿透力",
                application: "宫廷雅乐、祭祀典礼；现代民族管弦乐中作为特色低音打击乐器"
            }
        },

        /* ==================== 商音乐器（金） ==================== */

        "编钟": {
            category: "shang",
            tone: "商",
            pinyin: "biānzhōng",
            info: {
                chineseName: "编钟",
                englishName: "BIANZHONG",
                material: "青铜",
                category: "体鸣打击乐器（青铜）",
                era: "西周至战国",
                types: "甬钟、钮钟、镈钟",
                shapeTypes: "合瓦形钟体，按大小音高依次悬挂于钟架",
                materialTypes: "青铜（铜锡铅合金）",
                makingMethod: "合范铸造、铸后磨锉调音（调钟腔内壁）、按音高编悬",
                history: "编钟是先秦礼乐的核心重器，「钟鸣鼎食」即指贵族生活。西周形成八件一组的制度，战国达到顶峰——1978 年湖北随州曾侯乙墓出土编钟 65 件，总音域五个半八度，且每钟可发两个不同音（正鼓音与侧鼓音），改写了中国音乐史。",
                structure: "钟体呈合瓦形（不是圆的，这样才能发出两个音），有钟枚、钟乳、钲部与舞部；顶部为甬（悬挂用）或钮，整组挂在曲尺形钟架（簨簴）上。",
                playingTechniques: "用木槌撞正鼓部与侧鼓部可得两个音；大钟用撞木。演奏讲究音色统一、余音衔接，常与编磬、瑟、笙合奏。",
                famousPlayers: "古代宫廷乐师；现代如湖北省博物馆编钟乐团",
                famousMakers: "先秦王室铸钟工坊（今以随州、苏州等地的复原铸造团队为主）",
                soundCharacteristics: "宏大、庄严、余音绵长，一钟双音，低音浑厚高音清越",
                application: "宫廷雅乐、祭祀典礼；现代用于复原演出、国乐舞台与大型庆典"
            }
        },

        "铜钹": {
            category: "shang",
            tone: "商",
            pinyin: "tóngbó",
            info: {
                chineseName: "铜钹",
                englishName: "CYMBALS (BO)",
                material: "响铜（铜锡合金）",
                category: "体鸣打击乐器（对击）",
                era: "南北朝（经西域传入）",
                types: "大钹、小钹（镲）、水镲",
                shapeTypes: "两片圆形铜板，中央隆起成「碗」",
                materialTypes: "响铜锻打",
                makingMethod: "熔铜、锻打成形、旋边、定音、淬火",
                history: "钹随佛教与西域乐舞传入中原，南北朝已见于寺院伎乐，唐宋进入宫廷与民间。它与锣、鼓组成「锣鼓」，是戏曲与吹打乐中最有爆发力的音色。",
                structure: "两片同形铜板，中心隆起部分称「碗」，碗顶钻孔系布条以便持握。",
                playingTechniques: "对击（正面相撞）、磨击（边缘摩擦出「沙沙」声）、闷击（击后按住止音）、单打（一片吊起用槌击）。",
                famousPlayers: "戏曲锣鼓与民间吹打乐中的打击乐手",
                famousMakers: "武汉、苏州等地的铜响器作坊",
                soundCharacteristics: "明亮、爆裂、金属泛音丰富，强弱幅度极大",
                application: "戏曲锣鼓、民间吹打、秧歌社火、民族管弦乐"
            }
        },

        "锣": {
            category: "shang",
            tone: "商",
            pinyin: "luó",
            info: {
                chineseName: "锣",
                englishName: "LUO (GONG)",
                material: "响铜（铜锡合金）",
                category: "体鸣打击乐器",
                era: "汉代（一说更早）",
                types: "大锣、小锣、堂锣、筛锣、马锣",
                shapeTypes: "圆形铜盘，中央有「脐」（凸起），四周有边",
                materialTypes: "响铜锻打",
                makingMethod: "熔铜、反复锻打、旋光、定音（敲打脐部调整音高）",
                history: "锣在中国流传极广，汉代已有记载，明清随戏曲兴盛而分工细化：大锣定气势、小锣点细节。它也是最早传入西方的中国乐器之一，交响乐里的「Tam-tam」即源于此。",
                structure: "圆形铜盘，中央凸起的「脐」决定音高，边缘折边决定音色；演奏时左手提绳、右手持槌。",
                playingTechniques: "重击、轻击、闷击（击后用手按住）、筛锣（连续轻击制造滚动的余音）、边击。",
                famousPlayers: "戏曲乐队鼓师与打击乐手",
                famousMakers: "武汉、苏州、河北等地的铜响器作坊",
                soundCharacteristics: "洪亮、扩散、余音长，重击如雷、轻击如钟",
                application: "戏曲锣鼓、民间节庆、吹打乐、交响乐与影视配乐"
            }
        },

        "高音古筝": {
            category: "shang",
            tone: "商",
            pinyin: "gāoyīn gǔzhēng",
            info: {
                chineseName: "高音古筝",
                englishName: "SOPRANO GUZHENG",
                material: "桐木（面板）、红木或紫檀（边框）、尼龙钢丝弦",
                category: "弹拨乐器（筝的高音制式）",
                era: "战国（筝）；高音制式 20 世纪",
                types: "小筝（130cm 左右）、高音筝、便携筝",
                shapeTypes: "长方形音箱，面设可移动的雁柱（琴码），弦数多为 21 弦",
                materialTypes: "桐木面、硬木框、尼龙缠钢丝弦",
                makingMethod: "选桐木面板、拼框、上弦、装雁柱、开音孔、调音",
                history: "筝于战国时期已流行于秦地，故称「秦筝」。传统筝多为 16 弦，20 世纪增至 21 弦并形成系列化制式，其中琴体较短、音区偏高的一类被称为高音筝，常用于合奏的高音声部与儿童教学。",
                structure: "由面板、底板、边框构成共鸣箱，弦由前岳山过雁柱到后岳山；移动雁柱可改变音高，因此能转调、能按滑。",
                playingTechniques: "摇指（长音）、刮奏（滑过数弦）、托劈、勾抹、按音与滑音、扫摇，双手技法可奏复调。",
                famousPlayers: "王中山、项斯华、周望、林玲",
                famousMakers: "上海、扬州、兰考等地的筝坊",
                soundCharacteristics: "高音区明亮清脆、颗粒分明，泛音如珠落玉盘",
                application: "民族管弦乐高音声部、重奏、独奏与中小学器乐教学"
            }
        },

        "高音唢呐": {
            category: "shang",
            tone: "商",
            pinyin: "gāoyīn suǒnà",
            info: {
                chineseName: "高音唢呐",
                englishName: "SOPRANO SUONA",
                material: "柏木或红木（杆）、芦苇（哨片）、铜（喇叭口、芯子）",
                category: "双簧吹管乐器",
                era: "金元时期（经波斯、阿拉伯传入）",
                types: "高音、中音、低音唢呐，以及加键唢呐",
                shapeTypes: "圆锥形木杆，上细下粗，下端接铜制喇叭口",
                materialTypes: "木杆、芦苇哨、铜碗",
                makingMethod: "选木旋杆、开音孔、车铜碗、制哨片（芦苇压片）、装配调音",
                history: "唢呐源自波斯、阿拉伯的「surnāy」，金元时期经丝绸之路传入，明代已广泛用于军乐与民间。因其音量宏大、穿透力强，成为婚丧嫁娶、节庆秧歌里最有存在感的乐器，民间俗称「喇叭」。",
                structure: "由哨片（发声）、芯子（调节音准）、木杆（开八个音孔）与铜喇叭口（扩音）四部分组成。",
                playingTechniques: "循环换气（长音不断）、花舌、滑音、颤音、打音、咔腔（模仿人声、鸟鸣），高音区可超吹。",
                famousPlayers: "刘英、郭雅志、郝玉岐、石海彬",
                famousMakers: "河北、山东、天津等地的唢呐作坊",
                soundCharacteristics: "高亢嘹亮、穿透力极强，欢快时热烈、悲恸时苍凉",
                application: "民间婚丧礼俗、吹打乐、戏曲伴奏、民族管弦乐与《百鸟朝凤》类独奏名曲"
            }
        },

        "钟": {
            category: "shang",
            tone: "商",
            pinyin: "zhōng",
            info: {
                chineseName: "钟",
                englishName: "BELL",
                material: "青铜、铁",
                category: "体鸣打击乐器（单件）",
                era: "商周",
                types: "朝钟、梵钟（寺院大钟）、镈、铎",
                shapeTypes: "圆筒形或合瓦形，上有钮或甬，下口敞开",
                materialTypes: "青铜、铸铁",
                makingMethod: "合范铸造、铸后磨锉调音、装钮悬梁",
                history: "钟是中国最早的青铜乐器之一，商代已有单件大钟用于祭祀。编钟之外，寺院与城楼所用的巨型单件钟（梵钟、朝钟）承担报时与仪式功能，「夜半钟声到客船」写的正是这类钟。",
                structure: "圆筒或合瓦形钟体，顶部有钮（悬挂）或甬（插柄），钟腔内有音脊；下口敞开使声音向外扩散。",
                playingTechniques: "以撞木或钟槌撞击钟体下部，讲究一击之后让余音自然衰减，不叠击。",
                famousPlayers: "寺院钟头、古代宫廷钟人",
                famousMakers: "古代铸钟工坊（如北京钟厂传统工艺）",
                soundCharacteristics: "深沉、悠远、余音极长，能传数里",
                application: "寺院报时与法事、城楼报时、宫廷仪式；现代多见于钟楼景点与大型庆典"
            }
        },

        "高音磬": {
            category: "shang",
            tone: "商",
            pinyin: "gāoyīn qìng",
            info: {
                chineseName: "高音磬",
                englishName: "SOPRANO QING",
                material: "石灰岩、玉石",
                category: "体鸣打击乐器（石制）",
                era: "商周",
                types: "特磬（单件）、编磬中的高音组",
                shapeTypes: "倨句形（折尺形）石片，上有一孔悬挂",
                materialTypes: "青石、玉石",
                makingMethod: "选石、切割、钻孔、磨锉调音（磨薄则音高）",
                history: "磬是「八音」中「石」的代表，商代已有单件特磬用于祭祀。西周后按音高编悬成编磬，与编钟相配，「金石之声」成为雅乐的代称。高音磬即编磬中尺寸较小、音区较高的一组。",
                structure: "折尺形石片，上端钻孔穿绳悬于木架，敲击其下角发声；石片越小越薄，音越高。",
                playingTechniques: "用小槌敲击石片下角，注意力度均匀；合奏时与编钟交替，形成「金石相和」。",
                famousPlayers: "古代雅乐乐工；今见于复原乐团",
                famousMakers: "先秦石工（今以复原制作为主）",
                soundCharacteristics: "清亮、干脆、余音清冷，有金属般的「磬音」",
                application: "宫廷雅乐、祭祀典礼，现代民族管弦乐中的特色高音打击乐"
            }
        },

        "三角铁": {
            category: "shang",
            tone: "商",
            pinyin: "sānjiǎotiě",
            info: {
                chineseName: "三角铁",
                englishName: "TRIANGLE",
                material: "高碳钢",
                category: "体鸣打击乐器（金属）",
                era: "18 世纪（欧洲）",
                types: "大号、中号、小号三角铁",
                shapeTypes: "一根钢条弯成等边三角形，一角开口",
                materialTypes: "弹簧钢",
                makingMethod: "钢条弯折成形、焊接（或锻接）闭口、淬火、调音",
                history: "三角铁起源于欧洲民间，18 世纪进入管弦乐队，莫扎特、贝多芬都曾使用。20 世纪中国民族管弦乐借鉴西洋打击乐编制后，它也被吸收进来，常用来点缀轻盈、闪烁的音色。",
                structure: "钢条弯成三角形，底边开口不完全闭合，用绳悬挂以减少阻尼；配一根钢槌。",
                playingTechniques: "槌击内边、外边或三边滚奏；轻击如铃、重击可很尖锐，止音用手握住。",
                famousPlayers: "交响乐团与民族乐团打击乐手",
                famousMakers: "德国、土耳其及国内打击乐器厂",
                soundCharacteristics: "清澈、细亮、穿透力强，余音带高频泛音",
                application: "管弦乐、民族管弦乐、影视配乐中的色彩性点缀"
            }
        },

        "板胡": {
            category: "shang",
            tone: "商",
            pinyin: "bǎnhú",
            info: {
                chineseName: "板胡",
                englishName: "BANHU",
                material: "椰壳或木（琴筒）、桐木（面板）、硬木（琴杆）、马尾（弓）",
                category: "弓弦乐器（胡琴类）",
                era: "明清（梆子腔兴起后）",
                types: "高音板胡、中音板胡、次中音板胡",
                shapeTypes: "琴筒呈半球形，面板为薄木板（故名「板」胡）",
                materialTypes: "椰壳筒、桐木面板、乌木或红木杆",
                makingMethod: "选椰壳制筒、刨薄桐木板、装杆、蒙板、上弦、装千斤与琴码",
                history: "板胡是梆子腔戏曲的产物，明清随秦腔、豫剧、河北梆子兴起而成熟。它以薄木板代替蟒皮作面板，音色比二胡更亮更「尖」，正好能穿过锣鼓与人声。",
                structure: "由琴筒（椰壳）、桐木面板、琴杆、千斤、琴码与两根弦组成；弓夹在两弦之间拉奏。",
                playingTechniques: "快弓、抖弓、跳弓、滑揉（大幅滑音揉弦）、砍弓，滑音用得极多，带强烈的地方风味。",
                famousPlayers: "刘明源、沈诚、李恒",
                famousMakers: "河北、陕西、河南等地的胡琴作坊",
                soundCharacteristics: "高亢、清脆、穿透力强，略带「沙」的粗粝感",
                application: "梆子戏主奏、北方说唱与民间小戏伴奏、独奏（《秦腔牌子曲》）"
            }
        },

        "金属口弦": {
            category: "shang",
            tone: "商",
            pinyin: "jīnshǔ kǒuxián",
            info: {
                chineseName: "金属口弦",
                englishName: "JAW HARP (METAL)",
                material: "黄铜、钢",
                category: "体鸣乐器（簧振类）",
                era: "唐代（文献称「铁簧」）",
                types: "单簧口弦、多簧口弦",
                shapeTypes: "框式（金属框内装一片簧舌）",
                materialTypes: "黄铜、弹簧钢",
                makingMethod: "锻片、锉出簧舌、淬火调音、弯框成形",
                history: "口弦在各民族中广为流传，文献中的「簧」「铁簧」即指此类。金属口弦多见于回、蒙古、彝、纳西、达斡尔等民族，青年男女常以之传情，也被称为「会说话的乐器」。",
                structure: "一个金属框，中间一条可振动的簧舌；演奏时把框含在唇间，一手拨动簧舌，靠口腔与舌位变化放大不同泛音。",
                playingTechniques: "拨奏、弹奏（用手指弹框）、以气息与舌位改变共鸣，从而「奏」出旋律；讲究泛音控制。",
                famousPlayers: "各民族口弦艺人（多为民歌场合的女性演奏者）",
                famousMakers: "宁夏、内蒙古、云南等地的民间匠人",
                soundCharacteristics: "音量小、泛音丰富、带鼻音般的嗡鸣，近距离听非常动人",
                application: "民歌伴奏、独奏、青年社交与情感表达"
            }
        },

        /* ==================== 角音乐器（木/竹） ==================== */

        "竹笛": {
            category: "jiao",
            tone: "角",
            pinyin: "zhúdí",
            info: {
                chineseName: "竹笛",
                englishName: "BAMBOO FLUTE (DIZI)",
                material: "苦竹、紫竹、芦苇（笛膜）",
                category: "横吹吹管乐器（开管、有膜）",
                era: "汉代（前身可追至新石器骨笛）",
                types: "梆笛、曲笛、中音笛、低音笛",
                shapeTypes: "单管横吹，管身开吹孔、膜孔、六个按孔与若干出音孔",
                materialTypes: "苦竹、紫竹、湘妃竹",
                makingMethod: "选竹、烤直、打通竹节、开孔（吹孔/膜孔/按孔）、校音、缠线、上漆",
                history: "中国在新石器时代已有骨笛（河南贾湖骨笛距今约八千年），竹笛在汉代趋于成熟，张骞通西域后横吹之风更盛。唐宋時笛已是歌诗伴奏的主角，明清形成梆笛（为梆子腔伴奏）与曲笛（为昆曲伴奏）两大系统。",
                structure: "一根竹管，靠吹孔边棱发声；膜孔上贴芦苇内膜，使音色变得脆亮有「笛膜声」；六个按孔配合超吹可奏两个多八度。",
                playingTechniques: "颤音、叠音、赠音、打音（江南丝竹「颤叠赠打」）、历音、滑音、吐音（单/双/三吐）、循环换气。",
                famousPlayers: "赵松庭、俞逊发、詹永明、张维良、戴亚",
                famousMakers: "浙江余杭（中泰）、苏州、贵州玉屏等笛箫作坊",
                soundCharacteristics: "清脆、明亮、有穿透力，膜音带特殊的「嗡嗡」亮度",
                application: "独奏、戏曲伴奏（昆曲/梆子）、江南丝竹、民族管弦乐、影视配乐"
            }
        },

        "箫": {
            category: "jiao",
            tone: "角",
            pinyin: "xiāo",
            info: {
                chineseName: "箫",
                englishName: "XIAO (VERTICAL FLUTE)",
                material: "紫竹、苦竹、湘妃竹",
                category: "竖吹吹管乐器（开管、无膜）",
                era: "汉代（「羌笛」演进而来）",
                types: "琴箫、南音洞箫、玉屏箫",
                shapeTypes: "单管竖吹，顶端为吹口（U 形或 V 形），管身开音孔",
                materialTypes: "紫竹、黄竹、玉屏竹",
                makingMethod: "选竹（讲究竹节均匀）、通节、开吹口、开音孔、校音、烙花或刻字",
                history: "箫的前身是汉代的竖吹「笛」（羌笛），唐宋以后竖吹者称箫、横吹者称笛，分工才明确。它音色含蓄，与古琴最相配，「琴箫合奏」成为文人音乐的经典形式。",
                structure: "单管竹制，顶端吹口为内切斜面，气流沿管壁边棱发音；管身六个按孔（另有出音孔），无膜孔，故音色比笛温润。",
                playingTechniques: "气震音（腹震）、指颤音、叠音、打音、倚音；讲究气息绵长与音色的「静」，忌用强烈吐音。",
                famousPlayers: "张维良、戴树红、谭宝硕（香港）",
                famousMakers: "苏州、贵州玉屏、浙江等地的箫坊",
                soundCharacteristics: "幽远、含蓄、略带气声，低音区尤其沉静",
                application: "琴箫合奏、独奏、昆曲与南音伴奏、文人雅集与禅意配乐"
            }
        },

        "篪": {
            category: "jiao",
            tone: "角",
            pinyin: "chí",
            info: {
                chineseName: "篪",
                englishName: "CHI",
                material: "竹",
                category: "横吹吹管乐器（两端闭口、有底）",
                era: "商周至先秦",
                types: "五孔篪、七孔篪、八孔篪",
                shapeTypes: "竹管两端封闭，管身开吹孔与指孔，另有一组出音孔",
                materialTypes: "竹",
                makingMethod: "选竹、通节后封住两端、开吹孔与指孔、校音",
                history: "篪是先秦雅乐中的重要乐器，《诗经》有「伯氏吹埙，仲氏吹篪」之句，比喻兄弟和睦。曾侯乙墓出土的两支篪是现存最早的实物，形制清楚：两端封闭、五孔。汉代以后逐渐失传，今有复原品。",
                structure: "竹管两端以自然竹节封闭，吹孔开在近端，指孔分布于管身，另有出音孔；闭口使气流在管内形成特定驻波，音色比笛沉静。",
                playingTechniques: "双手横持，以边棱音发声，指法近似笛而更依赖气息控制；讲究音色的「和」与「静」。",
                famousPlayers: "先秦雅乐乐工（今以复原演奏为主）",
                famousMakers: "先秦制管工匠（今以复原制作为主）",
                soundCharacteristics: "柔润、沉静、略带呜咽，比笛暗、比箫亮",
                application: "先秦宫廷雅乐与宴乐，现代见于复原演出与古乐研究"
            }
        },

        "排箫": {
            category: "jiao",
            tone: "角",
            pinyin: "páixiāo",
            info: {
                chineseName: "排箫",
                englishName: "PAN FLUTE (PAIXIAO)",
                material: "竹、木、金属",
                category: "多管吹管乐器（一管一音）",
                era: "先秦",
                types: "单排、双排（双翼）、按管数分的十三管/十六管/二十二管",
                shapeTypes: "若干闭管按长短依次排列，呈梯形或翼形",
                materialTypes: "竹管、木管、金属管",
                makingMethod: "截管定长（管长决定音高）、封底、按音阶排列、装框绑扎",
                history: "「箫」在先秦本指排箫，甲骨文中已有其象形字，曾侯乙墓出土过两支排箫。它在欧洲独立发展为「排箫（pan flute）」，罗马尼亚的格奥尔基·赞菲尔让它闻名世界。",
                structure: "一排长短不一的闭管，下端封闭、上端为吹口；管越长音越低，演奏时平移吹奏不同管。",
                playingTechniques: "平移吹奏（靠移动管身换音）、滑音（气流转管）、颤音；不能像笛那样用指法变化音高，故装饰音全靠气息与移动。",
                famousPlayers: "杜聪（中国）、格奥尔基·赞菲尔（罗马尼亚）",
                famousMakers: "苏州、贵州等地的竹管作坊",
                soundCharacteristics: "空灵、通透、带「风吹过」的气感，泛音清澈",
                application: "独奏、影视配乐（常用于表现辽阔、苍茫），民族管弦乐中的色彩乐器"
            }
        },

        "木笛": {
            category: "jiao",
            tone: "角",
            pinyin: "mùdí",
            info: {
                chineseName: "木笛",
                englishName: "RECORDER",
                material: "枫木、梨木、黄杨木、合成材料",
                category: "竖吹吹管乐器（哨口类）",
                era: "欧洲中世纪至巴洛克",
                types: "高音（Soprano）、中音（Alto）、次中音、低音木笛",
                shapeTypes: "圆锥形或圆柱形管身，带哨口（风道）与指孔",
                materialTypes: "硬木（枫木、梨木、黄杨）、树脂",
                makingMethod: "车木成形、开风道与哨口、钻指孔、调音（修孔与内膛）",
                history: "木笛在欧洲中世纪已流行，巴洛克时期是重要的独奏与合奏乐器，巴赫、亨德尔都为其写作；18 世纪后一度衰落，20 世纪随「古乐复兴运动」与中小学音乐教育重新普及，也成为中国课堂常见的入门乐器。",
                structure: "管内有风道（哨口）把气流导向边棱发声，指孔排列按半音阶设计，因此指法比竹笛复杂但转调方便。",
                playingTechniques: "单吐、双吐、连音、指颤、气颤；高音靠「半孔」与超吹获得。",
                famousPlayers: "弗兰斯·布吕根（Frans Brüggen）、米希尔·施奈德（Michala Petri）",
                famousMakers: "德国 Moeck、日本 Zen-On 等厂商",
                soundCharacteristics: "温润、圆整、略带木质的沙沙气声，各音区音量均衡",
                application: "巴洛克室内乐、古乐演奏、中小学音乐教学与重奏"
            }
        },

        "中高音二胡": {
            category: "jiao",
            tone: "角",
            pinyin: "zhōnggāoyīn èrhú",
            info: {
                chineseName: "中高音二胡",
                englishName: "MEZZO-SOPRANO ERHU",
                material: "红木或紫檀（琴筒、琴杆）、蟒皮（琴膜）、马尾（弓）",
                category: "弓弦乐器（胡琴类）",
                era: "唐宋（前身奚琴）；现代制式 20 世纪",
                types: "二胡、中胡、高胡、中高音二胡（按音区划分）",
                shapeTypes: "六角或八角形琴筒，细长琴杆，两轴两弦",
                materialTypes: "老红木筒、蟒皮膜、丝弦或钢弦",
                makingMethod: "制筒（六块木片拼合）、蒙蟒皮、装杆与轴、上弦、装千斤与琴码、调音",
                history: "二胡前身是唐宋的奚琴、嵇琴，元代经蒙古传入中原称「胡琴」。20 世纪刘天华改革其形制与演奏法，使其成为独奏乐器；此后为适应合奏需要，出现了音区介于二胡与中胡之间的中高音二胡。",
                structure: "琴筒（共鸣箱）一端蒙蟒皮，琴杆穿筒而过，两弦经千斤、琴码到筒底；弓夹在内外弦之间摩擦发声。",
                playingTechniques: "长弓、分弓、快弓、跳弓、抛弓、揉弦（滚揉/压揉/滑揉）、滑音、泛音、拨弦。",
                famousPlayers: "刘天华、闵惠芬、宋飞、于红梅、邓建栋",
                famousMakers: "苏州、上海、北京等地的胡琴作坊",
                soundCharacteristics: "接近人声、柔中带刚，中高音区明亮而不刺耳",
                application: "民族管弦乐中高音声部、重奏、戏曲与影视配乐"
            }
        },

        "柳琴": {
            category: "jiao",
            tone: "角",
            pinyin: "liǔqín",
            info: {
                chineseName: "柳琴",
                englishName: "LIUQIN",
                material: "桐木或红木（面板/背板）、硬木（琴杆）、钢弦",
                category: "弹拨乐器",
                era: "清代（1950 年代改良定型）",
                types: "三弦柳琴（旧制）、四弦柳琴（今通行）",
                shapeTypes: "梨形小音箱，短颈，二十四品左右",
                materialTypes: "桐木面、硬木背、尼龙缠钢丝弦",
                makingMethod: "拼板制箱、装琴杆与品、开音孔、上弦、装琴码与拨片",
                history: "柳琴原流行于苏北、鲁南，因形似柳叶得名，旧称「土琵琶」「柳叶琴」，长期为柳琴戏伴奏。1950 年代经王惠然等人改良（增至四弦、二十四品、改用钢丝弦），音域扩展到三个八度，成为民族管弦乐的高音弹拨声部。",
                structure: "小型梨形共鸣箱，短琴杆上密排品柱，四弦五度定弦；用拨片（义甲）弹奏。",
                playingTechniques: "弹挑、双弹、扫弦、轮指（长轮/短轮）、推拉、泛音、闷音。",
                famousPlayers: "王惠然、王红艺、张鑫华",
                famousMakers: "江苏徐州、山东临沂等地的乐器厂",
                soundCharacteristics: "清脆、明亮、颗粒极强，像「珠落玉盘」的高音版",
                application: "柳琴戏伴奏、民族管弦乐高音弹拨、独奏与重奏"
            }
        },

        "木琴": {
            category: "jiao",
            tone: "角",
            pinyin: "mùqín",
            info: {
                chineseName: "木琴",
                englishName: "XYLOPHONE",
                material: "红木、紫檀（音条）、藤或毛线（槌头）",
                category: "体鸣打击乐器（有固定音高）",
                era: "东南亚（加美兰乐队）；欧洲 19 世纪",
                types: "木琴、马林巴（加共鸣管）、钟琴（金属）",
                shapeTypes: "硬木音条按音阶横向排列于架上，下方可设共鸣管",
                materialTypes: "红木音条、藤槌、金属架",
                makingMethod: "刨削木条（中部薄、两端厚以定音）、调音、装架、配槌",
                history: "木琴在东南亚的加美兰乐队中已有数百年历史，非洲也有类似形制；19 世纪传入欧洲后被纳入管弦乐，圣桑《骷髅之舞》用它模仿骨头的敲击声。中国民族乐队 20 世纪吸收其为色彩打击乐器。",
                structure: "音条下方中段被削薄，敲击时两端自由振动；音条下装共鸣管可增大音量（马林巴即此原理）。",
                playingTechniques: "单击、滚奏、双槌/四槌和弦，槌头材质（藤、毛线、橡胶）决定音色软硬。",
                famousPlayers: "管弦乐团与民族乐团的打击乐手",
                famousMakers: "日本 Yamaha、美国 Musser 及国内打击乐器厂",
                soundCharacteristics: "清脆、木质温暖、衰减快，颗粒分明不拖泥带水",
                application: "管弦乐、民族管弦乐、儿童音乐与影视配乐中的轻快段落"
            }
        },

        "筚篥": {
            category: "jiao",
            tone: "角",
            pinyin: "bìlì",
            info: {
                chineseName: "筚篥",
                englishName: "BILI (GUANZI)",
                material: "竹、木（管身）、芦苇（哨片）",
                category: "双簧吹管乐器",
                era: "汉代（经丝绸之路传入），唐代盛行",
                types: "大筚篥、小筚篥；今称「管子」（大管/小管）",
                shapeTypes: "直筒形管身，上端插苇哨，管身开八孔",
                materialTypes: "竹管、木管、苇哨",
                makingMethod: "选竹或木旋管、开孔、制苇哨、装配调音",
                history: "筚篥源自西域（今中亚一带的管乐器），汉代经丝绸之路传入，唐代是宫廷「胡部乐」的主角，音色悲凉，常写进边塞诗。宋代以后在民间演化为「管子」，成为北方吹打乐的领奏乐器，并传入朝鲜（觱篥）、日本（筚篥）。",
                structure: "管身上端插一片苇制双簧哨，下端开口；管身开八个按孔（前七后一），靠哨片振动发声。",
                playingTechniques: "循环换气、花舌、颤音、滑音、打音、超吹；哨片含在唇间，靠唇压控制音高与音色。",
                famousPlayers: "北方吹打乐艺人；现代如胡志厚（管子）、李国英",
                famousMakers: "河北、山西、北京等地的管乐作坊",
                soundCharacteristics: "苍凉、悲壮、略带沙哑的鼻音，弱奏时呜咽、强奏时凌厉",
                application: "北方吹打乐领奏、佛教音乐（智化寺京音乐）、戏曲伴奏、独奏"
            }
        },

        "木叶": {
            category: "jiao",
            tone: "角",
            pinyin: "mùyè",
            info: {
                chineseName: "木叶",
                englishName: "LEAF WHISTLE",
                material: "树叶（榕树、柚木、桔树等柔韧叶片）",
                category: "吹奏乐器（叶片振动）",
                era: "远古民间（文献见唐代）",
                types: "单叶吹、双叶吹",
                shapeTypes: "一片椭圆形树叶，绷紧含于唇间",
                materialTypes: "榕树叶、桔树叶、柚叶（以柔韧、厚薄适中为佳）",
                makingMethod: "选叶、洗净、稍加揉软、绷紧贴唇",
                history: "木叶是最古老的乐器形态之一，唐代《通典》已有「衔叶而啸」的记载，白居易诗中也写到「叶」声。苗、侗、壮、彝、土家等民族至今保留吹木叶的传统，多用于山野对歌传情。",
                structure: "无固定结构，以叶片本身为振动体，靠唇、齿、舌与气流控制音高。",
                playingTechniques: "双唇轻抿叶片中部，气流使叶片振动，靠气息强弱与唇齿位置变化奏出旋律；技巧全凭口传心授。",
                famousPlayers: "苗、侗、壮等民族的民间歌手（多为对歌场合）",
                famousMakers: "无专门制作者，吹者自选自采",
                soundCharacteristics: "清亮、带「叶颤」的沙沙声，近似哨音，穿透山野",
                application: "山歌对唱、节庆社交、民间自娱；现代舞台上的民族特色节目"
            }
        },

        /* ==================== 徵音乐器（火） ==================== */

        "琵琶": {
            category: "zhi",
            tone: "徵",
            pinyin: "pípa",
            info: {
                chineseName: "琵琶",
                englishName: "PIPA",
                material: "红木、紫檀（背板）、桐木（面板）、钢丝尼龙弦",
                category: "弹拨乐器",
                era: "汉代（经西域传入），唐代鼎盛",
                types: "文曲琵琶、武曲琵琶；五弦琵琶（唐制）",
                shapeTypes: "梨形音箱，曲项四弦，设相与品",
                materialTypes: "硬木背板、桐木面板、尼龙缠钢丝弦",
                makingMethod: "拼板制箱、蒙面板、装琴颈与相品、开音孔、上弦、装缚弦与琴码",
                history: "琵琶由西域经丝绸之路传入，汉代已有「批把」之名（指弹奏手法），唐代达到高峰——敦煌壁画中琵琶是乐队首席，《十面埋伏》《阳春白雪》等名曲流传至今。曲项琵琶的梨形音箱与横抱演奏姿势，正是胡乐血统的印记。",
                structure: "梨形共鸣箱上装琴颈，颈部为「相」、腹部为「品」，四弦六相二十四品；右手用义甲弹奏，左手按弦。",
                playingTechniques: "弹、挑、滚、轮指（长轮/半轮）、扫、拂、摭分、推拉（改变音高）、吟揉、绞弦、煞弦、泛音，文武曲风格差异极大。",
                famousPlayers: "刘德海、章红艳、杨靖、吴玉霞",
                famousMakers: "上海、北京、苏州等地的琵琶工坊",
                soundCharacteristics: "颗粒分明、刚柔并济，武曲如「大珠小珠落玉盘」，文曲清雅细腻",
                application: "独奏、民族管弦乐首席弹拨、评弹与戏曲伴奏、影视配乐"
            }
        },

        "古琴": {
            category: "zhi",
            tone: "徵",
            pinyin: "gǔqín",
            info: {
                chineseName: "古琴",
                englishName: "GUQIN",
                material: "桐木或杉木（面板）、梓木（底板）、蚕丝或尼龙钢丝（弦）、玉石（徽）",
                category: "弹拨乐器（七弦）",
                era: "先秦",
                types: "伏羲式、神农式、仲尼式、连珠式、落霞式",
                shapeTypes: "狭长音箱，面弧形、底平，十三个徽位",
                materialTypes: "老杉木面、梓木底、鹿角霜灰胎、大漆、丝弦",
                makingMethod: "选材、挖槽腹、合板、裹麻布、上灰胎（鹿角霜+生漆）、髹漆、装徽与雁足、上弦",
                history: "琴是中国最古老的弹弦乐器之一，先秦已用于祭祀与自娱，孔子、伯牙（《高山流水》）皆善琴。汉代定型为七弦十三徽，唐宋形成完备的琴学体系，2003 年古琴被列入联合国「人类口头和非物质遗产代表作」。",
                structure: "面板弧、底板平，构成共鸣腔；七根弦由岳山过龙龈，底部有雁足；琴面十三个「徽」标示泛音位置。",
                playingTechniques: "右手擘、托、抹、挑、勾、剔、打、摘、轮、拨剌；左手吟、猱、绰、注、按、泛。讲究「声少韵多」，一个音可带很长余韵。",
                famousPlayers: "管平湖、吴景略、查阜西、龚一、李祥霆",
                famousMakers: "唐代雷威、雷霄等「雷氏琴」；今有王鹏、马维衡等斫琴家",
                soundCharacteristics: "低沉、悠远、余韵绵长，音量小而韵味深，泛音清如钟磬",
                application: "文人独奏与自娱、「琴棋书画」之首，琴箫合奏，影视与禅修配乐"
            }
        },

        "三弦": {
            category: "zhi",
            tone: "徵",
            pinyin: "sānxián",
            info: {
                chineseName: "三弦",
                englishName: "SANXIAN",
                material: "红木、乌木（琴杆、琴鼓）、蟒皮（鼓面）、钢丝或尼龙弦",
                category: "弹拨乐器（无品）",
                era: "元代",
                types: "大三弦、小三弦（曲弦）、四胡化的蒙古三弦",
                shapeTypes: "方形或椭圆形小音箱（琴鼓），细长琴杆，三弦无品",
                materialTypes: "硬木杆鼓、蟒皮面、钢弦",
                makingMethod: "制鼓（木框蒙蟒皮）、装杆、开轴孔、上弦、装琴码",
                history: "三弦一般认为在元代由中亚的弦乐器演变而来，明代已广泛用于说唱与戏曲。因无品、音量大、音色硬朗，特别适合为大鼓书、京韵大鼓等说唱「托腔保调」。",
                structure: "小音箱（琴鼓）两面蒙蟒皮，细长琴杆上无品柱，三根弦（多按四度+五度定弦）；用义甲弹奏。",
                playingTechniques: "弹挑、滚（密弹）、扫、摭、搬（按弦变音）、滑音、打音，无品使其滑音与揉弦非常自由。",
                famousPlayers: "白凤岩（京韵大鼓三弦）、王玉、赵承伟",
                famousMakers: "北京、天津、苏州等地的乐器作坊",
                soundCharacteristics: "硬朗、铮铮有金石声、颗粒粗壮，穿透力强",
                application: "京韵大鼓等说唱伴奏、京剧与昆曲乐队、民族管弦乐、独奏"
            }
        },

        "月琴": {
            category: "zhi",
            tone: "徵",
            pinyin: "yuèqín",
            info: {
                chineseName: "月琴",
                englishName: "YUEQIN (MOON LUTE)",
                material: "桐木（面板）、红木（背板、琴杆）、钢丝尼龙弦",
                category: "弹拨乐器",
                era: "唐代（由阮演变）",
                types: "京剧月琴、彝族月琴（弦子）",
                shapeTypes: "圆形扁平音箱（如满月，故名），短颈",
                materialTypes: "桐木面、硬木背、尼龙缠钢丝弦",
                makingMethod: "拼板制圆箱、装短颈与品、开音孔、上弦、装琴码",
                history: "月琴由唐代的阮咸演变而来，因圆形音箱似满月而得名，清代已在京剧文场中定型。它在彝族地区另有独立的「弦子」传统，用于「跳月」歌舞。",
                structure: "圆形共鸣箱、短琴杆，四弦（两组同音）或三弦，设八品左右；用拨片弹奏。",
                playingTechniques: "弹挑、轮指、扫弦、推拉、打音；京剧月琴讲究「撮、点」的节奏衬托。",
                famousPlayers: "京剧月琴名家（如尚长荣乐队合作者）、彝族民间艺人",
                famousMakers: "北京、云南楚雄等地的乐器作坊",
                soundCharacteristics: "清脆、弹跳感强、音头明显，音量不大但节奏性强",
                application: "京剧文场伴奏、彝族歌舞（跳月）、民乐合奏与儿歌伴奏"
            }
        },

        "扬琴": {
            category: "zhi",
            tone: "徵",
            pinyin: "yángqín",
            info: {
                chineseName: "扬琴",
                englishName: "YANGQIN (DULCIMER)",
                material: "桐木或桦木（音箱）、钢丝与铜丝（弦）、竹（琴竹/槌）",
                category: "击弦乐器",
                era: "明末（经海路自波斯、阿拉伯传入）",
                types: "401 型、402 型、小扬琴、电动扬琴",
                shapeTypes: "梯形或蝴蝶形扁平音箱，弦列交叉，双面设码",
                materialTypes: "桐木面板、钢弦铜弦、竹制琴竹",
                makingMethod: "拼板制箱、装弦轴与码子、上弦（百余根）、校音、装架",
                history: "扬琴明末经海路传入广东沿海，初称「洋琴」「蝴蝶琴」，后成为说唱与戏曲的伴奏主力（如山东琴书、四川扬琴）。20 世纪经改良定型为 401/402 型，音域达四个八度，成为民族管弦乐中的「钢琴」。",
                structure: "扁平梯形共鸣箱上架设多排码子，弦分左右两组交叉排列，用两支竹制琴竹击弦发声，一音常对应两三根同音弦。",
                playingTechniques: "单音（单击）、双音、轮竹（滚奏）、颤竹、滑竹、反竹（竹尾击弦）、拨弦、抓弦，双手独立可奏复调。",
                famousPlayers: "项祖华、李玲玲、刘月宁、黄河",
                famousMakers: "北京、上海、天津等地的扬琴厂",
                soundCharacteristics: "明亮、结实、余音较长，兼具颗粒与和声厚度",
                application: "独奏、民族管弦乐、说唱与戏曲伴奏、重奏"
            }
        },

        "火不思": {
            category: "zhi",
            tone: "徵",
            pinyin: "huǒbùsī",
            info: {
                chineseName: "火不思",
                englishName: "KHOBUS",
                material: "红木、松木（音箱）、羊肠弦或尼龙弦",
                category: "弹拨乐器（蒙古族）",
                era: "元代",
                types: "三弦火不思、四弦火不思",
                shapeTypes: "梨形或瓢形音箱，长颈，琴头向后弯折",
                materialTypes: "硬木背板、松木面板、羊肠弦",
                makingMethod: "整木挖制或拼板制箱、装长颈与轴、上弦、装码",
                history: "火不思是蒙古族传统弹拨乐器，元代随蒙古势力进入中原，《元史·礼乐志》有明确记载，明清时在蒙古地区继续流传，后一度濒危，20 世纪后期经复原重新出现在舞台上。",
                structure: "瓢形共鸣箱、长琴颈、琴头后折，三或四弦，设品；演奏时抱于胸前或斜挎。",
                playingTechniques: "弹挑、扫弦、轮指、打音，常边弹边唱，与长调、短调民歌配合。",
                famousPlayers: "蒙古族民间艺人；现代如内蒙古歌舞剧院的火不思演奏者",
                famousMakers: "内蒙古呼和浩特等地的民族乐器作坊",
                soundCharacteristics: "浑厚、略带鼻音，低音饱满，有草原的辽阔感",
                application: "蒙古族民歌伴奏、民族歌舞、民族管弦乐中的特色弹拨"
            }
        },

        "热瓦普": {
            category: "zhi",
            tone: "徵",
            pinyin: "rèwǎpǔ",
            info: {
                chineseName: "热瓦普",
                englishName: "RAWAP",
                material: "桑木、杏木（音箱）、羊皮或蟒皮（蒙面）、钢丝弦",
                category: "弹拨乐器（维吾尔族）",
                era: "14 世纪前后（喀什一带）",
                types: "喀什热瓦普、多朗热瓦普、牧羊人热瓦普",
                shapeTypes: "瓢形（半球形）音箱，细长琴颈，琴头弯曲",
                materialTypes: "桑木音箱、羊皮/蟒皮蒙面、钢丝弦",
                makingMethod: "挖木为瓢、蒙皮、装颈与轴、上弦、装码与拨片",
                history: "热瓦普是维吾尔族最具代表性的弹拨乐器，14 世纪前后已见于喀什、和田一带，是「十二木卡姆」的核心伴奏乐器。它音量不大但音色独特，与手鼓、艾捷克共同构成木卡姆的骨架。",
                structure: "半球形音箱蒙羊皮或蟒皮，细长琴颈上设品（或缠丝为品），五至七弦（含共鸣弦）；用拨片弹奏。",
                playingTechniques: "弹挑、滚奏、扫弦、滑音、吟揉，常以快速音型与手鼓节奏咬合。",
                famousPlayers: "维吾尔族木卡姆艺人；现代如努斯来提·瓦吉丁乐团的独奏者",
                famousMakers: "新疆喀什、莎车等地的乐器作坊",
                soundCharacteristics: "明亮、带金属光泽与皮膜的「硬」，节奏感极强",
                application: "十二木卡姆、维吾尔歌舞（麦西热甫）、民族管弦乐"
            }
        },

        "艾捷克": {
            category: "zhi",
            tone: "徵",
            pinyin: "àijiékè",
            info: {
                chineseName: "艾捷克",
                englishName: "GHIJEK",
                material: "核桃木或杏木（琴筒）、羊皮或蟒皮、马尾（弓）",
                category: "弓弦乐器（维吾尔族）",
                era: "清代（一说更早）",
                types: "喀什艾捷克、多朗艾捷克、哈密艾捷克",
                shapeTypes: "球形或半球形木制琴筒，立式演奏，琴杆细长",
                materialTypes: "木筒蒙皮、丝弦或钢弦、马尾弓",
                makingMethod: "旋木为筒、蒙皮、装杆与轴、上弦、装码与千斤",
                history: "艾捷克是维吾尔族、乌孜别克族的弓弦乐器，清代文献已有记载。它立在地上或夹于两膝演奏，音色柔美，是木卡姆乐队中的「歌者之声」，与热瓦普、手鼓配合。",
                structure: "木制球形琴筒蒙皮作共鸣箱，细长琴杆上装轴，一至三根主弦（另有共鸣弦）；弓在两弦间摩擦发声。",
                playingTechniques: "长弓、分弓、跳弓、揉弦、滑音、泛音，常模仿人声的拖腔。",
                famousPlayers: "维吾尔族木卡姆艺人",
                famousMakers: "新疆喀什、乌鲁木齐等地的民族乐器作坊",
                soundCharacteristics: "柔美、圆润、略带鼻音，接近人声的抒情",
                application: "十二木卡姆、维吾尔民歌伴奏、民族管弦乐"
            }
        },

        "高胡": {
            category: "zhi",
            tone: "徵",
            pinyin: "gāohú",
            info: {
                chineseName: "高胡",
                englishName: "GAOHU",
                material: "红木（琴筒、琴杆）、蟒皮、钢丝弦、马尾（弓）",
                category: "弓弦乐器（胡琴类）",
                era: "20 世纪 20 年代（广东）",
                types: "高胡（高音二胡）、粤胡",
                shapeTypes: "较小琴筒（圆筒或八角），琴杆较短，两弦",
                materialTypes: "硬木筒、蟒皮膜、钢弦",
                makingMethod: "制筒、蒙蟒皮、装杆与轴、上弦、装千斤与琴码",
                history: "高胡由二胡改造而来，1920 年代广东音乐家吕文成把二胡的丝弦换成钢弦、把琴筒缩小、定弦提高，创造出明亮华美的「高胡」，从此成为广东音乐的领奏乐器，也被粤剧吸收。「粤胡」即其别名。",
                structure: "与二胡相似但琴筒更小、弦更细、定弦更高；演奏时两腿夹住琴筒下半部，以控制音色与音量。",
                playingTechniques: "夹筒演奏（这是它最独特的一点）、滑音、加花、衬音、快弓、泛音，广东音乐讲究「华彩、轻快、俏丽」。",
                famousPlayers: "吕文成（创制者）、余其伟、甘尚时",
                famousMakers: "广州、苏州等地的胡琴作坊",
                soundCharacteristics: "明亮、华美、清越，高音区有光泽，滑音带浓郁的岭南味",
                application: "广东音乐领奏、粤剧伴奏、民族管弦乐高音弦乐声部"
            }
        },

        "板鼓": {
            category: "zhi",
            tone: "徵",
            pinyin: "bǎngǔ",
            info: {
                chineseName: "板鼓",
                englishName: "BANGU",
                material: "硬木（鼓框）、牛皮（鼓面）、竹（鼓签）",
                category: "膜鸣打击乐器",
                era: "唐代（「羯鼓」系统演变）",
                types: "单面板鼓、堂鼓化的「大板鼓」",
                shapeTypes: "厚木圆框，单面蒙皮，鼓心小而凸",
                materialTypes: "硬木框、牛皮面",
                makingMethod: "木框车制、蒙牛皮、绷紧钉固、调音（靠皮面张力）",
                history: "板鼓又称「单皮鼓」「小鼓」，由唐代羯鼓一系演变而来，明清成为戏曲乐队的「指挥」——鼓师用鼓签打出的「鼓点」统摄全场的节奏与身段，京剧的「锣鼓经」全靠它领奏。",
                structure: "厚木圆框单面蒙皮，鼓面中央（鼓心）面积小、张力大，故音高而脆；演奏时用两根竹制鼓签（或一签一板）。",
                playingTechniques: "单击、双击、滚奏、撕边（快速密击）、闷击、打鼓边；「板」与「鼓」交替打出「板眼」。",
                famousPlayers: "京剧鼓师（如白登云、赓金群一脉）",
                famousMakers: "北京、天津、苏州等地的鼓厂",
                soundCharacteristics: "清脆、点密、音头极硬，强弱变化细微而精准",
                application: "京剧及各类戏曲的乐队指挥、民间吹打、说唱伴奏"
            }
        },

        /* ==================== 羽音乐器（水） ==================== */

        "古筝": {
            category: "yu",
            tone: "羽",
            pinyin: "gǔzhēng",
            info: {
                chineseName: "古筝",
                englishName: "GUZHENG",
                material: "桐木（面板）、红木或楠木（边框）、尼龙钢丝弦",
                category: "弹拨乐器",
                era: "战国（秦地）",
                types: "二十一弦筝、转调筝、蝶式筝、钢丝筝",
                shapeTypes: "长方形音箱，面设雁柱，两端有岳山",
                materialTypes: "桐木面、硬木框、尼龙缠钢丝弦",
                makingMethod: "选桐木面板、拼框合板、装岳山与弦轴、上弦、装雁柱、调音",
                history: "筝战国时已流行于秦，故称「秦筝」，李斯《谏逐客书》有「弹筝搏髀」之语。历代弦数从五弦、十二弦增至十六弦，20 世纪定型为二十一弦，并发展出转调筝、蝶式筝等形制。",
                structure: "面板与底板围成共鸣箱，弦由前岳山经雁柱架到后岳山；移动雁柱可改变音高，左手按弦可制造「4」「7」与滑音。",
                playingTechniques: "托、劈、勾、抹、撮、摇指、刮奏、按音、上下滑音、颤音、扫摇、双手轮抹，技法极为丰富。",
                famousPlayers: "王中山、项斯华、周望、林玲、袁莎",
                famousMakers: "上海、扬州、河南兰考等地的筝坊",
                soundCharacteristics: "清亮华丽、行云流水，低音浑厚高音晶莹，滑音带独特韵味",
                application: "独奏、民族管弦乐、重奏、影视配乐与流行音乐改编"
            }
        },

        "阮": {
            category: "yu",
            tone: "羽",
            pinyin: "ruǎn",
            info: {
                chineseName: "阮",
                englishName: "RUAN",
                material: "桐木（面板）、红木（背板与琴杆）、尼龙钢丝弦",
                category: "弹拨乐器",
                era: "汉代（「秦琵琶」），晋代得名",
                types: "小阮、中阮、大阮、低音阮",
                shapeTypes: "圆形音箱，直颈，长琴杆密排品柱",
                materialTypes: "桐木面、硬木背、尼龙缠钢丝弦",
                makingMethod: "拼板制圆箱、蒙面板、装琴颈与品、开音孔、上弦装码",
                history: "阮起源于汉代，是当时的「秦琵琶」，因晋代「竹林七贤」中的阮咸擅弹而得名。唐代极为盛行，宋代后一度衰落，20 世纪经改良形成小阮、中阮、大阮、低音阮的完整声部，成为民族管弦乐的中坚。",
                structure: "圆形共鸣箱上装长琴颈，四弦、二十四品左右，定弦多为五度；音孔开在面板两侧。",
                playingTechniques: "弹挑、滚奏、扫弦、轮指、推拉、泛音、闷音；中阮音色圆润，适合长音与和声铺垫。",
                famousPlayers: "冯满天、徐阳、刘星",
                famousMakers: "北京、上海、苏州等地的阮制作工坊",
                soundCharacteristics: "圆润、醇厚、温和，像「民乐中的大提琴」，融合度极高",
                application: "民族管弦乐中音声部、伴奏与和声、独奏（冯满天《天高云淡》）"
            }
        },

        "箜篌": {
            category: "yu",
            tone: "羽",
            pinyin: "kōnghóu",
            info: {
                chineseName: "箜篌",
                englishName: "KONGHOU",
                material: "桐木（面板）、硬木（共鸣箱）、尼龙钢丝弦",
                category: "弹拨乐器（竖琴类）",
                era: "汉代（经西域传入），明清失传，20 世纪复原",
                types: "卧箜篌、竖箜篌、凤首箜篌；现代雁柱箜篌",
                shapeTypes: "角形（弓形）框架，双排弦，雁柱排列如凤翼",
                materialTypes: "桐木面板、硬木框、尼龙钢丝弦",
                makingMethod: "弯木为框、装面板与共鸣箱、装弦轴、双排上弦、装雁柱调音",
                history: "箜篌汉代经西域传入，分卧、竖两类，《孔雀东南飞》「十三能织素，十四学裁衣，十五弹箜篌」可见其在汉魏的普及。唐宋仍盛，明代后逐渐失传；20 世纪 80 年代经崔君芝等人与乐器厂合作复原出现代雁柱箜篌，音域达五个多八度。",
                structure: "弓形或角形框架上张双排弦，弦下端经雁柱固定于共鸣箱；双手各弹一排，可奏和声与复调。",
                playingTechniques: "双手琶音、刮奏（glissando）、泛音、揉弦、压颤（改变音高），双排弦还可奏「同音异色」。",
                famousPlayers: "崔君芝、吴琳",
                famousMakers: "苏州、沈阳等地的箜篌制作工坊",
                soundCharacteristics: "清澈、透明、如泉水叮咚，泛音华丽，余音悠长",
                application: "独奏、民族管弦乐（《丝路花雨》配乐）、影视与舞台大型作品"
            }
        },

        "瑟": {
            category: "yu",
            tone: "羽",
            pinyin: "sè",
            info: {
                chineseName: "瑟",
                englishName: "SE",
                material: "桐木、梓木（面板与底板）、丝弦",
                category: "弹拨乐器（古代）",
                era: "先秦",
                types: "二十五弦瑟、二十三弦瑟、十九弦瑟",
                shapeTypes: "长方形音箱，一弦一柱，弦数多",
                materialTypes: "桐木面、梓木底、丝弦",
                makingMethod: "挖制或拼板制箱、装岳山与弦轴、上丝弦、逐一装柱调音",
                history: "瑟是先秦「琴瑟」并称的重要乐器，《诗经》「窈窕淑女，琴瑟友之」即指此。曾侯乙墓出土十二件瑟，弦数多为二十五弦，可见其先秦已高度成熟。汉代以后逐渐被筝取代，今有复原品用于古乐演出。",
                structure: "长方形共鸣箱，弦数多（常见二十五弦），每弦下设一柱（可移动以调音），双手同时弹奏可奏和声。",
                playingTechniques: "双手弹弦（一手旋律一手低音），另有按弦、滑音；因弦多柱密，和声能力比琴更强。",
                famousPlayers: "先秦乐工；今见于复原乐团与古乐演奏",
                famousMakers: "先秦乐器工坊（今以复原制作为主）",
                soundCharacteristics: "浑厚、温润、余音丰厚，低音有厚度而不浑浊",
                application: "先秦宫廷宴乐与祭祀，现代复原演出、古乐研究与影视配乐"
            }
        },

        "筑": {
            category: "yu",
            tone: "羽",
            pinyin: "zhù",
            info: {
                chineseName: "筑",
                englishName: "ZHU",
                material: "木（音箱与颈）、竹（击弦的「竹尺」）、丝弦",
                category: "击弦乐器（古代）",
                era: "战国至汉代",
                types: "五弦筑、十三弦筑",
                shapeTypes: "细长音箱，一端较宽，弦张于上，以竹尺击之",
                materialTypes: "木箱、丝弦、竹尺",
                makingMethod: "挖木为箱、装颈与轴、张弦、装柱调音",
                history: "筑是战国、秦汉流行的击弦乐器，《史记·刺客列传》记载高渐离「击筑」为荆轲送行于易水，荆轲和而歌「风萧萧兮易水寒」，是这件乐器最著名的历史场景。长沙马王堆汉墓曾出土筑的实物，汉代以后逐渐失传。",
                structure: "细长木制音箱，一端张弦、一端为按弦的颈，弦以竹尺（「筑尺」）击打发声，左手按弦改变音高。",
                playingTechniques: "以竹尺击弦，左手按弦取音，可奏滑音与颤音；音色近于「击弦」与「擦弦」之间。",
                famousPlayers: "高渐离（战国）",
                famousMakers: "战国、汉代乐器工坊（今以考古复原为主）",
                soundCharacteristics: "悲凉、激越，带木质的硬朗与丝弦的沙音",
                application: "战国秦汉的宴乐与民间歌唱伴奏；现代见于复原演出与古乐研究"
            }
        },

        "葫芦丝": {
            category: "yu",
            tone: "羽",
            pinyin: "húlúsī",
            info: {
                chineseName: "葫芦丝",
                englishName: "HULUSI",
                material: "葫芦（气室）、竹（主管与副管）、铜（簧片）",
                category: "自由簧吹管乐器（傣族等）",
                era: "明清（云南德宏一带）",
                types: "传统三管葫芦丝、超七孔葫芦丝、双管葫芦丝",
                shapeTypes: "葫芦作气室，一根主管加一至两根副管，整体呈葫芦形",
                materialTypes: "天然葫芦、竹管、铜簧",
                makingMethod: "掏空葫芦、装主管与副管、装铜簧片、开指孔、调音",
                history: "葫芦丝流传于云南德宏的傣族、阿昌族、德昂族地区，由葫芦笙与竹管簧片乐器结合演化而来，明清已见记载。20 世纪后期因《月光下的凤尾竹》《有一个美丽的地方》等曲目流行全国，成为最普及的民族吹管乐器之一。",
                structure: "葫芦作气室，主管开七个指孔奏旋律，副管常发固定的持续音（五度音），吹吸皆可发声。",
                playingTechniques: "循环换气、滑音、叠音、打音、颤音、双吐、虚指颤音（傣族特色「傣味」）。",
                famousPlayers: "龚全国、哏德全、李春华",
                famousMakers: "云南德宏、昆明的葫芦丝作坊",
                soundCharacteristics: "柔美、圆润、带鼻音的甜，像轻声说话",
                application: "傣族民歌与节庆、独奏、校园器乐教学、旅游演出"
            }
        },

        "巴乌": {
            category: "yu",
            tone: "羽",
            pinyin: "bāwū",
            info: {
                chineseName: "巴乌",
                englishName: "BAWU",
                material: "竹（管身）、铜（簧片）",
                category: "自由簧吹管乐器（彝、哈尼、傣等民族）",
                era: "清代（云南）",
                types: "单管巴乌、双管巴乌；横吹式与竖吹式",
                shapeTypes: "细竹管，一端装铜簧，管身开指孔",
                materialTypes: "竹管、铜簧",
                makingMethod: "选竹管、装铜簧片、开指孔、堵孔调音、缠线装饰",
                history: "巴乌主要流传于云南红河、思茅一带的彝、哈尼、傣、佤等民族，多用于青年男女的爱情表达，被称为「会说话的乐器」。20 世纪后期经改良（加键、扩音域）后进入专业舞台。",
                structure: "竹管上开指孔，管端装一片铜制簧片（自由簧），吹气使簧片振动，全部指孔按闭时的最低音为筒音。",
                playingTechniques: "循环换气、滑音、打音、叠音、颤音、吐音；横吹巴乌与竖吹巴乌指法相近。",
                famousPlayers: "龚全国、哏德全、王亚军",
                famousMakers: "云南红河、昆明等地的民族乐器作坊",
                soundCharacteristics: "低沉、柔婉、略带鼻音，比葫芦丝更暗更深情",
                application: "云南民族音乐、独奏（《竹楼情歌》）、民族管弦乐"
            }
        },

        "洞箫": {
            category: "yu",
            tone: "羽",
            pinyin: "dòngxiāo",
            info: {
                chineseName: "洞箫",
                englishName: "DONGXIAO",
                material: "竹（以竹节贯通者为佳）、漆",
                category: "竖吹吹管乐器（开管、无膜）",
                era: "唐宋（前身为汉魏竖吹笛）",
                types: "南音洞箫（尺八形制）、琴箫、普通六孔洞箫",
                shapeTypes: "单管竖吹，管身竹节中通（「洞」即通之意），吹口为 U 形或外切",
                materialTypes: "紫竹、石竹、漆饰竹管",
                makingMethod: "选竹（南音洞箫讲究「十目九节」）、通节、开吹口与指孔、校音、上漆",
                history: "「洞箫」原指管身竹节通透的竖吹竹管，唐宋以后与横吹的「笛」分家。福建南音的洞箫保留了较古老的形制（粗长、九节十目、V 形吹口），被视为汉魏竖吹笛的活化石。",
                structure: "单管竹制，管身竹节全部打通形成贯通的气柱，顶端吹口边棱发声，管身开指孔（南音洞箫为六孔前、二孔后）。",
                playingTechniques: "气震音、指颤、叠音、打音、赠音；南音洞箫讲究「箫弦法」，与琵琶、二弦、三弦严密咬合。",
                famousPlayers: "南音艺人（如泉州南音乐团的洞箫手）、张维良",
                famousMakers: "福建泉州、苏州等地的箫坊",
                soundCharacteristics: "深沉、浑厚、气声明显，低音区如诉如叹",
                application: "南音「上四管」、琴箫合奏、独奏、传统戏曲与文人音乐"
            }
        },

        "坠胡": {
            category: "yu",
            tone: "羽",
            pinyin: "zhuìhú",
            info: {
                chineseName: "坠胡",
                englishName: "ZHUIHU",
                material: "木（琴筒）、桐木或蟒皮（面板）、马尾（弓）",
                category: "弓弦乐器（胡琴类）",
                era: "清代（河南、山东）",
                types: "坠胡（大坠胡）、坠琴",
                shapeTypes: "琴筒较小（圆筒或八角），琴杆很长，两弦",
                materialTypes: "木筒、桐木板或蟒皮、丝弦或钢弦",
                makingMethod: "制筒、蒙板或皮、装长杆与轴、上弦、装千斤与琴码",
                history: "坠胡因伴奏「河南坠子」而得名，由三弦与小三弦的形制演化，清代在河南、山东一带成型。琴杆长、把位大，滑音幅度极大，能模仿人声与方言语调，后来也用于吕剧等地方戏曲。",
                structure: "小琴筒配超长琴杆，指距宽，两弦按四五度定弦；弓夹于两弦之间。",
                playingTechniques: "大滑音（可跨八度）、甩音、揉弦、快弓、抖弓，最擅长模仿说话与哭声，诙谐夸张。",
                famousPlayers: "河南坠子的琴师群体",
                famousMakers: "河南开封、山东菏泽等地的胡琴作坊",
                soundCharacteristics: "明亮、鼻音重、滑音夸张，带强烈的说唱味与喜剧感",
                application: "河南坠子、吕剧、山东琴书伴奏，现代也用于民乐独奏（《夸山东》）"
            }
        },

        "马头琴": {
            category: "yu",
            tone: "羽",
            pinyin: "mǎtóuqín",
            info: {
                chineseName: "马头琴",
                englishName: "MORIN KHUUR",
                material: "松木或枫木（琴箱）、马皮或蟒皮（面板）、马尾（弦与弓）",
                category: "弓弦乐器（蒙古族）",
                era: "蒙古汗国时期（13 世纪）",
                types: "传统马头琴、现代改良马头琴（木面）、低音马头琴",
                shapeTypes: "梯形或倒梯形琴箱，琴头雕刻马头，两弦",
                materialTypes: "木箱、皮面或木面、尼龙弦或马尾弦",
                makingMethod: "制琴箱、蒙面、雕马头琴首、装杆与轴、上弦、装码",
                history: "马头琴是蒙古族最具代表性的乐器，13 世纪已在蒙古草原流传，琴首雕马头，传说与牧人与白马的故事相连。20 世纪经改良（木面、尼龙弦、定弦统一）后音量增大，成为世界知名的独奏乐器，2003 年被列入联合国非物质文化遗产。",
                structure: "梯形琴箱、无品长颈、两弦（多按四度或五度定弦），弓在两弦外摩擦发声；传统琴弦与弓毛均用马尾。",
                playingTechniques: "长弓、连弓、跳弓、双音、泛音、指颤、滑音，以及模仿马嘶、风声的特殊技法。",
                famousPlayers: "齐·宝力高、布林、达日玛",
                famousMakers: "内蒙古呼和浩特、锡林郭勒等地的马头琴作坊",
                soundCharacteristics: "苍茫、深沉、近似人声与马嘶，低音浑厚高音清亮",
                application: "蒙古族长调与民歌伴奏、独奏（《万马奔腾》）、影视配乐、民族管弦乐"
            }
        }

        // @@YU_END@@
    }
};

// 按类别组织的乐器列表
const instrumentsByCategory = {
    gong: ["埙", "笙", "竽", "陶笛", "大鼓", "缶", "葫芦笙", "土鼓", "云锣", "低音编磬"],
    shang: ["编钟", "铜钹", "锣", "高音古筝", "高音唢呐", "钟", "高音磬", "三角铁", "板胡", "金属口弦"],
    jiao: ["竹笛", "箫", "篪", "排箫", "木笛", "中高音二胡", "柳琴", "木琴", "筚篥", "木叶"],
    zhi: ["琵琶", "古琴", "三弦", "月琴", "扬琴", "火不思", "热瓦普", "艾捷克", "高胡", "板鼓"],
    yu: ["古筝", "阮", "箜篌", "瑟", "筑", "葫芦丝", "巴乌", "洞箫", "坠胡", "马头琴"]
};