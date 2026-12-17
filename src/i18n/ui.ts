// 介面文字固定中文；跟著平台（力扣中國／國際版）切換的只有題目標題、連結、標籤與難度，見 LanguageToggle。
export const UI_TEXT = {
    // Header
    header_title: '解題筆記',
    header_title_prefix: '解題',
    header_title_accent: '筆記',
    nav_leetcode: 'LeetCode',
    nav_zerojudge: '其他題庫',
    nav_roadmap: '題單',
    nav_guide: '腳本安裝',
    nav_note: '演算法筆記',
    beyond_title: '解題之外',
    beyond_subtitle: '解題以外的文字：日記、評論與其他。',

    // Filter Bar
    search_keywords_placeholder: '搜尋題目關鍵字...',
    filter_tags: '篩選標籤',
    reset: '重置',
    tag_search_placeholder: '搜尋標籤...',
    logic_label: '配對:',
    logic_and: '包含所有 (AND)',
    logic_or: '包含任一 (OR)',

    // Dropdowns
    sort_id_asc: '題號 (小→大)',
    sort_id_desc: '題號 (大→小)',
    sort_date_newest: '日期 (新→舊)',
    sort_date_oldest: '日期 (舊→新)',
    diff_all: '所有難度',

    // List Header
    col_title: '題目',
    col_difficulty: '難度',
    col_tags: '標籤',
    col_date: '日期',

    // Footer/Misc
    result_count_prefix: '共',
    result_count_suffix: '篇',
    no_results: '沒有找到符合的題目。',

    theme_toggle: '切換深色與淺色主題',
    platform_toggle: '切換題目平台：力扣中國 (CN) 或 LeetCode 國際版 (COM)',
} as const;

export type UiKey = keyof typeof UI_TEXT;
