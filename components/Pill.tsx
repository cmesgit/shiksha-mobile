// components/Pill.tsx
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts, radii } from '../lib/theme';

const TONES: Record<string, { bg: string; fg: string }> = {
  primary: { bg: colors.primarySoft, fg: colors.primary },
  accent:  { bg: colors.accentSoft,  fg: '#9B3A1E'      },
  ink:     { bg: colors.ink,         fg: '#fff'          },
  soft:    { bg: '#EFE9DD',          fg: colors.inkSoft  },
  green:   { bg: colors.greenSoft,   fg: '#1F6B49'       },
  yellow:  { bg: colors.yellowSoft,  fg: '#8B6708'       },
  purple:  { bg: colors.purpleSoft,  fg: '#5C2BB0'       },
  red:     { bg: colors.redSoft,     fg: '#8B2A12'       },
  white:   { bg: '#fff',             fg: colors.ink      },
}

interface PillProps {
  children: React.ReactNode
  tone?: keyof typeof TONES
  size?: 'sm' | 'md'
  icon?: React.ReactNode
  style?: ViewStyle
}

export default function Pill({ children, tone = 'primary', size = 'md', icon, style }: PillProps) {
  const t = TONES[tone] ?? TONES.primary
  return (
    <View style={[
      s.base,
      { backgroundColor: t.bg },
      size === 'sm' ? s.sm : s.md,
      style,
    ]}>
      {icon}
      <Text style={[s.text, { color: t.fg, fontSize: size === 'sm' ? 11 : 12.5 }]}>
        {children}
      </Text>
    </View>
  )
}

const s = StyleSheet.create({
  base: {
    flexDirection:  'row',
    alignItems:     'center',
    alignSelf:      'flex-start',
    gap:            6,
    borderRadius:   radii.pill,
  },
  sm: { paddingHorizontal: 10, paddingVertical: 4  },
  md: { paddingHorizontal: 12, paddingVertical: 6  },
  text: {
    fontFamily:   fonts.bodyBold,
    lineHeight:   14,
    letterSpacing:-0.1,
  },
})
