import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";

interface HeatmapGridProps {
  activityDates: string[];
}

const WEEKS_TO_SHOW = 16;
const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function HeatmapGrid({ activityDates }: HeatmapGridProps) {
  const c = useColors();

  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - WEEKS_TO_SHOW * 7 + 1);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const countMap: Record<string, number> = {};
    for (const d of activityDates) {
      countMap[d] = (countMap[d] || 0) + 1;
    }

    const allWeeks: Array<Array<{ date: string; count: number } | null>> = [];
    const months: Array<{ label: string; weekIndex: number }> = [];
    let lastMonth = -1;

    const cur = new Date(startDate);
    for (let w = 0; w < WEEKS_TO_SHOW; w++) {
      const week: Array<{ date: string; count: number } | null> = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = cur.toISOString().slice(0, 10);
        const isInFuture = cur > today;
        if (isInFuture) {
          week.push(null);
        } else {
          week.push({ date: dateStr, count: countMap[dateStr] || 0 });
        }
        if (!isInFuture && cur.getMonth() !== lastMonth) {
          months.push({
            label: cur.toLocaleString("default", { month: "short" }),
            weekIndex: w,
          });
          lastMonth = cur.getMonth();
        }
        cur.setDate(cur.getDate() + 1);
      }
      allWeeks.push(week);
    }

    return { weeks: allWeeks, monthLabels: months };
  }, [activityDates]);

  const getColor = (count: number) => {
    if (count === 0) return c.secondary;
    if (count === 1) return c.primary + "40";
    if (count === 2) return c.primary + "70";
    if (count === 3) return c.primary + "A0";
    return c.primary;
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.monthRow}>
            {monthLabels.map((m, i) => (
              <View
                key={i}
                style={[styles.monthLabel, { left: m.weekIndex * 20 }]}
              >
                <Text style={[styles.monthText, { color: c.mutedForeground }]}>
                  {m.label}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.grid}>
            <View style={styles.dayLabels}>
              {DAYS.map((d, i) => (
                <Text
                  key={i}
                  style={[styles.dayLabel, { color: c.mutedForeground }]}
                >
                  {i % 2 === 1 ? d : ""}
                </Text>
              ))}
            </View>
            {weeks.map((week, wi) => (
              <View key={wi} style={styles.weekColumn}>
                {week.map((day, di) => (
                  <View
                    key={di}
                    style={[
                      styles.cell,
                      {
                        backgroundColor: day ? getColor(day.count) : "transparent",
                        borderRadius: 3,
                        borderColor: day && day.count === 0 ? c.border : "transparent",
                        borderWidth: day && day.count === 0 ? 1 : 0,
                      },
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.legend}>
        <Text style={[styles.legendText, { color: c.mutedForeground }]}>Less</Text>
        {[0, 1, 2, 3, 4].map((v) => (
          <View
            key={v}
            style={[
              styles.legendCell,
              {
                backgroundColor: getColor(v),
                borderRadius: 3,
                borderColor: v === 0 ? c.border : "transparent",
                borderWidth: v === 0 ? 1 : 0,
              },
            ]}
          />
        ))}
        <Text style={[styles.legendText, { color: c.mutedForeground }]}>More</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  monthRow: {
    height: 18,
    position: "relative",
    marginLeft: 24,
  },
  monthLabel: {
    position: "absolute",
  },
  monthText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  grid: {
    flexDirection: "row",
    gap: 2,
  },
  dayLabels: {
    flexDirection: "column",
    gap: 2,
    marginRight: 2,
  },
  dayLabel: {
    fontSize: 9,
    width: 12,
    height: 16,
    lineHeight: 16,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  weekColumn: {
    flexDirection: "column",
    gap: 2,
  },
  cell: {
    width: 16,
    height: 16,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-end",
    marginRight: 4,
  },
  legendCell: {
    width: 12,
    height: 12,
  },
  legendText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
});
