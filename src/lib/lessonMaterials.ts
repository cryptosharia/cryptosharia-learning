export type LessonMaterial = { title: string; url: string };

/** Parses "Judul | https://..." (written by Admin). Non-https links are dropped. */
export function parseLessonMaterials(refs: string[]): LessonMaterial[] {
	return refs.flatMap((ref) => {
		const at = ref.lastIndexOf(' | ');
		const title = at === -1 ? '' : ref.slice(0, at).trim();
		try {
			const url = new URL(ref.slice(at === -1 ? 0 : at + 3).trim());
			if (url.protocol !== 'https:' || url.username || url.password) return [];
			return [{ title: title || 'Materi pendukung', url: url.href }];
		} catch {
			return [];
		}
	});
}
