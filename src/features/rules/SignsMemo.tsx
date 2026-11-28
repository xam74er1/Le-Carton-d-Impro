import { BookOpen } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { t } from '@/i18n/fr';
import { usePalette } from '@/ui/appearance';
import { IconButton } from '@/ui/IconButton';
import { Sheet } from '@/ui/Sheet';

import { SignCard, signGridStyle } from './SignCard';
import { refereeSigns } from './signs';

/** Top-bar button that opens the quick signs memo without leaving the match screen. */
export function SignsMemoButton() {
  const p = usePalette();
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton label={t.rules.memo} onPress={() => setOpen(true)}>
        <BookOpen size={22} color={p.text} />
      </IconButton>
      <Sheet visible={open} onClose={() => setOpen(false)} title={t.rules.memo} maxHeight="92%">
        <View style={signGridStyle}>
          {refereeSigns.map((sign) => (
            <SignCard key={sign.id} sign={sign} />
          ))}
        </View>
      </Sheet>
    </>
  );
}
