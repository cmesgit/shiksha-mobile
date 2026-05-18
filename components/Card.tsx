// components/Card.tsx
import React from 'react'
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native'
import { colors, radii, shadows } from '../lib/theme'

interface CardProps {
  children: React.ReactNode
  padding?: number
  onPress?: () => void
  style?: ViewStyle | ViewStyle[]
}

export default function Card({ children, padding = 16, onPress, style }: CardProps) {
  const inner = (
    <View style={[s.card, { padding }, style as ViewStyle]}>
      {children}
    </View>
  )
  if (onPress) {
    return (
      <Pressable onPress={onPress} android_ripple={{ color: 'rgba(0,0,0,0.05)' }}>
        {inner}
      </Pressable>
    )
  }
  return inner
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius:    radii.xl,
    borderWidth:     1,
    borderColor:     colors.line,
    ...shadows.card,
  },
})
