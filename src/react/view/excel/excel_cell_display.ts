import cellEvaluator from './x-spreadsheet/core/cell';
import { formulam } from './x-spreadsheet/core/formula';
import { formatm } from './x-spreadsheet/core/format';
import type { CellData, CellStyle } from './x-spreadsheet/index';

function formatNumFmt(numFmt: string, value: number): string | undefined {
    const code = numFmt
        .replace(/\[[^\]]*\]/g, '')
        .replace(/"[^"]*"/g, '')
        .trim();
    if (!code || /^general$/i.test(code) || code === '@') return undefined;

    const percent = code.includes('%');
    const currency = code.match(/[¥￥$€]/)?.[0] ?? '';
    const decimals = code.match(/\.(0+|#+)/)?.[1]?.length ?? 0;
    const grouped = code.includes(',');

    let text = (percent ? value * 100 : value).toFixed(decimals);
    if (grouped) {
        const [integer, fraction] = text.split('.');
        text = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction ? `.${fraction}` : '');
    }
    return `${currency}${text}${percent ? '%' : ''}`;
}

export function displayCellText(
    cell: CellData,
    style: CellStyle,
    getCell: (x: number, y: number) => CellData | null | undefined,
    evalPaused = false,
) {
    let value: any = cell.text || '';
    if (evalPaused) return value;
    try {
        value = cellEvaluator.render(value, formulam, (x: number, y: number) => getCell(x, y)?.text || '');
    } catch {
        // Unsupported formulas must not prevent other cells/sheets from rendering.
        return cell.text;
    }
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    if (typeof value === 'number' && !Number.isFinite(value)) return '#NUM!';
    if (cell.numFmt && cell.numFmtFormat === style.format && value !== '' && Number.isFinite(Number(value))) {
        try {
            const formatted = formatNumFmt(cell.numFmt, Number(value));
            if (formatted !== undefined) return formatted;
        } catch { /* Use viewer format below. */ }
    }
    const formatter = style.format ? formatm[style.format] : undefined;
    return formatter ? formatter.render(value) : value;
}
