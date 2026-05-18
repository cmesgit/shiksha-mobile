// components/StatusBadge.tsx
// Coloured left-bar indicating assignment priority.
import React from 'react'
import { View } from 'react-native'
import { colors } from '../lib/theme'

const COLOR: Record<string, string> = {
  high:    colors.accent,
  med:     colors.yellow,
  low:     colors.green,
  overdue: colors.red,
  done:    colors.green,
}

interface Props {
  priority?: string
  height?: number
}

export default function StatusBadge({ priority = 'low', height = 36 }: Props) {
  return (
    <View style={{
      width:           4,
      height,
      borderRadius:    2,
      backgroundColor: COLOR[priority] ?? colors.green,
    }} />
  )
}
