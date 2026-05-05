import { useState, useEffect } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import { getConsent, setConsent } from '../../lib/analytics/consent';

type Props = {
  onConsentChange?: (aggregate: boolean, identity: boolean) => void;
};

export default function ConsentBanner({ onConsentChange }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const state = getConsent();
    if (!state.updatedAt) setVisible(true);
  }, []);

  if (!visible) return null;

  const accept = (identity: boolean) => {
    setConsent({ aggregate: true, identity });
    setVisible(false);
    onConsentChange?.(true, identity);
  };

  const reject = () => {
    setConsent({ aggregate: false, identity: false });
    setVisible(false);
    onConsentChange?.(false, false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTop: '1px solid #e0e0e0',
        padding: '16px 24px',
        zIndex: 1000,
        boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
      }}
    >
      <Spacings.Inline justifyContent="space-between" alignItems="center">
        <Spacings.Stack scale="xs">
          <Text.Body isBold>Your data, your choice</Text.Body>
          <Text.Detail>
            We collect anonymous usage data to improve your experience (Aggregate tier). With
            your explicit consent we can also personalise recommendations using purchase signals
            (CLV Identity tier). These are independent opt-ins.
          </Text.Detail>
        </Spacings.Stack>
        <Spacings.Inline scale="s">
          <FlatButton label="Accept analytics only" onClick={() => accept(false)} />
          <FlatButton label="Accept analytics + personalisation" onClick={() => accept(true)} tone="primary" />
          <FlatButton label="Reject all" onClick={reject} />
        </Spacings.Inline>
      </Spacings.Inline>
    </div>
  );
}
