// components/ProgressBar.tsx
import React from 'react'
import { View } from 'react-native'
import { colors, radii } from '../lib/theme'

interface Props {
  value?: number        // 0–100
  color?: string
  height?: number
}

export default function ProgressBar({ value = 0, color = colors.primary, height = 4 }: Props) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <View style={{
      height,
      borderRadius:    radii.pill,
      backgroundColor: '#EFE9DD',
      overflow:        'hidden',
      flex:            1,
    }}>
      <View style={{
        width:           `${pct}%`,
        height:          '100%',
        backgroundColor: color,
      }} />
    </View>
  )
}
