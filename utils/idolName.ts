/** "Remu Suzumori" for "Suzumori Remu" and the other way round; empty if the name is not two different words. */
export function swappedName(name: string): string {
    const words = name.trim().split(/\s+/);
    return words.length === 2 && words[0] !== words[1] ? `${words[1]} ${words[0]}` : '';
}
