import * as DocumentPicker from 'expo-document-picker';

/** Web : téléchargement direct du fichier. */
export async function shareCsv(fileName: string, content: string, _dialogTitle: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function pickCsvText(): Promise<string | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['.csv', 'text/csv', 'text/plain'] });
  const asset = res.canceled ? undefined : res.assets[0];
  if (!asset) return null;
  return asset.file ? asset.file.text() : fetch(asset.uri).then((r) => r.text());
}
