import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Enregistre le CSV dans le cache puis ouvre le menu de partage du système
 * (Drive, e-mail, Fichiers, message à soi-même…).
 */
export async function shareCsv(fileName: string, content: string, dialogTitle: string): Promise<void> {
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text', dialogTitle });
}

/** Ouvre le sélecteur de fichiers et renvoie le texte du fichier choisi, ou `null` si annulé. */
export async function pickCsvText(): Promise<string | null> {
  // Tous types acceptés : selon l'endroit d'où il vient, un CSV n'a pas toujours le bon type MIME.
  const res = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (res.canceled || !res.assets[0]) return null;
  return new File(res.assets[0].uri).text();
}
