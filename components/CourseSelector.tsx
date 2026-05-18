// components/CourseSelector.tsx
// Dark pill showing the active course. Tap to switch if multiple courses exist.
import { Feather } from '@expo/vector-icons'
import React, { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useCourse } from '../lib/CourseContext'
import { colors, fonts, radii } from '../lib/theme'

export default function CourseSelector() {
  const { courses, activeCourse, setActiveCourse } = useCourse()
  const [open, setOpen] = useState(false)

  if (!activeCourse) return null
  const hasMultiple = courses.length > 1

  return (
    <>
      <Pressable
        disabled={!hasMultiple}
        onPress={() => setOpen(true)}
        style={s.pill}
      >
        <View style={s.badge}>
          <Text style={s.badgeText}>
            {activeCourse.code?.slice(0, 2) ?? '?'}
          </Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.kicker}>Current course</Text>
          <Text style={s.name} numberOfLines={1}>{activeCourse.name}</Text>
        </View>
        {hasMultiple && (
          <Feather name="chevron-down" size={14} color="rgba(255,255,255,0.6)" />
        )}
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={s.backdrop} onPress={() => setOpen(false)} />
        <View style={s.sheet}>
          <View style={s.handle} />
          <Text style={s.sheetTitle}>Switch course</Text>
          {courses.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => { setActiveCourse(c); setOpen(false) }}
              style={[s.sheetRow, c.id === activeCourse.id && s.sheetRowActive]}
            >
              <Text style={s.sheetRowText}>{c.name}</Text>
              {c.id === activeCourse.id && (
                <Feather name="check" size={18} color={colors.primary} />
              )}
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  )
}

const s = StyleSheet.create({
  pill: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            11,
    backgroundColor: colors.ink,
    paddingHorizontal: 14,
    paddingVertical:   12,
    borderRadius:    radii.lg,
  },
  badge: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.display, color: '#fff', fontSize: 13 },
  kicker: {
    fontFamily: fonts.bodyHeavy, fontSize: 10,
    color: 'rgba(255,255,255,0.5)', letterSpacing: 0.4, textTransform: 'uppercase',
  },
  name: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#fff', marginTop: 1 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 20, paddingBottom: 40, gap: 8,
  },
  handle: {
    width: 40, height: 4, borderRadius: 99,
    backgroundColor: colors.line, alignSelf: 'center', marginBottom: 8,
  },
  sheetTitle: {
    fontFamily: fonts.display, fontSize: 20,
    color: colors.ink, letterSpacing: -0.4, marginBottom: 8,
  },
  sheetRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 14, borderRadius: 12, backgroundColor: colors.surfaceAlt,
  },
  sheetRowActive: { backgroundColor: colors.primarySoft },
  sheetRowText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
})
