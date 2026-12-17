// 「解題之外」專用：原稿怎麼寫，網頁就怎麼排。標準 Markdown 會把引言或清單後面沒有空行的下一行
// 也併進去（lazy continuation），例如清單下一行的「簡易規則如下」會變成最後一項的一部分。
// 這裡把那一行起拆出來重新解析，拆出來的區塊要不要貼著上一塊，交給 rehype-tight.mjs 判斷。
//   引言：只包含 > 開頭的行
//   清單：只包含清單符號開頭、有縮排（項目裡的續行、子清單）或空白的行
// 解題文章不受影響（那邊有文章依賴原本的行為）。
// ponytail: 只檢查最外層的引言與清單；引言裡的清單（> - 項目 下一行 > 文字）仍照標準行為，用到再加。
const BELONGS = {
    blockquote: (line) => /^ {0,3}>/.test(line),
    list: (line) => !line.trim() || /^\s/.test(line) || /^(?:[-+*]|\d{1,9}[.)])(?:[ \t]|$)/.test(line),
};

/** 重新解析的片段行號從 1 起算，改回它在原稿裡的行號，rehype-tight 才判斷得出有沒有空行 */
function shiftLines(node, by) {
    if (node.position) {
        node.position = {
            start: { ...node.position.start, line: node.position.start.line + by },
            end: { ...node.position.end, line: node.position.end.line + by },
        };
    }
    node.children?.forEach((child) => shiftLines(child, by));
}

export default function remarkStrictBlocks() {
    const processor = this;

    /** children 是從 source 解析出來的同一層節點，source 的第一行是原稿第 firstLine 行 */
    const strict = (children, source, firstLine) =>
        children.flatMap((node) => {
            const belongs = BELONGS[node.type];
            if (!belongs) return [node];
            const start = node.position.start.line;
            const lines = source.split('\n').slice(start - firstLine, node.position.end.line - firstLine + 1);
            const lazy = lines.findIndex((line) => !belongs(line));
            if (lazy < 0) return [node];
            // 第 lazy 行起不屬於這個區塊：前後分開重新解析
            return [...reparse(lines.slice(0, lazy).join('\n'), start), ...reparse(lines.slice(lazy).join('\n'), start + lazy)];
        });

    const reparse = (source, firstLine) => {
        const { children } = processor.parse(source);
        children.forEach((child) => shiftLines(child, firstLine - 1));
        return strict(children, source, firstLine);
    };

    return (tree, file) => {
        if (!String(file.path ?? '').replaceAll('\\', '/').includes('/content/beyond/')) return;
        tree.children = strict(tree.children, String(file.value), 1);
    };
}
