export function resolveIssueCategoryName(issue) {
    const linked = issue?.Category?.name || issue?.category?.name;
    if (linked) return linked;

    const ai = String(issue?.aiCategory || '').trim();
    if (ai && ai.toLocaleLowerCase('tr-TR') !== 'belirsiz') return ai;

    return 'Genel';
}
