// 「解題之外」每篇文章的顯示資料。日期預設取自檔名（2026_11_13.md），標題預設就是日期，
// 所以日記原稿不必寫任何 frontmatter。沒有日期的文章視為「長期紀錄」，不進時間軸。
const WEEKDAYS = '日一二三四五六';

interface BeyondSource {
    id: string;
    body?: string;
    filePath?: string;
    data: { title?: string; date?: string; icon?: string };
}

export function describeEntry({ id, body = '', filePath = '', data }: BeyondSource) {
    const iso = data.date ?? id.match(/^(\d{4})[_-](\d{2})[_-](\d{2})/)?.slice(1).join('-');
    const time = iso ? Date.parse(iso) : NaN;
    const dated = Number.isFinite(time);
    const date = new Date(dated ? time : 0);
    const pad = (value: number) => String(value).padStart(2, '0');
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    const monthDay = dated ? `${pad(month)}/${pad(day)}` : '';
    const dateText = dated ? `${year}/${monthDay}` : '';
    const text = body
        .split('\n')
        .map((line) => line.replace(/^[#>*\-\s]+/, '').trim())
        .filter((line) => /[\p{L}\p{N}]/u.test(line))
        .join(' ');

    return {
        id,
        href: `/beyond/${id}/`,
        // drafts/ 底下的檔案只在開發模式載入，見 content.config.ts
        draft: filePath.includes('/drafts/'),
        dated,
        time: dated ? time : -Infinity,
        iso: dated ? `${year}-${pad(month)}-${pad(day)}` : undefined,
        year: dated ? String(year) : '',
        /** 月曆用的月份鍵，例如 2024-12 */
        month: dated ? `${year}-${pad(month)}` : '',
        day,
        monthDay,
        weekday: dated ? `週${WEEKDAYS[date.getUTCDay()]}` : '',
        dateText,
        hasTitle: Boolean(data.title),
        title: data.title ?? (dateText || id),
        icon: data.icon,
        excerpt: text.length > 90 ? `${text.slice(0, 90)}…` : text,
        chars: body.replace(/\s/g, '').length,
    };
}

export type BeyondEntry = ReturnType<typeof describeEntry>;

/**
 * 由新到舊；沒有日期的排最後。同一天的多篇依檔名倒序，所以 2025_08_27_2（當天第二篇）排在 2025_08_27 上面。
 * 長期紀錄沒有日期，依檔名正序。
 */
export const newestFirst = (a: BeyondEntry, b: BeyondEntry) =>
    b.time - a.time || (a.dated ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id));

// 二十四節氣，從小寒（一月）排起，每月兩個。數字是壽星公式的 C 值（21 世紀）。
const TERMS = [
    ['小寒', 5.4055], ['大寒', 20.12], ['立春', 3.87], ['雨水', 18.73], ['驚蟄', 5.63], ['春分', 20.646],
    ['清明', 4.81], ['穀雨', 20.1], ['立夏', 5.52], ['小滿', 21.04], ['芒種', 5.678], ['夏至', 21.37],
    ['小暑', 7.108], ['大暑', 22.83], ['立秋', 7.5], ['處暑', 23.13], ['白露', 7.646], ['秋分', 23.042],
    ['寒露', 8.318], ['霜降', 23.438], ['立冬', 7.438], ['小雪', 22.36], ['大雪', 7.18], ['冬至', 21.94],
] as const;
// 公式算錯一天的年份（21 世紀）
const TERM_FIX: Record<string, number> = {
    '2002立秋': 1, '2008小滿': 1, '2016小暑': 1, '2019小寒': -1, '2021冬至': -1, '2026雨水': -1,
    '2082大寒': 1, '2084春分': 1, '2089霜降': 1, '2089立冬': 1,
};

/** 某月的兩個節氣與日期。ponytail: 壽星公式只適用 2001–2100 年 */
export function solarTerms(year: number, month: number) {
    const y = year % 100;
    return TERMS.slice(month * 2 - 2, month * 2).map(([name, c]) => ({
        name,
        // 一、二月的節氣算閏年要用前一年
        day: Math.floor(y * 0.2422 + c) - Math.floor((month <= 2 ? y - 1 : y) / 4) + (TERM_FIX[`${year}${name}`] ?? 0),
    }));
}

/** 這一天所在的節氣：本月已經過的最後一個，還沒到就是上個月的第二個 */
export const termOn = (year: number, month: number, day: number) =>
    solarTerms(year, month).filter((term) => term.day <= day).pop()?.name ?? TERMS[(month * 2 + 21) % 24][0];

/** 依節氣粗分四季：立春約在 2 月初，所以 2–4 月是春，11–1 月是冬 */
export const seasonOf = (month: number) =>
    (['spring', 'summer', 'autumn', 'winter'] as const)[Math.floor(((month + 10) % 12) / 3)];

/** 月曆上的墨量：短篇只有框線，中篇淡墨，長篇實心 */
export const inkLevel = (chars: number) => (chars < 1500 ? 1 : chars < 2500 ? 2 : 3);

/**
 * 有文章的月份各一張月曆，由新到舊。每張固定 42 格（六週、週日起），空格是 null。
 * 同一天有多篇時，月曆連到 id 排序最前面的那篇；篇數與字數則每篇都算。
 */
export function calendarMonths(entries: BeyondEntry[]) {
    const months = new Map<string, { days: Map<number, BeyondEntry>; count: number; chars: number }>();
    for (const entry of [...entries].sort((a, b) => a.id.localeCompare(b.id))) {
        if (!entry.dated) continue;
        const sheet = months.get(entry.month) ?? { days: new Map<number, BeyondEntry>(), count: 0, chars: 0 };
        if (!sheet.days.has(entry.day)) sheet.days.set(entry.day, entry);
        sheet.count += 1;
        sheet.chars += entry.chars;
        months.set(entry.month, sheet);
    }
    return [...months]
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([key, { days, count, chars }]) => {
            const [year, month] = key.split('-').map(Number);
            const lead = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
            const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
            const terms = new Map(solarTerms(year, month).map((term) => [term.day, term.name]));
            const cells = Array.from({ length: 42 }, (_, index) => {
                const day = index - lead + 1;
                return day >= 1 && day <= length ? { day, entry: days.get(day), term: terms.get(day) } : null;
            });
            return { key, year, month, count, chars, season: seasonOf(month), cells };
        });
}
