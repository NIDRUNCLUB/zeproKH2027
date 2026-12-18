/* =========================================================
 * NID RUN CLUB × 2027 ZEPRO RUN 全國半程馬拉松：高雄場 團報設定檔
 * ---------------------------------------------------------
 * 要改價格、班級、時間、連結、收件網址，只要改這個檔案。
 * 其他檔案（app.js / style.css）不用動。
 * ========================================================= */
window.RACE_CONFIG = {

  /* Google Apps Script 網頁應用程式網址（部署後貼上）。
   * 留空 = 預覽模式：可以完整操作，但匯款回報不會送出。 */
  endpoint: 'https://script.google.com/macros/s/AKfycby7fFRnFZdp8qCe7m_DzynBEjhaf7xntFy4rf8v1BtutIyk7vU_BDGcEVg3MeIZfx9K/exec',

  /* NID 收單時間（台灣時間）。開放前按鈕和匯款回報會鎖住，截止時間一到自動關閉。
   * apps-script/Code.gs 的 OPEN_AT / DEADLINE 要設成一樣。
   * 測試：網址後面加 #test（例：…/zeproKH2027/#test），送出的資料會標成【測試】。 */
  openAt: '2026-12-15T16:30:00+08:00',
  /* 匯款日期最早到這天（NID 開放收單日），之後每天自動多一天 */
  payFrom: '2026-12-15',
  deadline: '2026-12-18T23:59:59+08:00',
  /* 補填連結：網址後面加 #late（例：…/zeproKH2027/#late）。給全統已報名、還沒填匯款回報的團員，收到這個時間。
   * 只收試算表「ZEPRO補填名單」上的人（收件程式檢查）；apps-script/Code.gs 的 LATE_DEADLINE 要設成一樣。 */
  lateDeadline: '2026-12-20T23:59:59+08:00',

  /* 全統運動報名網的 NID 團報連結（團隊聯絡人建立團隊後拿到的網址）。
   * 留空 = 按鈕顯示「團報連結即將開放」，匯款回報也先鎖住。 */
  teamLink: 'https://www.ctrun.com.tw/Activity?EventMain_ID=382&Register=true&ActionStr=GroupAddMember&RegisterEventRecord_Code&RegisterGroupRecord_ID=E911B476C55A61B9',

  /* 團報窗口（顯示在頁面上；前面會自動接「請洽」） */
  contact: '各班教練或 NID 官方 LINE',
  line: { id: '@eei8717i', name: 'NID 官方 LINE', url: 'https://page.line.me/eei8717i?openQrModal=true' },

  /* 大會 */
  officialUrl: 'https://www.ctrun.com.tw/Activity?EventMain_ID=382',
  raceName: '2027 ZEPRO RUN 全國半程馬拉松：高雄場',
  raceShort: 'ZEPRO RUN 高雄場',
  raceDate: '2027-04-11',

  /* 搶先報名禮：大會規定這天（含）以前完成報名並繳費才有 */
  earlyBird: { until: '2026-12-30', gift: '運動中筒襪 乙雙', note: '隨機不挑色，隨報名物資一起寄送' },

  /* 運費（NID 團報規則）：當期學員 50、當期學員的小孩 50、非當期學員 80
   * apps-script/Code.gs 的 SHIPPING 要設成一樣。 */
  shipping: { student: 50, child: 50, guest: 80 },

  /* 晶片押金：大會規定每組都要 100 元（21K、10K、4K） */
  chipDeposit: 100,

  /* 在官網「加價購」的金額上限（防打錯） */
  addonMax: 20000,
  /* 官網加購商品（全統官網「加購商品」頁的限時加購價）。團體旗幟 300 是整團加購，不放 */
  addons: [
    { id: 'tee', name: '高雄限定慢跑上衣', short: '慢跑上衣', price: 390 },
    { id: 'tank', name: '高雄限定慢跑背心', short: '慢跑背心', price: 390 },
    { id: 'shorts', name: '馬拉松紀念短褲', short: '紀念短褲', price: 390 },
    { id: 'cap', name: '高雄限定運動帽', short: '運動帽', price: 390 },
    { id: 'towel', name: '高雄限定運動浴巾', short: '運動浴巾', price: 380 },
    { id: 'bag', name: '高雄限定旅行袋', short: '旅行袋', price: 780 },
    { id: 'poncho', name: '高雄限定新版馬拉松斗篷', short: '馬拉松斗篷', price: 790 },
    { id: 'jacket', name: '輕量慢跑收納外套', short: '收納外套', price: 890 }
  ],
  addonQtyMax: 5,

  /* 匯款資訊 */
  bank: {
    name: '江凱為',
    bankCode: '822',
    bankName: '中國信託商業銀行',
    branch: '瑞光分行',
    account: '7165-4022-7006'
  },

  /* 報名組別。key 不要改；Code.gs 的 CATEGORIES 要一樣。 */
  categories: [
    { key: '21K-V', dist: '21K', plan: '超值組', label: '21K 超值組', price: 1180 },
    { key: '21K-D', dist: '21K', plan: '豪華組', label: '21K 豪華組', price: 2080 },
    { key: '10K-V', dist: '10K', plan: '超值組', label: '10K 超值組', price: 1080 },
    { key: '10K-D', dist: '10K', plan: '豪華組', label: '10K 豪華組', price: 1980 },
    { key: '4K-V',  dist: '4K',  plan: '超值組', label: '4K 超值組',  price: 980 },
    { key: '4K-D',  dist: '4K',  plan: '豪華組', label: '4K 豪華組',  price: 1880 }
  ],
  distances: {
    '21K': { start: '06:00', limit: '3 小時 30 分', rule: '須滿 18 歲', groups: '男女年齡分組' },
    '10K': { start: '06:20', limit: '2 小時 30 分', rule: '不限年齡', groups: '男女組' },
    '4K':  { start: '06:35', limit: '1 小時', rule: '不限年齡', groups: '不計名次' }
  },

  /* 大會圖片（直接連大會網站 ctrunstorage）。h＝原圖高度（寬 900），用來裁出商品照那一段 */
  images: {
    kvWide: 'https://ctrunstorage.blob.core.windows.net/images/BannerImage/1920X500450.png',
    kvSquare: 'https://ctrunstorage.blob.core.windows.net/images/BannerImage/600X600589.png',
    socks: 'https://ctrunstorage.blob.core.windows.net/filelink/PopupPic/0373.png',
    teamTee: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/5ff91201-af6a-4f9f-97b1-d37b297a75e1.jpg',
    medal: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/eee7ead4-b1d0-4633-b3a6-884dda5793c5.png'
  },
  teamTeeH: 9942,

  /* 報名物資（大會「報名物資」頁的商品圖） */
  kit: [
    { name: '高雄限定慢跑上衣', note: '短袖・上衣或背心 4 選 1', tag: '兩組都有', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/7101412c-2a72-434d-a97b-b3f3f6e674b1.jpg', h: 10775 },
    { name: '高雄限定慢跑背心', note: '上衣或背心 4 選 1', tag: '兩組都有', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/597d9933-8b9d-48fc-8f9b-4b06b212e1ac.jpg', h: 8762 },
    { name: '馬拉松紀念短褲', note: '', tag: '兩組都有', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/6e98ae4e-cd41-4056-81c6-ef4b44df147c.jpg', h: 11198 },
    { name: '高雄限定運動浴巾', note: '', tag: '豪華組', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/6e4176d8-ab45-42eb-b6f6-a3a2686f031e.jpg', h: 5509 },
    { name: '高雄限定運動帽', note: '2 選 1', tag: '豪華組', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/c81231a3-192b-4d27-998b-62bf51e63672.jpg', h: 6295 },
    { name: '輕量慢跑收納外套', note: '3 選 1', tag: '豪華組', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/58da5184-645f-4a3e-bd1f-f47959829a1e.jpg', h: 10040 }
  ],
  /* 完賽禮（兩組都有，比賽當天憑號碼布在終點領） */
  finish: [
    { name: '高雄限定新版馬拉松斗篷', note: '', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/41724850-83a2-434c-b4b0-72a6914739e5.jpg', h: 8020 },
    { name: '高雄限定旅行袋', note: '兩款隨機', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/c8c018c9-2bcc-489d-871a-e798d2d190f6.jpg', h: 7233 },
    { name: '完賽獎牌', note: '另有完賽電子證書', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/eee7ead4-b1d0-4633-b3a6-884dda5793c5.png', square: true }
  ],

  /* 比賽路線（大會「活動路線」頁） */
  routes: [
    { dist: '21K', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/4fe4166a-8f39-471a-b256-e8df06ee7491.png',
      path: ['時代大道起跑', '成功二路', '海邊路', '五福四路', '公園二路', '建國四路', '五福四路', '鼓山一路', '厚生路', '翠華路', '明誠四路', '馬卡道路', '華安街', '河西一路', '願景橋', '同盟三路', '中華四路', '時代大道終點'],
      cutoff: '08:45 前要通過 15.8K（補給站 6）' },
    { dist: '10K', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/5e0efb22-7812-415b-b0fc-233bb4b8dd71.png',
      path: ['時代大道起跑', '成功二路', '海邊路', '五福四路', '自行車專用道', '中正四路', '河東路', '中華四路', '時代大道終點'] },
    { dist: '4K', img: 'https://ctrunstorage.blob.core.windows.net/images/ArticlePic/52e5b3ef-e7b8-480f-88b7-18972f266c7d.png',
      path: ['時代大道起跑', '成功二路', '新光路', '中華五路', '時代大道終點'] }
  ],
  routeUrl: 'https://www.ctrun.com.tw/Activity/?EventMain_ID=382&Article_ID=7580',

  /* 團旗上的團名（全統「團隊名稱」） */
  teamName: 'NID RUN CLUB',

  /* 當期班級（沿用順發港都團報的清單）。每期開班不同時，直接增刪這份清單即可。 */
  classes: [
    { group: '專業跑步課程｜高雄', items: ['週二苓雅初階跑步班', '週三苓雅跑步班', '週四苓雅跑步班', '週六苓雅早跑班', '週二高大初階跑步班', '週三高大跑步班', '週四高大初階跑步班', '週一三民跑步班', '週五三民初階跑步班', '週五高科跑步班'] },
    { group: '專業跑步課程｜臺北田徑場', items: ['週一北田跑步班', '週三北田早跑班', '週三北田跑步班', '週三北田初階跑步班', '週四北田初階跑步班', '週日北田早跑班'] },
    { group: '專業跑步課程｜內湖高工', items: ['週一內湖初階跑步班', '週二內湖跑步班', '週三內湖跑步班', '週四內湖初階跑步班', '週五內湖初階跑步班'] },
    { group: '專業跑步課程｜中正紀念堂', items: ['週一中正初階跑步班', '週二中正初階跑步班', '週四中正初階跑班'] },
    { group: '專業跑步課程｜大同高中', items: ['週一大同初階跑步班', '週四大同跑步班'] },
    { group: '專業跑步課程｜中正國小', items: ['週二龍江跑步班'] },
    { group: '專業跑步課程｜板橋', items: ['週二板一初階跑步班', '週三板一跑步班', '週四板一初階跑步班', '週五板二初階跑步班'] },
    { group: '專業跑步課程｜新莊・汐止', items: ['週三新莊初階跑步班', '週五新莊跑步班', '週六汐止早跑班'] },
    { group: '跑者養成班', items: ['週一北田跑者養成班', '週四北田跑者養成班', '週五北田跑者養成班'] },
    { group: 'HYROX 跑步訓練營', items: ['週六ＨＹＲＯＸ訓練營', '週一三民ＨＹＲＯＸ訓練營'] },
    { group: '跑者肌力課程', items: ['週一北田跑者肌力1830', '週一北田跑者肌力1830(PETER)', '週一北田跑者肌力1930', '週二北田跑者肌力1830', '週二北田跑者肌力1930', '週一松江跑者肌力班（室內）', '週六松江跑者肌力班1000（室內）', '週六松江跑者肌力班1700（室內）', '週五大直跑者肌力班（室內）'] }
  ]
};
