import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, Card, Chip, Field, IconBadge, Screen, Section, Txt } from '@/components/ui';
import { readAll, replaceAll, wipeAll } from '@/db/backup';
import { getSettings, saveSettings } from '@/db/repo';
import { DEFAULT_SETTINGS } from '@/hooks';
import { t } from '@/i18n';
import { BackupError, backupFileName, parseBackup, serializeBackup } from '@/lib/backup';
import { confirmDestructive, notify } from '@/lib/confirm';
import { CONTACT_TYPES, contactUrl, isContactType, type ContactType } from '@/lib/contact';
import { pickCsvText, shareCsv } from '@/lib/transfer';
import { C } from '@/theme';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const [form, setForm] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSettings(db, DEFAULT_SETTINGS).then(setForm);
  }, [db]);

  // Le message de confirmation disparaît tout seul.
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(id);
  }, [saved]);

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  const type: ContactType = isContactType(form.contactType) ? form.contactType : 'phone';
  const link = contactUrl(type, form.contactValue);
  const contactInvalid = form.contactValue.trim() !== '' && !link;

  const save = async () => {
    if (contactInvalid) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    await saveSettings(db, { ...form, contactType: type, contactValue: form.contactValue.trim() });
    setSaved(true);
  };

  const exportData = async () => {
    setBusy(true);
    try {
      const now = Date.now();
      await shareCsv(backupFileName(now), serializeBackup(await readAll(db), now), t('settings.exportTitle'));
    } catch (e) {
      console.error(e);
      notify(t('settings.exportFailed'));
    } finally {
      setBusy(false);
    }
  };

  const importData = async () => {
    let text: string | null;
    try {
      text = await pickCsvText();
    } catch (e) {
      console.error(e);
      return notify(t('settings.importFailed'));
    }
    if (text === null) return;

    let data: ReturnType<typeof parseBackup>;
    try {
      data = parseBackup(text);
    } catch (e) {
      const code = e instanceof BackupError ? e.code : 'invalid';
      return notify(
        code === 'notBackup' ? t('settings.importNotBackup') : code === 'newerVersion' ? t('settings.importNewer') : t('settings.importInvalid'),
      );
    }

    confirmDestructive(
      t('settings.importConfirmTitle'),
      t('settings.importConfirm', { addictions: data.addictions.length, journal: data.journal.length, reasons: data.reasons.length }),
      async () => {
        setBusy(true);
        try {
          await replaceAll(db, data);
          setForm(await getSettings(db, DEFAULT_SETTINGS));
          notify(t('settings.importDone'));
          router.dismissTo('/');
        } catch (e) {
          console.error(e);
          notify(t('settings.importFailed'));
        } finally {
          setBusy(false);
        }
      },
      t('settings.importAction'),
    );
  };

  const wipe = () =>
    confirmDestructive(
      t('settings.wipeTitle'),
      t('settings.wipeConfirm'),
      async () => {
        await wipeAll(db);
        setForm(DEFAULT_SETTINGS);
        notify(t('settings.wipeDone'));
        router.dismissTo('/');
      },
      t('settings.wipeAction'),
    );

  return (
    <Screen edges={['bottom']}>
      <Section title={t('settings.profile')}>
        <Card style={{ gap: 16 }}>
          <Field label={t('settings.displayName')} value={form.displayName} onChangeText={set('displayName')} />
          <Field label={t('settings.currency')} value={form.currency} onChangeText={set('currency')} />
        </Card>
      </Section>

      <Section title={t('settings.contact')}>
        <Card style={{ gap: 16 }}>
          <Txt variant="label">{t('settings.contactIntro')}</Txt>
          <Field
            label={t('settings.contactName')}
            placeholder={t('settings.contactNamePlaceholder')}
            value={form.contactName}
            onChangeText={set('contactName')}
          />
          <View style={{ gap: 8 }}>
            <Txt variant="label" color={C.textSoft}>
              {t('settings.contactVia')}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CONTACT_TYPES.map((ct) => (
                <Chip
                  key={ct}
                  label={t(`settings.contactTypes.${ct}`)}
                  selected={type === ct}
                  icon={<Icon name={ct === 'phone' ? 'phone' : 'message'} size={15} color={type === ct ? C.white : C.muted} />}
                  onPress={() => {
                    set('contactType')(ct);
                    setShowErrors(false);
                  }}
                />
              ))}
            </View>
          </View>
          <Field
            label={t(`settings.contactValue.${type}`)}
            placeholder={t(`settings.contactPlaceholder.${type}`)}
            value={form.contactValue}
            onChangeText={set('contactValue')}
            onBlur={() => setShowErrors(true)}
            keyboardType={type === 'messenger' ? 'url' : 'phone-pad'}
            autoCapitalize="none"
            autoCorrect={false}
            help={showErrors && contactInvalid ? undefined : t(`settings.contactHelp.${type}`)}
          />
          {showErrors && contactInvalid && (
            <Txt variant="caption" color={C.sos} accessibilityLiveRegion="polite">
              {t(`settings.contactInvalid.${type}`)}
            </Txt>
          )}
          {link && (
            <Button
              variant="ghost"
              icon={type === 'phone' ? 'phone' : 'message'}
              title={t('settings.contactTest')}
              onPress={() => Linking.openURL(link).catch(() => notify(t('sos.callFailed')))}
              style={{ minHeight: 40, alignSelf: 'flex-start', paddingHorizontal: 4 }}
            />
          )}
        </Card>
      </Section>

      <Button title={t('common.save')} icon="check" onPress={save} />
      {saved && (
        <Txt variant="bodyMed" color={C.primary} style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
          {t('settings.saved')}
        </Txt>
      )}

      <Pressable accessibilityRole="button" onPress={() => router.push('/reasons')}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconBadge icon="heart" color={C.sos} />
          <Txt variant="bodyMed" color={C.text} style={{ flex: 1 }}>
            {t('settings.reasons')}
          </Txt>
          <Icon name="chevron" color={C.muted} />
        </Card>
      </Pressable>

      <Section title={t('settings.data')}>
        <Card style={{ gap: 12 }}>
          <Txt variant="label">{t('settings.dataIntro')}</Txt>
          <Button variant="secondary" icon="upload" title={t('settings.export')} onPress={exportData} disabled={busy} />
          <Button variant="secondary" icon="download" title={t('settings.import')} onPress={importData} disabled={busy} />
        </Card>
      </Section>

      <Section title={t('settings.danger')}>
        <Button variant="danger" icon="trash" title={t('settings.wipe')} onPress={wipe} disabled={busy} />
      </Section>

      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingHorizontal: 4 }}>
        <Icon name="check" size={16} color={C.primary} />
        <Txt variant="caption" color={C.muted} style={{ flex: 1 }}>
          {t('settings.privacy')}
        </Txt>
      </View>
    </Screen>
  );
}
