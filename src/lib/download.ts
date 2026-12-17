import { Share } from 'react-native';

/** On phones, hands the file's text to the share sheet (save to Files, mail it, and so on). */
export async function saveTextFile(name: string, text: string, _type?: string): Promise<boolean> {
  const result = await Share.share({ title: name, message: text });
  return result.action === Share.sharedAction;
}
