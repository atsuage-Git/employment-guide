/**
 * 高山市 産業・雇用施策「20の資料 電子ブック（E-Book）」データ
 * 16:9横長スライド資料（先頭数値順）
 */
const EBOOK_PAGES = [
  {
    page: 1,
    code: "001",
    title: "地域の産業人材育成ロードマップ",
    subtitle: "ライフステージ別の産業人材育成・確保の総合ビジョン",
    filename: "001_地域の産業人材育成ロードマップ_1024KB.png",
    image: "images/page_01.png",
    category: "人づくり・ロードマップ",
    tags: ["人材育成", "ロードマップ", "ライフステージ", "キャリア教育", "定着支援"]
  },
  {
    page: 2,
    code: "401",
    title: "飛騨高山お仕事発見隊の取り組み",
    subtitle: "地域の未来をつくる「夢」のサイクル・産官学連携職業体験",
    filename: "401_飛騨高山お仕事発見隊の取り組み_962KB.png",
    image: "images/page_02.png",
    category: "子ども・体験教育",
    tags: ["お仕事発見隊", "職業体験", "地域通貨", "小学生", "産官学連携", "Well-being"]
  },
  {
    page: 3,
    code: "403",
    title: "ユーターンシップ紹介",
    subtitle: "飛騨で働く、飛騨で学ぶ。「ユーターンシップ」で未来のきっかけ作り",
    filename: "403_ユーターンシップ紹介_911KB.png",
    image: "images/page_03.png",
    category: "若者・Uターン",
    tags: ["ユーターンシップ", "Uターン", "会社見学", "体験型実習", "保護者相談", "地元就職"]
  },
  {
    page: 4,
    code: "404",
    title: "都市圏若手人材交流イベント",
    subtitle: "都会の若者と高山を「縁」でつなぐ！都市圏若手人材交流イベントの開催",
    filename: "404_都市圏若手人材交流イベント_913KB.png",
    image: "images/page_04.png",
    category: "都市圏交流・関係人口",
    tags: ["都市圏交流", "東京開催", "若手人材", "関係人口", "移住定着", "市内企業"]
  },
  {
    page: 5,
    code: "406",
    title: "高山市インターンシップ補助金ガイド",
    subtitle: "学生の受け入れを応援！高山市インターンシップ支援事業補助金ガイド",
    filename: "406_高山市インターンシップ補助金ガイド_977KB.png",
    image: "images/page_05.png",
    category: "企業・事業者向け",
    tags: ["インターンシップ", "補助金", "滞在費支援", "交通費支援", "学生受入", "市内事業者"]
  },
  {
    page: 6,
    code: "501",
    title: "「働く力」確保プラン",
    subtitle: "多様な人材の確保と育成を支える高山市雇用対策ビジョン",
    filename: "501_「働く力」確保プラン_1019KB.png",
    image: "images/page_06.png",
    category: "雇用創出・労働環境",
    tags: ["働く力", "雇用対策", "人材確保", "労働環境", "産業活性化"]
  },
  {
    page: 7,
    code: "501",
    title: "企業立地促進制度",
    subtitle: "新たなビジネス拠点を高山に！工場・事業所の新設・増設支援",
    filename: "501_企業立地促進制度_982KB.png",
    image: "images/page_07.png",
    category: "企業・事業者向け",
    tags: ["企業立地", "投資促進", "設備投資", "固定資産税軽減", "雇用創出"]
  },
  {
    page: 8,
    code: "502",
    title: "サテライトオフィス等開設支援補助金",
    subtitle: "豊かな自然と先進の通信環境で都市部IT企業・サテライト拠点を誘致",
    filename: "502_サテライトオフィス等開設支援補助金_873KB.png",
    image: "images/page_08.png",
    category: "都市圏交流・関係人口",
    tags: ["サテライトオフィス", "ワーケーション", "IT企業誘致", "拠点開設", "テレワーク"]
  },
  {
    page: 9,
    code: "601",
    title: "求人情報発信支援補助金の案内",
    subtitle: "市内企業の魅力的な採用活動と情報発信経費をサポート",
    filename: "601_求人情報発信支援補助金の案内_891KB.png",
    image: "images/page_09.png",
    category: "企業・事業者向け",
    tags: ["求人発信", "採用支援", "広報補助", "PR動画", "WEB求人", "市内中小企業"]
  },
  {
    page: 10,
    code: "602",
    title: "合同企業説明会",
    subtitle: "地元企業と求職者をダイレクトに結ぶ！市内最大規模のマッチングイベント",
    filename: "602_合同企業説明会_883KB.png",
    image: "images/page_10.png",
    category: "若者・就職マッチング",
    tags: ["合同企業説明会", "就活", "マッチング", "面接会", "新卒採用", "UIターン"]
  },
  {
    page: 11,
    code: "603",
    title: "創業・経営支援ガイド",
    subtitle: "新規ビジネスの立ち上げから経営強化までワンストップ伴走支援",
    filename: "603_創業・経営支援ガイド_1017KB.png",
    image: "images/page_11.png",
    category: "企業・事業者向け",
    tags: ["創業支援", "スタートアップ", "経営改善", "事業承継", "補助金", "相談窓口"]
  },
  {
    page: 12,
    code: "701",
    title: "若者地元就職支援",
    subtitle: "次代を担う若者の地元定着と魅力ある職場づくりを推進",
    filename: "701_若者地元就職支援_922KB.png",
    image: "images/page_12.png",
    category: "若者・Uターン",
    tags: ["若者就職", "地元定着", "キャリア支援", "若手育成", "魅力発信"]
  },
  {
    page: 13,
    code: "702",
    title: "高山市奨学金返済支援のご案内",
    subtitle: "地元企業に就職した若者の奨学金返済を助成し、将来を応援",
    filename: "702_高山市奨学金返済支援のご案内_1018KB.png",
    image: "images/page_13.png",
    category: "若者・Uターン",
    tags: ["奨学金返還", "若者定着", "就労支援", "生活応援", "経済支援"]
  },
  {
    page: 14,
    code: "703",
    title: "高山市若手社員セミナー",
    subtitle: "新入社員・若手社員の定着とスキルアップを応援する実践研修",
    filename: "703_高山市若手社員セミナー_884KB.png",
    image: "images/page_14.png",
    category: "人づくり・ロードマップ",
    tags: ["若手社員研修", "ビジネスマナー", "スキルアップ", "同期交流", "定着促進"]
  },
  {
    page: 15,
    code: "704",
    title: "地域ラボ・高山の活動紹介",
    subtitle: "大学・行政・産業が連携し地域課題に挑む共創・研究拠点",
    filename: "704_地域ラボ・高山の活動紹介_894KB.png",
    image: "images/page_15.png",
    category: "子ども・体験教育",
    tags: ["地域ラボ", "産官学連携", "岐阜大学", "オープンイノベーション", "地域課題解決"]
  },
  {
    page: 16,
    code: "705",
    title: "企業DX支援",
    subtitle: "デジタル技術を活用した業務効率化と新たなビジネスモデルの創出",
    filename: "705_企業DX支援_879KB.png",
    image: "images/page_16.png",
    category: "企業・事業者向け",
    tags: ["企業DX", "業務効率化", "リスキリング", "生成AI", "IT導入補助", "生産性向上"]
  },
  {
    page: 17,
    code: "706",
    title: "副業・兼業",
    subtitle: "多様な働き方の推進と都市部プロフェッショナル人材の活用",
    filename: "706_副業・兼業_868KB.png",
    image: "images/page_17.png",
    category: "雇用創出・労働環境",
    tags: ["副業兼業", "プロ人材", "多様な働き方", "外部ノウハウ導入", "柔軟な雇用"]
  },
  {
    page: 18,
    code: "707",
    title: "外国人材受け入れヒントと補助金案内",
    subtitle: "安心・円滑な外国人材の受入環境整備と共生社会の実現",
    filename: "707_外国人材受け入れヒントと補助金案内_898KB.png",
    image: "images/page_18.png",
    category: "企業・事業者向け",
    tags: ["外国人材", "特定技能", "受入補助金", "日本語学習支援", "多文化共生"]
  },
  {
    page: 19,
    code: "708",
    title: "勤労者融資",
    subtitle: "市内で働く勤労者の生活安定と福祉向上を支える低利融資制度",
    filename: "708_勤労者融資_882KB.png",
    image: "images/page_19.png",
    category: "雇用創出・労働環境",
    tags: ["勤労者融資", "生活資金", "教育資金", "住宅資金融資", "福祉支援"]
  },
  {
    page: 20,
    code: "709",
    title: "働き方改革セミナー",
    subtitle: "誰もが働きやすい職場づくりと生産性向上のための実践ノウハウ",
    filename: "709_働き方改革セミナー_990KB.png",
    image: "images/page_20.png",
    category: "雇用創出・労働環境",
    tags: ["働き方改革", "ワークライフバランス", "業務改善", "労働法規", "健康経営"]
  }
];
