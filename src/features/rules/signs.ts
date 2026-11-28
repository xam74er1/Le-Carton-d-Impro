import { t } from '@/i18n/fr';

/**
 * Bundled pictograms (cut from the LILANN refereeing signs sheet), keyed by sign id.
 * The display order is the order of `t.signs` in src/i18n/fr.ts.
 */
const SIGN_IMAGES: Record<string, number> = {
  major: require('../../../assets/images/signs/sign-01.png'),
  delay: require('../../../assets/images/signs/sign-02.png'),
  'illegal-players': require('../../../assets/images/signs/sign-03.png'),
  prop: require('../../../assets/images/signs/sign-04.png'),
  procedure: require('../../../assets/images/signs/sign-05.png'),
  'showing-off': require('../../../assets/images/signs/sign-06.png'),
  'off-topic': require('../../../assets/images/signs/sign-07.png'),
  cliche: require('../../../assets/images/signs/sign-08.png'),
  dropout: require('../../../assets/images/signs/sign-09.png'),
  confusion: require('../../../assets/images/signs/sign-10.png'),
  roughness: require('../../../assets/images/signs/sign-11.png'),
  refusal: require('../../../assets/images/signs/sign-12.png'),
  obstruction: require('../../../assets/images/signs/sign-13.png'),
  misconduct: require('../../../assets/images/signs/sign-14.png'),
  'match-penalty': require('../../../assets/images/signs/sign-15.png'),
  listening: require('../../../assets/images/signs/sign-16.png'),
};

export interface RefereeSign {
  id: string;
  name: string;
  description: string;
  major: boolean;
  image: number;
}

export const refereeSigns: RefereeSign[] = t.signs.map((sign) => ({ ...sign, image: SIGN_IMAGES[sign.id] }));
