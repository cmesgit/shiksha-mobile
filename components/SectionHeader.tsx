// components/SectionHeader.tsx
import React from 'react'
import { StyleSheet, Text, View, ViewStyle } from 'react-native'
import { colors, fonts } from '../lib/theme'

interface Props {
  title: string
  action?: React.ReactNode
  style?: ViewStyle
}

export default function SectionHeader({ title, action, style }: Props) {
  return (
    <View style={[s.row, style]}>
      <Text style={s.title}>{title}</Text>
      {action}
    </View>
  )
}

const s = StyleSheet.create({
  row: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    marginBottom:   10,
  },
  title: {
    fontFamily:    fonts.display,
    fontSize:      18,
    color:         colors.ink,
    letterSpacing: -0.4,
  },
})
