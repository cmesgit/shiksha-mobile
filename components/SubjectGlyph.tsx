// components/SubjectGlyph.tsx
// Gradient square showing the subject emoji/initial.
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, Text } from 'react-native'
import { fonts } from '../lib/theme'

interface Subject {
  swatch: string
  emoji?: string
  initials?: string
  name?: string
}

interface Props {
  subject: Subject
  size?: number
  radius?: number
}

export default function SubjectGlyph({ subject, size = 44, radius = 14 }: Props) {
  if (!subject) return null
  const glyph = subject.emoji ?? subject.initials ?? subject.name?.[0] ?? '?'
  return (
    <LinearGradient
      colors={[subject.swatch, `${subject.swatch}cc`]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[s.box, { width: size, height: size, borderRadius: radius }]}
    >
      <Text style={{ fontFamily: fonts.display, fontSize: size * 0.42, color: '#fff' }}>
        {glyph}
      </Text>
    </LinearGradient>
  )
}

const s = StyleSheet.create({
  box: {
    alignItems:     'center',
    justifyContent: 'center',
    shadowOffset:   { width: 0, height: 4 },
    shadowOpacity:  0.35,
    shadowRadius:   10,
    elevation:      3,
  },
})
