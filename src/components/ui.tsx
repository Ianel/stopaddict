import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C, F, G, TYPE, alpha, radius, shadow, type TypeVariant } from '@/theme';
import { Icon, type IconName } from './Icon';

// ---------- Texte ----------

export function Txt({
  variant = 'body',
  color,
  style,
  children,
  ...props
}: TextProps & { variant?: TypeVariant; color?: string; children?: ReactNode }) {
  const base = variant === 'body' || variant === 'caption' ? C.textSoft : variant === 'label' || variant === 'overline' ? C.muted : C.text;
  // Majuscules faites en JS : `textTransform` fausse la mesure du texte sur Android.
  const content = variant === 'overline' && typeof children === 'string' ? children.toLocaleUpperCase('fr') : children;
  const parts: StyleProp<TextStyle>[] = [TYPE[variant], { color: color ?? base }, style];
  const { lineHeight, ...rest }: TextStyle = StyleSheet.flatten(parts) ?? {};
  // Nunito a de hautes ascendantes/descendantes (≈ 1,36 × la taille) : une hauteur de ligne
  // imposée plus petite coupe le haut ou le bas des lettres sur Android. On laisse donc
  // Android calculer la hauteur de ligne à partir de la police.
  const merged: TextStyle = Platform.OS === 'android' ? rest : { ...rest, lineHeight };
  return (
    <Text
      // Android : la stratégie « simple » évite que les dernières lettres soient coupées
      // avec une police personnalisée ; la taille de police système est plafonnée.
      textBreakStrategy="simple"
      maxFontSizeMultiplier={1.25}
      {...props}
      style={merged}>
      {content}
    </Text>
  );
}

export const H1 = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => (
  <Txt variant="title" style={style}>
    {children}
  </Txt>
);
export const Label = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => (
  <Txt variant="label" style={style}>
    {children}
  </Txt>
);
export const Body = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => (
  <Txt variant="body" style={style}>
    {children}
  </Txt>
);

// ---------- Mise en page ----------

/** Écran avec halo lumineux en haut. `glow` change la teinte du halo. */
export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  glow = G.glow,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
  glow?: readonly [string, string];
}) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={glow} style={styles.glow} pointerEvents="none" />
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        {scroll ? (
          <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.screen, { flex: 1 }]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

export function Card({ children, style, tint }: { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: string }) {
  return (
    <View style={[styles.card, tint ? { backgroundColor: alpha(tint, 0.07), borderColor: alpha(tint, 0.22), shadowOpacity: 0, elevation: 0 } : null, style]}>
      {children}
    </View>
  );
}

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt variant="overline">{title}</Txt>
        {right}
      </View>
      {children}
    </View>
  );
}

/** Pastille d'icône colorée. */
export function IconBadge({ icon, color = C.primary, size = 40 }: { icon: IconName; color?: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: alpha(color, 0.16),
        borderWidth: 1,
        borderColor: alpha(color, 0.3),
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon name={icon} size={size * 0.5} color={color} />
    </View>
  );
}

// ---------- Boutons ----------

type ButtonVariant = 'primary' | 'secondary' | 'sos' | 'ghost' | 'danger';

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
  accessibilityLabel,
}: {
  title: string;
  onPress: PressableProps['onPress'];
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const gradient = variant === 'primary' ? G.primary : variant === 'sos' ? G.sos : null;
  const fg =
    variant === 'primary' ? C.onPrimary : variant === 'sos' ? C.white : variant === 'danger' ? C.sos : variant === 'ghost' ? C.primary : C.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && { backgroundColor: C.surface, borderColor: C.border, ...shadow() },
        variant === 'danger' && { borderColor: alpha(C.sos, 0.5) },
        gradient && {
          shadowColor: gradient[1],
          shadowOpacity: 0.3,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 4,
        },
        { opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}>
      {gradient && (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: radius.pill }]} />
      )}
      {icon && <Icon name={icon} size={18} color={fg} />}
      <Txt variant="button" color={fg} style={{ flexShrink: 1, textAlign: 'center' }}>
        {title}
      </Txt>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  color = C.primary,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
  icon?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: alpha(color, 0.18), borderColor: color }
          : { backgroundColor: C.surface, borderColor: C.border },
        { opacity: pressed ? 0.8 : 1 },
      ]}>
      {icon}
      <Txt variant="label" color={selected ? color : C.textSoft} style={{ fontFamily: F.bodySemi, flexShrink: 0 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Field({ label, help, ...props }: TextInputProps & { label: string; help?: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="label" color={C.textSoft}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={alpha(C.muted, 0.75)}
        selectionColor={C.primary}
        keyboardAppearance="light"
        accessibilityLabel={label}
        {...props}
        style={[styles.input, props.style]}
      />
      {help ? <Txt variant="caption" color={C.muted}>{help}</Txt> : null}
    </View>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  color = C.text,
  bg = C.surface2,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  bg?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: bg, borderColor: bg === 'transparent' ? 'transparent' : C.border, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Icon name={icon} size={20} color={color} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 420 },
  screen: { padding: 20, paddingBottom: 48, gap: 18 },
  card: {
    backgroundColor: C.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    ...shadow(),
  },
  button: {
    minHeight: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldLabel: { ...TYPE.label, color: C.textSoft },
  input: {
    minHeight: 52,
    backgroundColor: C.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    fontFamily: F.body,
    fontSize: 16,
    color: C.text,
  },
  help: { ...TYPE.caption, color: C.muted },
  iconButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
