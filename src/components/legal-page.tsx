import { Linking, View } from 'react-native';

import type { LegalDoc } from '@/content/legal';
import { WIDE_WIDTH, fonts, space, useTheme } from '@/theme';
import { Card, Screen, T } from './ui';

const URL = /(https?:\/\/[^\s)]+[^\s).,])/g;

/** Text with tappable links. */
function Linked({ text }: { text: string }) {
  const theme = useTheme();
  const parts = text.split(URL);
  return (
    <T style={{ lineHeight: 23, fontSize: 15 }}>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <T key={i} style={{ color: theme.primary, textDecorationLine: 'underline', fontSize: 15 }} onPress={() => Linking.openURL(p)}>
            {p}
          </T>
        ) : (
          p
        ),
      )}
    </T>
  );
}

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <Screen edges={[]} maxWidth={WIDE_WIDTH}>
      <View style={{ gap: space.sm, paddingTop: space.lg }}>
        <T variant="title">{doc.title}</T>
        <T variant="muted" style={{ lineHeight: 22 }}>
          {doc.intro}
        </T>
      </View>
      <View style={{ gap: space.md, marginTop: space.lg }}>
        {doc.sections.map((s) => (
          <Card key={s.title} style={{ gap: space.sm }}>
            <T style={{ fontFamily: fonts.semibold, fontSize: 17 }}>{s.title}</T>
            {s.body.map((b, i) => (
              <Linked key={i} text={b} />
            ))}
            {s.bullets?.map((b, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: space.sm }}>
                <T style={{ fontSize: 15 }}>•</T>
                <View style={{ flex: 1 }}>
                  <Linked text={b} />
                </View>
              </View>
            ))}
          </Card>
        ))}
      </View>
    </Screen>
  );
}
